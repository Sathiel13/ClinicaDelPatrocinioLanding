import {
  Activity,
  Baby,
  Bandage,
  ClipboardPlus,
  Droplet,
  FileCheck,
  HeartPulse,
  Microscope,
  Pill,
  ShieldPlus,
  Stethoscope,
  Syringe,
  Thermometer,
  type LucideIcon,
} from "lucide-react";

/** Icons the admin can choose for a medical service (stored by name in `icon`). */
export const SERVICE_ICONS = {
  Stethoscope: { icon: Stethoscope, label: "Estetoscopio" },
  Syringe: { icon: Syringe, label: "Inyección" },
  HeartPulse: { icon: HeartPulse, label: "Presión / corazón" },
  Droplet: { icon: Droplet, label: "Glucosa / gota" },
  Bandage: { icon: Bandage, label: "Curación" },
  FileCheck: { icon: FileCheck, label: "Certificado" },
  Thermometer: { icon: Thermometer, label: "Temperatura" },
  Activity: { icon: Activity, label: "Signos vitales" },
  Baby: { icon: Baby, label: "Pediatría" },
  Microscope: { icon: Microscope, label: "Laboratorio" },
  ClipboardPlus: { icon: ClipboardPlus, label: "Chequeo" },
  ShieldPlus: { icon: ShieldPlus, label: "Prevención" },
  Pill: { icon: Pill, label: "Medicamento" },
} satisfies Record<string, { icon: LucideIcon; label: string }>;

export type ServiceIconName = keyof typeof SERVICE_ICONS;

export function getServiceIcon(name: string | null | undefined): LucideIcon {
  return (name && name in SERVICE_ICONS
    ? SERVICE_ICONS[name as ServiceIconName].icon
    : Stethoscope);
}
