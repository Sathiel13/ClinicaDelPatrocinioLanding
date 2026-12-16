import { Pill } from "lucide-react";
import type { Medication } from "@/lib/types";
import { EmptySection } from "./empty-section";
import { MedicationsCatalog } from "./medications-catalog";
import { SectionHeading } from "./section-heading";

export function MedicationsSection({ medications }: { medications: Medication[] }) {
  return (
    <section id="medicamentos" className="scroll-mt-16 sm:scroll-mt-28 bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Farmacia"
          title="Medicamentos destacados"
          description="Precios competitivos en los medicamentos que más necesitas. Consulta disponibilidad en tienda."
        />
        {medications.length === 0 ? (
          <EmptySection
            icon={Pill}
            title="Catálogo en actualización"
            text="Estamos actualizando nuestros precios. Pregúntanos por el medicamento que buscas."
          />
        ) : (
          <MedicationsCatalog medications={medications} />
        )}
      </div>
    </section>
  );
}
