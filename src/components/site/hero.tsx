import { BadgePercent, Clock, MapPin, ShieldCheck, Stethoscope } from "lucide-react";
import { siteConfig, whatsappUrl } from "@/lib/site-config";
import { WhatsappIcon } from "./whatsapp-icon";

const highlights = [
  { icon: BadgePercent, title: "Precios competitivos", text: "Ahorra en tus medicamentos de siempre." },
  { icon: Stethoscope, title: "Consulta médica", text: "Atención cercana para toda la familia." },
  { icon: ShieldCheck, title: "Confianza", text: "Medicamentos con registro sanitario." },
];

export function Hero() {
  return (
    <section id="inicio" className="relative scroll-mt-16 sm:scroll-mt-28 overflow-hidden bg-gradient-to-b from-sky-50 via-white to-white">
      {/* Soft decorative shapes */}
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-sky-200/40 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute top-40 -left-32 size-80 rounded-full bg-sky-100/70 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16 lg:px-8 lg:pt-20 lg:pb-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-semibold text-sky-700 shadow-sm">
            <span className="size-1.5 rounded-full bg-sky-500" />
            Clínica y Farmacia
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-balance text-navy sm:text-5xl lg:text-6xl">
            Tu salud, cerca de ti y <span className="text-sky-600">a buen precio</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-pretty text-slate-600">
            Medicamentos a precios competitivos, promociones cada mes y servicios médicos con la
            atención amable que mereces, en un solo lugar.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-navy px-6 font-semibold text-white shadow-lg shadow-slate-900/10 transition-colors hover:bg-navy-soft"
            >
              <WhatsappIcon className="size-5" />
              Escríbenos por WhatsApp
            </a>
            <a
              href={siteConfig.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-sky-200 bg-white px-6 font-semibold text-sky-700 transition-colors hover:border-sky-300 hover:bg-sky-50"
            >
              <MapPin className="size-5" />
              Ver ubicación
            </a>
          </div>

          <ul className="mt-10 grid gap-4 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3 sm:flex-col sm:gap-2">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                  <Icon className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-navy">{title}</span>
                  <span className="block text-sm text-slate-500">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Hours card */}
        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xl shadow-sky-900/5 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-sky-600 text-white">
              <Clock className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-navy">Horario de atención</h2>
              <p className="text-sm text-slate-500">Farmacia</p>
            </div>
          </div>

          <dl className="mt-6 divide-y divide-slate-100">
            {siteConfig.hours.map((h) => (
              <div key={h.days} className="flex items-center justify-between py-3">
                <dt className="text-sm text-slate-600">{h.days}</dt>
                <dd className="text-sm font-semibold text-navy">{h.time}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 rounded-2xl bg-sky-50 p-4 text-sm text-sky-800">
            <p className="flex items-start gap-2">
              <Stethoscope className="mt-0.5 size-4 shrink-0" />
              {siteConfig.clinicHours}
            </p>
          </div>

          <div className="mt-4 flex items-start gap-2 text-sm text-slate-600">
            <MapPin className="mt-0.5 size-4 shrink-0 text-sky-600" />
            <span>{siteConfig.address}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
