/**
 * Shared (client + server) description of each admin-managed table:
 * labels, routes and form fields. Validation lives in `schemas.ts`.
 */

export type TableName = "promotions" | "medications" | "medical_services" | "announcements";

export type FieldType = "text" | "textarea" | "number" | "date" | "icon" | "switch";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  /** Suggest values already used in this column (HTML datalist). */
  suggestFromColumn?: boolean;
  /** Grid span inside the form (2 = full width on desktop). */
  span?: 1 | 2;
  step?: string;
};

export type ResourceConfig = {
  table: TableName;
  path: string;
  title: string;
  singular: string;
  /** Grammatical gender, to say "Nueva promoción" vs "Nuevo medicamento". */
  feminine: boolean;
  description: string;
  /** Label for the `is_active` switch. */
  activeLabel: string;
  inactiveLabel: string;
  /** Column shown as the row title. */
  titleField: string;
  imageRequired: boolean;
  /** Public site crops the image to 16:9 (banners) instead of showing it whole. */
  imageLandscape: boolean;
  imageHint: string;
  fields: FieldDef[];
};

export const RESOURCES: Record<TableName, ResourceConfig> = {
  promotions: {
    table: "promotions",
    path: "/admin/promociones",
    title: "Promociones",
    singular: "promoción",
    feminine: true,
    description: "Banners y ofertas vigentes. Solo las activas y dentro de su vigencia se muestran en el sitio.",
    activeLabel: "Activa",
    inactiveLabel: "Inactiva",
    titleField: "title",
    imageRequired: false,
    imageLandscape: true,
    imageHint: "Usa una imagen horizontal (16:9, por ejemplo 1600×900 px). En el sitio se recorta a ese formato.",
    fields: [
      { name: "title", label: "Título", type: "text", required: true, span: 2, placeholder: "2x1 en vitaminas" },
      { name: "description", label: "Descripción breve", type: "textarea", span: 2 },
      { name: "discount_label", label: "Etiqueta de descuento", type: "text", placeholder: "2x1, -20%, Gratis" },
      { name: "sort_order", label: "Orden", type: "number", step: "1", help: "Menor número aparece primero." },
      { name: "starts_at", label: "Inicia", type: "date", help: "Opcional." },
      { name: "ends_at", label: "Termina", type: "date", help: "Opcional. Se oculta al vencer." },
    ],
  },
  medications: {
    table: "medications",
    path: "/admin/medicamentos",
    title: "Medicamentos",
    singular: "medicamento",
    feminine: false,
    description: "Catálogo destacado con precio. Solo los visibles aparecen en el sitio.",
    activeLabel: "Visible",
    inactiveLabel: "Oculto",
    titleField: "name",
    imageRequired: false,
    imageLandscape: false,
    imageHint: "Foto del producto, de preferencia sobre fondo blanco. Se muestra completa, sin recortes.",
    fields: [
      { name: "name", label: "Nombre", type: "text", required: true, placeholder: "Paracetamol" },
      { name: "category", label: "Categoría", type: "text", suggestFromColumn: true, placeholder: "Analgésicos" },
      { name: "presentation", label: "Presentación / gramaje", type: "text", span: 2, placeholder: "500 mg · Caja con 20 tabletas" },
      { name: "price", label: "Precio (MXN)", type: "number", required: true, step: "0.01", placeholder: "29.00" },
      { name: "previous_price", label: "Precio anterior (opcional)", type: "number", step: "0.01", help: "Se muestra tachado si es mayor al precio." },
      { name: "sort_order", label: "Orden", type: "number", step: "1" },
      { name: "is_featured", label: "Destacado (aparece primero)", type: "switch" },
    ],
  },
  medical_services: {
    table: "medical_services",
    path: "/admin/servicios",
    title: "Servicios médicos",
    singular: "servicio",
    feminine: false,
    description: "Servicios de la clínica con horario y precio orientativo.",
    activeLabel: "Visible",
    inactiveLabel: "Oculto",
    titleField: "name",
    imageRequired: false,
    imageLandscape: false,
    imageHint: "Opcional: se muestra pequeña y cuadrada junto al servicio. Si no subes una, se usa el icono.",
    fields: [
      { name: "name", label: "Nombre del servicio", type: "text", required: true, span: 2, placeholder: "Consulta médica general" },
      { name: "description", label: "Descripción breve", type: "textarea", span: 2 },
      { name: "icon", label: "Icono", type: "icon", help: "Se usa si no subes imagen." },
      { name: "price_label", label: "Precio", type: "text", placeholder: "Desde $50" },
      { name: "schedule", label: "Horario / disponibilidad", type: "text", placeholder: "Lun a Sáb · 9:00 – 20:00" },
      { name: "sort_order", label: "Orden", type: "number", step: "1" },
    ],
  },
  announcements: {
    table: "announcements",
    path: "/admin/avisos",
    title: "Noticias y avisos",
    singular: "aviso",
    feminine: false,
    description: "Horarios especiales, campañas de salud y novedades. Solo los publicados aparecen en el sitio.",
    activeLabel: "Publicado",
    inactiveLabel: "Borrador",
    titleField: "title",
    imageRequired: false,
    imageLandscape: true,
    imageHint: "Usa una imagen horizontal (16:9, por ejemplo 1600×900 px). En el sitio se recorta a ese formato.",
    fields: [
      { name: "title", label: "Título", type: "text", required: true, span: 2 },
      { name: "published_at", label: "Fecha", type: "date", required: true },
      { name: "sort_order", label: "Orden", type: "number", step: "1" },
      { name: "summary", label: "Resumen", type: "textarea", span: 2, help: "Se muestra en la tarjeta." },
      { name: "content", label: "Contenido completo (opcional)", type: "textarea", span: 2, help: "Se muestra al pulsar “Leer más”." },
    ],
  },
};

export const ADMIN_NAV = [
  RESOURCES.promotions,
  RESOURCES.medications,
  RESOURCES.medical_services,
  RESOURCES.announcements,
];

export function newLabel(config: ResourceConfig) {
  return `${config.feminine ? "Nueva" : "Nuevo"} ${config.singular}`;
}
