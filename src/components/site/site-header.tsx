"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, Cross, MapPin, Menu, Phone, X } from "lucide-react";
import { navLinks, siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      {/* Top bar (navy accent) */}
      <div className="hidden bg-navy text-slate-200 sm:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <p className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-sky-300" />
            {siteConfig.hours.map((h) => `${h.days} ${h.time}`).join(" · ")}
          </p>
          <a href={siteConfig.phoneHref} className="flex items-center gap-1.5 hover:text-white">
            <Phone className="size-3.5 text-sky-300" />
            {siteConfig.phone}
          </a>
        </div>
      </div>

      {/* Main nav */}
      <div className="relative border-b border-slate-200/80 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <span className="flex size-9 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
              <Cross className="size-5" strokeWidth={2.5} />
            </span>
            <span className="leading-tight">
              <span className="block text-[0.95rem] font-bold text-navy">Clínica del Patrocinio</span>
              <span className="block text-[0.7rem] font-medium tracking-wide text-sky-600 uppercase">
                Clínica y Farmacia
              </span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-sky-50 hover:text-sky-700"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={siteConfig.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-700 sm:inline-flex"
            >
              <MapPin className="size-4" />
              Cómo llegar
            </a>
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-lg text-navy hover:bg-sky-50 lg:hidden"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        <div
          id="mobile-menu"
          className={cn(
            "absolute inset-x-0 top-full grid border-b border-slate-200 bg-white shadow-lg shadow-slate-900/5 transition-[grid-template-rows] duration-200 lg:hidden",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr] border-transparent shadow-none",
          )}
        >
          <div className="overflow-hidden">
            <ul className="mx-auto max-w-7xl space-y-1 px-4 py-3 sm:px-6">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-base font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-700"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <a
                  href={siteConfig.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 font-semibold text-white"
                >
                  <MapPin className="size-4" />
                  Cómo llegar
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}
