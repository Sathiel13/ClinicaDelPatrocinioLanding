import Image from "next/image";
import { Clock, Stethoscope } from "lucide-react";
import { getServiceIcon } from "@/lib/service-icons";
import { siteConfig, whatsappUrl } from "@/lib/site-config";
import type { MedicalService } from "@/lib/types";
import { EmptySection } from "./empty-section";
import { SectionHeading } from "./section-heading";

export function ServicesSection({ services }: { services: MedicalService[] }) {
  return (
    <section id="servicios" className="scroll-mt-16 sm:scroll-mt-28 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Clínica"
          title="Servicios médicos"
          description="Atención profesional y cercana, sin largas esperas."
        >
          <p className="inline-flex w-fit items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 text-sm font-medium text-sky-800">
            <Clock className="size-4" />
            {siteConfig.clinicHours}
          </p>
        </SectionHeading>

        {services.length === 0 ? (
          <EmptySection
            icon={Stethoscope}
            title="Consulta nuestros servicios"
            text="Pronto publicaremos el detalle de los servicios de la clínica."
          />
        ) : null}
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = getServiceIcon(service.icon);
            return (
              <li
                key={service.id}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 transition-all hover:border-sky-200 hover:shadow-lg hover:shadow-sky-900/5"
              >
                <div className="flex items-start justify-between gap-4">
                  {service.image_url ? (
                    <div className="relative size-14 overflow-hidden rounded-xl bg-sky-50">
                      <Image src={service.image_url} alt="" fill sizes="56px" className="object-cover" />
                    </div>
                  ) : (
                    <span className="flex size-14 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                      <Icon className="size-7" strokeWidth={1.75} />
                    </span>
                  )}
                  {service.price_label ? (
                    <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                      {service.price_label}
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-navy">{service.name}</h3>
                {service.description ? (
                  <p className="mt-2 text-sm text-slate-600">{service.description}</p>
                ) : null}
                {service.schedule ? (
                  <p className="mt-auto flex items-center gap-1.5 pt-5 text-sm text-slate-500">
                    <Clock className="size-4 text-sky-500" />
                    {service.schedule}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-sky-100 to-sky-50 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h3 className="text-lg font-bold text-navy">¿Necesitas una consulta?</h3>
            <p className="mt-1 text-sm text-slate-600">
              Escríbenos y te decimos el tiempo de espera o agendamos tu visita.
            </p>
          </div>
          <a
            href={whatsappUrl("Hola, quisiera agendar una consulta médica.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-soft"
          >
            Agendar por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
