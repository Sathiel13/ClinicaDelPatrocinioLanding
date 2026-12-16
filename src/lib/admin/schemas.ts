import { z } from "zod";
import { SERVICE_ICONS } from "@/lib/service-icons";
import type { TableName } from "./resources";

/** Empty strings / undefined become null. */
const blankToNull = (v: unknown) =>
  v === undefined || v === null || (typeof v === "string" && v.trim() === "") ? null : v;

const optText = (max: number) =>
  z.preprocess(blankToNull, z.string().trim().max(max, `Máximo ${max} caracteres.`).nullable());

const reqText = (max: number) =>
  z.string({ error: "Este campo es obligatorio." }).trim().min(1, "Este campo es obligatorio.").max(max, `Máximo ${max} caracteres.`);

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const optDate = z.preprocess(blankToNull, z.string().regex(dateRegex, "Fecha inválida.").nullable());
const reqDate = z.string({ error: "Selecciona una fecha." }).regex(dateRegex, "Selecciona una fecha.");

const money = z.preprocess(
  (v) => (typeof v === "string" ? v.replace(/[$,\s]/g, "") : v),
  z.coerce.number({ error: "Precio inválido." }).min(0, "El precio no puede ser negativo.").max(999999, "Precio demasiado alto."),
);
const optMoney = z.preprocess(
  (v) => {
    const b = blankToNull(v);
    return typeof b === "string" ? b.replace(/[$,\s]/g, "") : b;
  },
  z.coerce.number({ error: "Precio inválido." }).min(0).max(999999).nullable(),
);

const sortOrder = z.preprocess(
  (v) => blankToNull(v) ?? 0,
  z.coerce.number({ error: "Número inválido." }).int("Debe ser un número entero.").min(-9999).max(9999),
);

const bool = z.preprocess((v) => v === true || v === "true" || v === "on", z.boolean());

const base = { is_active: bool, sort_order: sortOrder };

export const SCHEMAS = {
  promotions: z
    .object({
      ...base,
      title: reqText(160),
      description: optText(600),
      discount_label: optText(24),
      starts_at: optDate,
      ends_at: optDate,
    })
    .refine((d) => !d.starts_at || !d.ends_at || d.ends_at >= d.starts_at, {
      path: ["ends_at"],
      message: "La fecha de término debe ser igual o posterior a la de inicio.",
    }),
  medications: z.object({
    ...base,
    name: reqText(160),
    presentation: optText(160),
    category: optText(60),
    price: money,
    previous_price: optMoney,
    is_featured: bool,
  }),
  medical_services: z.object({
    ...base,
    name: reqText(160),
    description: optText(600),
    icon: z.preprocess(
      blankToNull,
      z.enum(Object.keys(SERVICE_ICONS) as [string, ...string[]]).nullable(),
    ),
    schedule: optText(120),
    price_label: optText(40),
  }),
  announcements: z.object({
    ...base,
    title: reqText(200),
    summary: optText(600),
    content: optText(5000),
    published_at: reqDate,
  }),
} satisfies Record<TableName, z.ZodType>;

export type FieldErrors = Record<string, string>;

export function flattenErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
