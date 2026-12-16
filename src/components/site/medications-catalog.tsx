"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Pill, Search, X } from "lucide-react";
import { discountPercent, formatPrice } from "@/lib/format";
import type { Medication } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MediaImage } from "./media-image";

const ALL = "Todas";

function normalize(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function MedicationsCatalog({ medications }: { medications: Medication[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const deferredQuery = useDeferredValue(query);

  const categories = useMemo(() => {
    const set = new Set(medications.map((m) => m.category).filter(Boolean) as string[]);
    return [ALL, ...Array.from(set).sort((a, b) => a.localeCompare(b, "es"))];
  }, [medications]);

  const filtered = useMemo(() => {
    const q = normalize(deferredQuery.trim());
    return medications.filter((m) => {
      if (category !== ALL && m.category !== category) return false;
      if (!q) return true;
      return normalize(`${m.name} ${m.presentation ?? ""} ${m.category ?? ""}`).includes(q);
    });
  }, [medications, deferredQuery, category]);

  return (
    <div>
      <div className="flex flex-col gap-4">
        <label className="relative block max-w-xl">
          <span className="sr-only">Buscar medicamento</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, ej. paracetamol"
            className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-11 pl-12 text-base text-navy shadow-sm outline-none placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </label>

        {categories.length > 2 ? (
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                  category === c
                    ? "border-sky-600 bg-sky-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-700",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <p className="mt-6 text-sm text-slate-500" aria-live="polite">
        {filtered.length === 1 ? "1 medicamento" : `${filtered.length} medicamentos`}
      </p>

      {filtered.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((med) => {
            const off = discountPercent(med.price, med.previous_price);
            return (
              <li
                key={med.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg hover:shadow-sky-900/5"
              >
                <div className="relative">
                  <MediaImage
                    src={med.image_url}
                    alt={med.name}
                    icon={Pill}
                    fit="contain"
                    className="aspect-square bg-none bg-surface"
                    sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                  />
                  {off ? (
                    <span className="absolute top-2 right-2 rounded-full bg-sky-600 px-2 py-0.5 text-xs font-bold text-white">
                      -{off}%
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  {med.category ? (
                    <span className="mb-2 w-fit rounded-full bg-sky-100 px-2 py-0.5 text-[0.7rem] font-semibold text-sky-700">
                      {med.category}
                    </span>
                  ) : null}
                  <h3 className="text-sm font-semibold text-navy sm:text-base">{med.name}</h3>
                  {med.presentation ? (
                    <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{med.presentation}</p>
                  ) : null}
                  <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-3">
                    <span className="text-lg font-bold text-sky-700 sm:text-xl">{formatPrice(med.price)}</span>
                    {off && med.previous_price ? (
                      <span className="text-xs text-slate-400 line-through sm:text-sm">
                        {formatPrice(med.previous_price)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Pill className="mx-auto size-8 text-slate-300" />
          <p className="mt-3 font-medium text-navy">No encontramos ese medicamento</p>
          <p className="mt-1 text-sm text-slate-500">
            Pregúntanos por WhatsApp: es posible que lo tengamos en tienda.
          </p>
        </div>
      )}
    </div>
  );
}
