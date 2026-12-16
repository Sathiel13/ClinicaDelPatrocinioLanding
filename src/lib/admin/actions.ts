"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { CACHE_TAGS } from "@/lib/queries";
import { MEDIA_BUCKET } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "./auth";
import { RESOURCES, type TableName } from "./resources";
import { flattenErrors, SCHEMAS, type FieldErrors } from "./schemas";
import { mediaPathFromUrl } from "./storage";

export type ActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

const idSchema = z.uuid();

function assertTable(table: string): asserts table is TableName {
  if (!(table in RESOURCES)) throw new Error("Tabla no permitida.");
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

async function removeMedia(supabase: Supabase, url: string | null | undefined) {
  const path = mediaPathFromUrl(url);
  if (!path) return;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([path]);
  if (error) console.error("[admin] could not remove media", path, error.message);
}

function dbErrorMessage(error: { code?: string; message: string }) {
  if (error.code === "42501") return "No tienes permiso para esta acción. Vuelve a iniciar sesión.";
  if (error.code === "23514") return "Algún dato no es válido. Revisa el formulario.";
  console.error("[admin] db error", error);
  return "No se pudo guardar. Inténtalo de nuevo.";
}

/**
 * Creates (id = null) or updates a record.
 * `imageUrl` is the final image: unchanged URL, a freshly uploaded one, or null to remove it.
 * Replaced or removed images are deleted from Storage; a fresh upload is deleted if saving fails.
 */
export async function saveRecord(
  table: TableName,
  id: string | null,
  values: Record<string, unknown>,
  imageUrl: string | null,
): Promise<ActionResult> {
  await requireUser();
  assertTable(table);

  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, error: "Registro inválido." };
  if (imageUrl !== null && !mediaPathFromUrl(imageUrl)) {
    return { ok: false, error: "La imagen no pertenece al almacenamiento del sitio." };
  }

  const supabase = await createClient();
  const parsed = SCHEMAS[table].safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: flattenErrors(parsed.error) };
  }

  let previousImage: string | null = null;
  if (id) {
    const { data: existing, error } = await supabase.from(table).select("image_url").eq("id", id).maybeSingle();
    if (error) return { ok: false, error: dbErrorMessage(error) };
    if (!existing) return { ok: false, error: "El registro ya no existe." };
    previousImage = existing.image_url as string | null;
  }

  // Table is dynamic, so the row is validated by SCHEMAS[table] rather than by static types.
  const row: Record<string, unknown> = { ...parsed.data, image_url: imageUrl };
  const { data, error } = id
    ? await supabase.from(table).update(row).eq("id", id).select("id").single()
    : await supabase.from(table).insert(row).select("id").single();

  if (error || !data) {
    if (imageUrl && imageUrl !== previousImage) await removeMedia(supabase, imageUrl);
    return { ok: false, error: error ? dbErrorMessage(error) : "No se pudo guardar." };
  }

  if (previousImage && previousImage !== imageUrl) await removeMedia(supabase, previousImage);

  updateTag(CACHE_TAGS[table]);
  return { ok: true, id: data.id as string };
}

export async function setActive(table: TableName, id: string, isActive: boolean): Promise<ActionResult> {
  await requireUser();
  assertTable(table);
  if (!idSchema.safeParse(id).success) return { ok: false, error: "Registro inválido." };

  const supabase = await createClient();
  const { error } = await supabase.from(table).update({ is_active: Boolean(isActive) }).eq("id", id);
  if (error) return { ok: false, error: dbErrorMessage(error) };

  updateTag(CACHE_TAGS[table]);
  return { ok: true, id };
}

export async function deleteRecord(table: TableName, id: string): Promise<ActionResult> {
  await requireUser();
  assertTable(table);
  if (!idSchema.safeParse(id).success) return { ok: false, error: "Registro inválido." };

  const supabase = await createClient();
  const { data, error } = await supabase.from(table).delete().eq("id", id).select("image_url").maybeSingle();
  if (error) return { ok: false, error: dbErrorMessage(error) };
  if (!data) return { ok: false, error: "El registro ya no existe." };

  await removeMedia(supabase, data.image_url as string | null);

  updateTag(CACHE_TAGS[table]);
  return { ok: true, id };
}

/** Deletes an upload that never got attached to a record (e.g. the save request failed). */
export async function discardUpload(imageUrl: string): Promise<void> {
  await requireUser();
  const supabase = await createClient();
  await removeMedia(supabase, imageUrl);
}
