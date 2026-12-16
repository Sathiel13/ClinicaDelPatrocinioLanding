"use client";

import { createClient } from "@/lib/supabase/client";
import { MEDIA_BUCKET } from "@/lib/supabase/env";
import type { TableName } from "./resources";

/** Formats the `media` bucket accepts (keep in sync with supabase/schema.sql). */
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"] as const;
export const ACCEPT_ATTRIBUTE = ACCEPTED_IMAGE_TYPES.join(",");

export const MAX_SOURCE_BYTES = 15 * 1024 * 1024; // what the user may pick
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // bucket limit
const MAX_DIMENSION = 1600;
const QUALITY = 0.85;

export type PickedImage = { width: number; height: number };

function extensionOf(name: string) {
  return name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
}

/** Thrown with a message that can be shown to the admin as-is. */
export class ImageUploadError extends Error {}

/**
 * Checks a picked file before it goes anywhere: type, size, and that the browser can decode it.
 * Returns its dimensions, or throws ImageUploadError with a Spanish message.
 */
export async function inspectImageFile(file: File): Promise<PickedImage> {
  const ext = extensionOf(file.name);
  const type = file.type.toLowerCase();

  if (type === "image/heic" || type === "image/heif" || ext === "heic" || ext === "heif") {
    throw new ImageUploadError(
      "Las fotos HEIC de iPhone no se pueden usar directamente. Súbela desde el celular con “Elegir archivo” (se convierte sola a JPG) o guárdala como JPG.",
    );
  }
  if (type === "image/svg+xml" || ext === "svg") {
    throw new ImageUploadError("Los archivos SVG no están permitidos. Usa una imagen JPG, PNG o WebP.");
  }
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type)) {
    throw new ImageUploadError("Formato no admitido. Usa una imagen JPG, PNG, WebP, AVIF o GIF.");
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new ImageUploadError("La imagen pesa más de 15 MB. Elige una más ligera.");
  }
  if (type === "image/gif" && file.size > MAX_UPLOAD_BYTES) {
    throw new ImageUploadError("Los GIF se suben sin optimizar y deben pesar menos de 5 MB.");
  }

  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  } catch {
    throw new ImageUploadError("No se pudo leer la imagen. Puede estar dañada; prueba con otra o guárdala de nuevo como JPG.");
  }
}

/** Resizes to max 1600px and re-encodes as WebP (JPEG fallback) so phone photos stay small. GIFs keep their animation. */
async function compressImage(file: File): Promise<{ blob: Blob; ext: string; type: string }> {
  if (file.type === "image/gif") return { blob: file, ext: "gif", type: "image/gif" };

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ImageUploadError("No se pudo leer la imagen. Puede estar dañada; prueba con otra.");
  }
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageUploadError("Tu navegador no pudo procesar la imagen. Prueba con otro navegador.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const toBlob = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));
  const webp = await toBlob("image/webp");
  if (webp && webp.type === "image/webp") return { blob: webp, ext: "webp", type: "image/webp" };
  const jpeg = await toBlob("image/jpeg");
  if (jpeg) return { blob: jpeg, ext: "jpg", type: "image/jpeg" };
  throw new ImageUploadError("Tu navegador no pudo procesar la imagen. Prueba con otro navegador.");
}

/** Uploads an image to `media/<table>/<uuid>.<ext>` and returns its public URL. */
export async function uploadImage(table: TableName, file: File): Promise<string> {
  const { blob, ext, type } = await compressImage(file);
  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new ImageUploadError("La imagen sigue pesando más de 5 MB tras optimizarla. Prueba con una más pequeña.");
  }

  const supabase = createClient();

  // Uploads need a valid session (Storage RLS). Detect an expired one up front for a clear message.
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    throw new ImageUploadError("Tu sesión expiró. Vuelve a iniciar sesión y guarda de nuevo.");
  }

  const path = `${table}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
    contentType: type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    console.error("[upload]", error);
    const msg = error.message.toLowerCase();
    if (msg.includes("row-level security") || msg.includes("jwt") || msg.includes("unauthorized")) {
      throw new ImageUploadError("Tu sesión expiró. Vuelve a iniciar sesión y guarda de nuevo.");
    }
    if (msg.includes("mime") || msg.includes("not supported")) {
      throw new ImageUploadError("Formato no admitido. Usa una imagen JPG, PNG, WebP, AVIF o GIF.");
    }
    if (msg.includes("size") || msg.includes("too large")) {
      throw new ImageUploadError("La imagen es demasiado grande (máximo 5 MB tras optimizarla).");
    }
    throw new ImageUploadError("No se pudo subir la imagen. Revisa tu conexión e inténtalo de nuevo.");
  }
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}
