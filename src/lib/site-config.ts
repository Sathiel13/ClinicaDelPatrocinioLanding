/**
 * Datos de contacto del negocio.
 * TODO: reemplazar con los datos reales de la clínica antes de publicar.
 */
export const siteConfig = {
  name: "Clínica y Farmacia del Patrocinio",
  shortName: "Clínica del Patrocinio",
  tagline: "Tu salud, cerca de ti y a buen precio",
  address: "Av. del Patrocinio 123, Col. Centro, C.P. 00000",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica+y+Farmacia+del+Patrocinio",
  phone: "+52 000 000 0000",
  phoneHref: "tel:+520000000000",
  /** Número de WhatsApp en formato internacional, solo dígitos. */
  whatsapp: "520000000000",
  whatsappMessage: "Hola, me gustaría recibir información.",
  hours: [
    { days: "Lunes a Sábado", time: "8:00 – 22:00" },
    { days: "Domingo", time: "9:00 – 15:00" },
  ],
  clinicHours: "Consultas: Lunes a Sábado, 9:00 – 20:00",
} as const;

export function whatsappUrl(message: string = siteConfig.whatsappMessage) {
  return `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const navLinks = [
  { href: "#inicio", label: "Inicio" },
  { href: "#promociones", label: "Promociones" },
  { href: "#medicamentos", label: "Medicamentos" },
  { href: "#servicios", label: "Servicios Médicos" },
  { href: "#avisos", label: "Avisos" },
] as const;
