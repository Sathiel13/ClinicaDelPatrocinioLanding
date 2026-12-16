import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Cross, ExternalLink } from "lucide-react";
import { MobileTabBar, SidebarNav } from "@/components/admin/admin-nav";
import { PageFallback } from "@/components/admin/page-fallback";
import { UserMenu } from "@/components/admin/user-menu";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: { default: "Administración", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-full flex-1 bg-surface">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <Link href="/admin" className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-sky-600 text-white">
            <Cross className="size-4" strokeWidth={2.5} />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-navy">Del Patrocinio</span>
            <span className="block text-[0.7rem] text-slate-500">Administración</span>
          </span>
        </Link>
        <div className="flex-1 p-3">
          <SidebarNav />
        </div>
        <div className="border-t border-slate-100 p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-navy"
          >
            <ExternalLink className="size-4" /> Ver sitio público
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <Link href="/admin" className="flex items-center gap-2 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-lg bg-sky-600 text-white">
              <Cross className="size-4" strokeWidth={2.5} />
            </span>
            <span className="text-sm font-bold text-navy">Administración</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="hidden items-center gap-1.5 text-sm text-slate-500 hover:text-sky-700 lg:flex"
          >
            Clínica y Farmacia del Patrocinio <ExternalLink className="size-3.5" />
          </Link>
          <Suspense fallback={<span className="h-9 w-24" />}>
            <UserMenu />
          </Suspense>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
          <Suspense fallback={<PageFallback />}>{children}</Suspense>
        </main>
      </div>

      <MobileTabBar />
      <Toaster theme="light" position="top-center" richColors />
    </div>
  );
}
