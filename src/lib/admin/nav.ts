import { LayoutDashboard, Megaphone, Pill, Stethoscope, Tag } from "lucide-react";

/** Admin navigation. Kept outside "use client" files so Server Components can read it. */
export const NAV_ITEMS = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/promociones", label: "Promociones", icon: Tag },
  { href: "/admin/medicamentos", label: "Medicamentos", icon: Pill },
  { href: "/admin/servicios", label: "Servicios", icon: Stethoscope },
  { href: "/admin/avisos", label: "Avisos", icon: Megaphone },
] as const;
