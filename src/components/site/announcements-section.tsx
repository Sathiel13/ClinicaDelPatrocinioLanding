import { CalendarDays, Megaphone } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { Announcement } from "@/lib/types";
import { EmptySection } from "./empty-section";
import { MediaImage } from "./media-image";
import { SectionHeading } from "./section-heading";

export function AnnouncementsSection({ announcements }: { announcements: Announcement[] }) {
  return (
    <section id="avisos" className="scroll-mt-16 sm:scroll-mt-28 bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Noticias"
          title="Avisos importantes"
          description="Horarios especiales, campañas de salud y novedades de la clínica."
        />

        {announcements.length === 0 ? (
          <EmptySection
            icon={Megaphone}
            title="Sin avisos por ahora"
            text="Aquí publicaremos horarios especiales y campañas de salud."
          />
        ) : null}
        <ul className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {announcements.map((item) => (
            <li key={item.id}>
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
                {item.image_url ? (
                  <MediaImage src={item.image_url} alt={item.title} icon={Megaphone} className="aspect-[16/9]" />
                ) : null}
                <div className="flex flex-1 flex-col p-6">
                  <time
                    dateTime={item.published_at}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-sky-600 uppercase"
                  >
                    <CalendarDays className="size-3.5" />
                    {formatDate(item.published_at)}
                  </time>
                  <h3 className="mt-3 text-lg font-semibold text-navy">{item.title}</h3>
                  {item.summary ? <p className="mt-2 text-sm text-slate-600">{item.summary}</p> : null}
                  {item.content ? (
                    <details className="group mt-3 text-sm text-slate-600">
                      <summary className="cursor-pointer font-medium text-sky-700 marker:content-none hover:text-sky-800">
                        <span className="group-open:hidden">Leer más</span>
                        <span className="hidden group-open:inline">Mostrar menos</span>
                      </summary>
                      <p className="mt-2 whitespace-pre-line">{item.content}</p>
                    </details>
                  ) : null}
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
