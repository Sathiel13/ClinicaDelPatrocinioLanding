"use client";

import { useId, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { discardUpload, saveRecord } from "@/lib/admin/actions";
import { uploadImage } from "@/lib/admin/image-upload";
import { RESOURCES, type FieldDef, type TableName } from "@/lib/admin/resources";
import type { FieldErrors } from "@/lib/admin/schemas";
import { SERVICE_ICONS } from "@/lib/service-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ImageField, type ImageChange } from "./image-field";

export type AdminRow = {
  id: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  image_url: string | null;
  sort_order: number;
  [key: string]: unknown;
};

type Props = {
  table: TableName;
  row: AdminRow | null;
  suggestions: Record<string, string[]>;
  today: string;
  onDone: () => void;
  onCancel: () => void;
};

function initialValue(field: FieldDef, row: AdminRow | null, today: string): string {
  const v = row?.[field.name];
  if (v === null || v === undefined) {
    if (!row && field.name === "published_at") return today;
    if (!row && field.name === "sort_order") return "0";
    return "";
  }
  return String(v);
}

export function ResourceForm({ table, row, suggestions, today, onDone, onCancel }: Props) {
  const config = RESOURCES[table];
  const formId = useId();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [imageChange, setImageChange] = useState<ImageChange>({ kind: "keep" });
  const [switches, setSwitches] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = { is_active: row ? row.is_active : true };
    for (const f of config.fields) if (f.type === "switch") init[f.name] = Boolean(row?.[f.name]);
    return init;
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setErrors({});

    const form = e.currentTarget;
    const formData = new FormData(form);
    const values: Record<string, unknown> = { ...switches };
    for (const f of config.fields) {
      if (f.type !== "switch") values[f.name] = String(formData.get(f.name) ?? "");
    }

    let imageUrl: string | null = row?.image_url ?? null;
    let uploadedUrl: string | null = null;
    try {
      if (imageChange.kind === "new") {
        uploadedUrl = await uploadImage(table, imageChange.file);
        imageUrl = uploadedUrl;
      } else if (imageChange.kind === "remove") {
        imageUrl = null;
      }

      const result = await saveRecord(table, row?.id ?? null, values, imageUrl);
      if (!result.ok) {
        const fieldErrors = result.fieldErrors ?? {};
        setErrors(fieldErrors);
        toast.error(result.error);
        const first = config.fields.find((f) => fieldErrors[f.name]);
        const el = first ? form.elements.namedItem(first.name) : null;
        // Fields are disabled while pending; focus once they are re-enabled.
        if (el instanceof HTMLElement) setTimeout(() => el.focus(), 50);
        // On failure the server already removed the fresh upload; keep the file picked for a retry.
        return;
      }
      toast.success(row ? "Cambios guardados." : `${config.feminine ? "Creada" : "Creado"} correctamente.`);
      onDone();
    } catch (err) {
      if (uploadedUrl) await discardUpload(uploadedUrl).catch(() => {});
      toast.error(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form id={formId} onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
      <div className="-mx-4 flex-1 space-y-5 overflow-y-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        <div className="max-w-sm">
          <Label className="mb-2">Imagen{config.imageRequired ? "" : " (opcional)"}</Label>
          <ImageField
            currentUrl={row?.image_url ?? null}
            change={imageChange}
            onChange={setImageChange}
            disabled={pending}
            aspect={config.imageLandscape ? "aspect-[16/9]" : table === "medical_services" ? "aspect-square max-w-48" : "aspect-[4/3]"}
            preferLandscape={config.imageLandscape}
            hint={config.imageHint}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {config.fields.map((field) => {
            const id = `${formId}-${field.name}`;
            const error = errors[field.name];
            const listId = field.suggestFromColumn ? `${id}-list` : undefined;

            if (field.type === "switch") {
              return (
                <label
                  key={field.name}
                  htmlFor={id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 sm:col-span-2"
                >
                  <span className="text-sm font-medium">{field.label}</span>
                  <Switch
                    id={id}
                    checked={switches[field.name]}
                    onCheckedChange={(checked) => setSwitches((s) => ({ ...s, [field.name]: checked }))}
                    disabled={pending}
                  />
                </label>
              );
            }

            return (
              <div key={field.name} className={cn("space-y-1.5", field.span === 2 && "sm:col-span-2")}>
                <Label htmlFor={id}>
                  {field.label}
                  {field.required ? <span className="text-red-500">*</span> : null}
                </Label>
                {field.type === "textarea" ? (
                  <Textarea
                    id={id}
                    name={field.name}
                    defaultValue={initialValue(field, row, today)}
                    placeholder={field.placeholder}
                    rows={field.name === "content" ? 6 : 3}
                    aria-invalid={Boolean(error)}
                    disabled={pending}
                  />
                ) : field.type === "icon" ? (
                  <select
                    id={id}
                    name={field.name}
                    defaultValue={initialValue(field, row, today) || "Stethoscope"}
                    disabled={pending}
                    className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {Object.entries(SERVICE_ICONS).map(([name, { label }]) => (
                      <option key={name} value={name}>
                        {label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id={id}
                    name={field.name}
                    type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
                    inputMode={field.type === "number" ? (field.step === "1" ? "numeric" : "decimal") : undefined}
                    step={field.step}
                    min={field.type === "number" && field.name !== "sort_order" ? 0 : undefined}
                    defaultValue={initialValue(field, row, today)}
                    placeholder={field.placeholder}
                    required={field.required}
                    list={listId}
                    aria-invalid={Boolean(error)}
                    disabled={pending}
                    className="h-9"
                  />
                )}
                {listId ? (
                  <datalist id={listId}>
                    {(suggestions[field.name] ?? []).map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                ) : null}
                {error ? (
                  <p className="text-xs text-red-600">{error}</p>
                ) : field.help ? (
                  <p className="text-xs text-muted-foreground">{field.help}</p>
                ) : null}
              </div>
            );
          })}

          <label
            htmlFor={`${formId}-is_active`}
            className="flex items-center justify-between gap-3 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2.5 sm:col-span-2"
          >
            <span>
              <span className="block text-sm font-medium text-sky-900">{config.activeLabel}</span>
              <span className="block text-xs text-sky-700">
                {switches.is_active ? "Se muestra en el sitio público." : "No se muestra en el sitio público."}
              </span>
            </span>
            <Switch
              id={`${formId}-is_active`}
              checked={switches.is_active}
              onCheckedChange={(checked) => setSwitches((s) => ({ ...s, is_active: checked }))}
              disabled={pending}
            />
          </label>
        </div>
      </div>

      <div className="-mx-4 mt-4 flex flex-col-reverse gap-2 border-t bg-muted/50 px-4 pt-4 sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <Save />}
          {pending ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
