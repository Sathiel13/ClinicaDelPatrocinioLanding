"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AlertTriangle, ImagePlus, Info, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import { ACCEPT_ATTRIBUTE, ImageUploadError, inspectImageFile, type PickedImage } from "@/lib/admin/image-upload";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** keep = leave current image, new = upload `file` on save, remove = delete on save. */
export type ImageChange =
  | { kind: "keep" }
  | { kind: "new"; file: File }
  | { kind: "remove" };

type Props = {
  currentUrl: string | null;
  change: ImageChange;
  onChange: (change: ImageChange) => void;
  disabled?: boolean;
  aspect?: string;
  /** Guidance shown under the field. */
  hint?: string;
  /** Public site crops this image to 16:9: preview with the same crop and warn on portrait images. */
  preferLandscape?: boolean;
};

export function ImageField({
  currentUrl,
  change,
  onChange,
  disabled,
  aspect = "aspect-[16/9]",
  hint,
  preferLandscape = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [checking, setChecking] = useState(false);
  const [picked, setPicked] = useState<PickedImage | null>(null);

  // Local preview for a freshly picked file.
  const objectUrl = useMemo(
    () => (change.kind === "new" ? URL.createObjectURL(change.file) : null),
    [change],
  );
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const previewUrl = change.kind === "new" ? objectUrl : change.kind === "remove" ? null : currentUrl;

  async function pick(file: File | undefined) {
    if (!file) return;
    setChecking(true);
    setError(null);
    try {
      const size = await inspectImageFile(file);
      setPicked(size);
      onChange({ kind: "new", file });
    } catch (err) {
      setError(err instanceof ImageUploadError ? err.message : "No se pudo leer la imagen. Prueba con otra.");
    } finally {
      setChecking(false);
    }
  }

  const fit = preferLandscape ? "object-cover" : "object-contain";
  const warnings: string[] = [];
  if (change.kind === "new" && picked) {
    if (preferLandscape && picked.height >= picked.width * 0.9) {
      warnings.push(
        "Esta imagen es vertical o cuadrada: en el sitio se recortará arriba y abajo, como ves en la vista previa. Para mejores resultados usa una imagen horizontal.",
      );
    }
    if (Math.max(picked.width, picked.height) < 600) {
      warnings.push(`La imagen es pequeña (${picked.width}×${picked.height} px) y podría verse borrosa.`);
    }
  }
  const busy = disabled || checking;

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!busy) void pick(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "relative overflow-hidden rounded-xl border-2 border-dashed bg-surface transition-colors",
          aspect,
          dragging ? "border-sky-400 bg-sky-50" : "border-slate-200",
        )}
      >
        {previewUrl ? (
          change.kind === "new" ? (
            // Blob URLs can't go through next/image optimization.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Vista previa" className={cn("absolute inset-0 size-full", fit)} />
          ) : (
            <Image src={previewUrl} alt="Imagen actual" fill sizes="400px" className={fit} />
          )
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-sky-700"
          >
            <ImagePlus className="size-8" strokeWidth={1.5} />
            <span className="text-sm font-medium">Subir imagen</span>
            <span className="text-xs text-slate-400">Arrastra o toca para elegir · JPG, PNG, WebP o GIF</span>
          </button>
        )}
        {checking ? (
          <span className="absolute inset-0 flex items-center justify-center gap-2 bg-white/80 text-sm text-slate-600">
            <Loader2 className="size-4 animate-spin" /> Revisando imagen…
          </span>
        ) : null}
        {change.kind === "new" ? (
          <span className="absolute top-2 left-2 rounded-full bg-sky-600 px-2 py-0.5 text-xs font-semibold text-white">
            Nueva · se sube al guardar
          </span>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        className="hidden"
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <div className="mt-2 flex flex-wrap gap-2">
        {previewUrl ? (
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
            <RefreshCw /> Cambiar
          </Button>
        ) : (
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
            <Upload /> Elegir archivo
          </Button>
        )}
        {previewUrl ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy}
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => onChange(currentUrl ? { kind: "remove" } : { kind: "keep" })}
          >
            <Trash2 /> Quitar
          </Button>
        ) : change.kind === "remove" ? (
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => onChange({ kind: "keep" })}>
            Deshacer
          </Button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="mt-2 flex items-start gap-1.5 rounded-lg bg-red-50 px-2.5 py-2 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}
      {warnings.map((w) => (
        <p key={w} className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-2 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {w}
        </p>
      ))}
      {hint ? (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
          <Info className="mt-px size-3.5 shrink-0" />
          {hint}
        </p>
      ) : null}
    </div>
  );
}
