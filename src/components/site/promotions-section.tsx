import { CalendarClock, Tag } from "lucide-react";
import { formatValidity } from "@/lib/format";
import type { Promotion } from "@/lib/types";
import { EmptySection } from "./empty-section";
import { MediaImage } from "./media-image";
import { SectionHeading } from "./section-heading";

export function PromotionsSection({ promotions }: { promotions: Promotion[] }) {
  return (
    <section id="promociones" className="scroll-mt-16 sm:scroll-mt-28 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Promociones"
          title="Ofertas vigentes"
          description="Aprovecha nuestras promociones del mes. Válidas en tienda hasta agotar existencias."
        />

        {promotions.length === 0 ? (
          <EmptySection
            icon={Tag}
            title="Muy pronto nuevas promociones"
            text="Estamos preparando las ofertas del mes. Pregunta por los descuentos vigentes en tienda."
          />
        ) : null}
        {/* Mobile: horizontal snap carousel · Desktop: grid */}
        <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {promotions.map((promo) => (
            <li
              key={promo.id}
              className="group w-[85%] shrink-0 snap-start overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm transition-shadow hover:shadow-lg hover:shadow-sky-900/5 sm:w-auto"
            >
              <div className="relative">
                <MediaImage
                  src={promo.image_url}
                  alt={promo.title}
                  icon={Tag}
                  className="aspect-[16/9]"
                />
                {promo.discount_label ? (
                  <span className="absolute top-3 left-3 rounded-full bg-sky-600 px-3 py-1 text-sm font-bold text-white shadow">
                    {promo.discount_label}
                  </span>
                ) : null}
              </div>
              <div className="p-5">
                <h3 className="text-lg font-semibold text-navy">{promo.title}</h3>
                {promo.description ? (
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">{promo.description}</p>
                ) : null}
                <p className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                  <CalendarClock className="size-3.5" />
                  {formatValidity(promo.starts_at, promo.ends_at)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
