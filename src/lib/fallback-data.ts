import type { Announcement, MedicalService, Medication, Promotion } from "./types";

/**
 * Datos de ejemplo: se muestran en el sitio público solo cuando Supabase
 * no está configurado o la tabla correspondiente no tiene registros activos.
 */

const base = {
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
  is_active: true,
  image_url: null,
};

export const fallbackPromotions: Promotion[] = [
  {
    ...base,
    id: "demo-promo-1",
    sort_order: 1,
    title: "2x1 en vitaminas y suplementos",
    description:
      "Lleva dos frascos de vitamina C, complejo B o multivitamínicos seleccionados y paga solo uno.",
    discount_label: "2x1",
    starts_at: "2026-12-01",
    ends_at: "2027-01-31",
  },
  {
    ...base,
    id: "demo-promo-2",
    sort_order: 2,
    title: "Temporada invernal: antigripales",
    description:
      "Descuento en antigripales, jarabes para la tos y analgésicos para que pases el invierno sin preocupaciones.",
    discount_label: "-20%",
    starts_at: null,
    ends_at: "2027-02-28",
  },
  {
    ...base,
    id: "demo-promo-3",
    sort_order: 3,
    title: "Toma de glucosa gratis",
    description:
      "En la compra de tu medicamento para diabetes, te tomamos la glucosa sin costo en la clínica.",
    discount_label: "Gratis",
    starts_at: null,
    ends_at: null,
  },
];

export const fallbackMedications: Medication[] = [
  {
    ...base,
    id: "demo-med-1",
    sort_order: 1,
    name: "Paracetamol",
    presentation: "500 mg · Caja con 20 tabletas",
    category: "Analgésicos",
    price: 29,
    previous_price: 45,
    is_featured: true,
  },
  {
    ...base,
    id: "demo-med-2",
    sort_order: 2,
    name: "Ibuprofeno",
    presentation: "400 mg · Caja con 10 tabletas",
    category: "Antiinflamatorios",
    price: 35,
    previous_price: 52,
    is_featured: true,
  },
  {
    ...base,
    id: "demo-med-3",
    sort_order: 3,
    name: "Amoxicilina",
    presentation: "500 mg · Caja con 12 cápsulas",
    category: "Antibióticos",
    price: 89,
    previous_price: 120,
    is_featured: true,
  },
  {
    ...base,
    id: "demo-med-4",
    sort_order: 4,
    name: "Loratadina",
    presentation: "10 mg · Caja con 10 tabletas",
    category: "Antialérgicos",
    price: 39,
    previous_price: null,
    is_featured: false,
  },
  {
    ...base,
    id: "demo-med-5",
    sort_order: 5,
    name: "Omeprazol",
    presentation: "20 mg · Caja con 14 cápsulas",
    category: "Gastrointestinales",
    price: 45,
    previous_price: 68,
    is_featured: false,
  },
  {
    ...base,
    id: "demo-med-6",
    sort_order: 6,
    name: "Metformina",
    presentation: "850 mg · Caja con 30 tabletas",
    category: "Diabetes",
    price: 59,
    previous_price: null,
    is_featured: false,
  },
  {
    ...base,
    id: "demo-med-7",
    sort_order: 7,
    name: "Losartán",
    presentation: "50 mg · Caja con 30 tabletas",
    category: "Hipertensión",
    price: 75,
    previous_price: 110,
    is_featured: false,
  },
  {
    ...base,
    id: "demo-med-8",
    sort_order: 8,
    name: "Suero oral",
    presentation: "Sabor coco · Botella 625 ml",
    category: "Hidratación",
    price: 22,
    previous_price: null,
    is_featured: false,
  },
];

export const fallbackServices: MedicalService[] = [
  {
    ...base,
    id: "demo-srv-1",
    sort_order: 1,
    name: "Consulta médica general",
    description: "Atención médica para toda la familia, diagnóstico y receta.",
    icon: "Stethoscope",
    schedule: "Lun a Sáb · 9:00 – 20:00",
    price_label: "Desde $50",
  },
  {
    ...base,
    id: "demo-srv-2",
    sort_order: 2,
    name: "Aplicación de inyecciones",
    description: "Aplicación intramuscular y subcutánea con material estéril desechable.",
    icon: "Syringe",
    schedule: "Todos los días · 8:00 – 21:00",
    price_label: "Desde $30",
  },
  {
    ...base,
    id: "demo-srv-3",
    sort_order: 3,
    name: "Toma de presión arterial",
    description: "Medición rápida y registro para el control de tu presión.",
    icon: "HeartPulse",
    schedule: "Todos los días · 8:00 – 21:00",
    price_label: "Sin costo",
  },
  {
    ...base,
    id: "demo-srv-4",
    sort_order: 4,
    name: "Medición de glucosa",
    description: "Prueba capilar de glucosa en minutos, ideal para tu control diario.",
    icon: "Droplet",
    schedule: "Lun a Sáb · 8:00 – 20:00",
    price_label: "$40",
  },
  {
    ...base,
    id: "demo-srv-5",
    sort_order: 5,
    name: "Curaciones",
    description: "Limpieza y curación de heridas, retiro de puntos y vendajes.",
    icon: "Bandage",
    schedule: "Lun a Sáb · 9:00 – 20:00",
    price_label: "Desde $60",
  },
  {
    ...base,
    id: "demo-srv-6",
    sort_order: 6,
    name: "Certificados médicos",
    description: "Certificados de salud para escuela, trabajo o actividades deportivas.",
    icon: "FileCheck",
    schedule: "Lun a Sáb · 9:00 – 20:00",
    price_label: "$120",
  },
];

export const fallbackAnnouncements: Announcement[] = [
  {
    ...base,
    id: "demo-news-1",
    sort_order: 1,
    title: "Horario especial por fiestas decembrinas",
    summary:
      "El 24 y 31 de diciembre atenderemos de 8:00 a 16:00. El 25 de diciembre y el 1 de enero permaneceremos cerrados.",
    content: null,
    published_at: "2026-12-15",
  },
  {
    ...base,
    id: "demo-news-2",
    sort_order: 2,
    title: "Campaña de vacunación contra la influenza",
    summary:
      "Acércate a la clínica para recibir información sobre la vacuna de temporada. Recomendada para adultos mayores y niños.",
    content: null,
    published_at: "2026-12-05",
  },
  {
    ...base,
    id: "demo-news-3",
    sort_order: 3,
    title: "Nuevo servicio de certificados médicos",
    summary:
      "Ya puedes tramitar tu certificado médico para escuela o trabajo en nuestra clínica, sin cita previa.",
    content: null,
    published_at: "2026-11-20",
  },
];
