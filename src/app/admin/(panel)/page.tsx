import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { NAV_ITEMS } from "@/lib/admin/nav";
import { PageFallback } from "@/components/admin/page-fallback";
import { getCounts } from "@/lib/admin/data";
import { ADMIN_NAV } from "@/lib/admin/resources";

export const metadata: Metadata = { title: { absolute: "Resumen · Admin" } };

export default function DashboardPage() {
  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-navy">Resumen</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Administra el contenido que aparece en el sitio público. Los cambios se publican al guardar.
        </p>
      </header>
      <Suspense fallback={<PageFallback />}>
        <SectionCards />
      </Suspense>
    </>
  );
}

async function SectionCards() {
  const counts = await getCounts();
  return (
      <ul className="grid gap-4 sm:grid-cols-2">
        {ADMIN_NAV.map((config) => {
          const c = counts[config.table];
          const Icon = NAV_ITEMS.find((n) => n.href === config.path)?.icon;
          return (
            <li key={config.table}>
              <Link
                href={config.path}
                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-sky-200 hover:shadow-lg hover:shadow-sky-900/5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                    {Icon ? <Icon className="size-5" /> : null}
                  </span>
                  <ArrowRight className="size-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-600" />
                </div>
                <h2 className="mt-4 font-semibold text-navy">{config.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  <span className="text-2xl font-bold text-navy">{c.active}</span>{" "}
                  {config.activeLabel.toLowerCase()}s de {c.total}
                </p>
                {c.total === 0 ? (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-700">
                    <AlertTriangle className="size-3.5" />
                    Vacío: el sitio muestra contenido de ejemplo.
                  </p>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
  );
}
