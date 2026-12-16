import Link from "next/link";
import { Clock, Cross, Lock, MapPin, Phone } from "lucide-react";
import { navLinks, siteConfig, whatsappUrl } from "@/lib/site-config";
import { WhatsappIcon } from "./whatsapp-icon";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-1">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-sky-500 text-white">
              <Cross className="size-5" strokeWidth={2.5} />
            </span>
            <span className="text-base font-bold text-white">Clínica del Patrocinio</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Clínica y farmacia de confianza: medicamentos a precios competitivos y atención médica
            cercana para toda la familia.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Contacto</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-sky-400" />
              <a href={siteConfig.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {siteConfig.address}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-sky-400" />
              <a href={siteConfig.phoneHref} className="hover:text-white">
                {siteConfig.phone}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <WhatsappIcon className="size-4 shrink-0 text-sky-400" />
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                WhatsApp
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Horarios</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {siteConfig.hours.map((h) => (
              <li key={h.days} className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-sky-400" />
                <span>
                  <span className="block text-slate-200">{h.days}</span>
                  <span className="text-slate-400">{h.time}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Navegación</h3>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm md:grid-cols-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {siteConfig.name}. Todos los derechos reservados.</p>
          <p className="text-center">
            Precios sujetos a cambio sin previo aviso. Consulte a su médico.
          </p>
          <Link href="/admin" className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-300">
            <Lock className="size-3" />
            Administración
          </Link>
        </div>
      </div>
    </footer>
  );
}
