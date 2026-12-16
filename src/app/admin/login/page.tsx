import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Cross } from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Acceso administrador",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-full flex-1 flex-col items-center justify-center bg-gradient-to-b from-sky-50 to-surface px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-sm">
            <Cross className="size-6" strokeWidth={2.5} />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-navy">Panel de administración</h1>
          <p className="mt-1 text-sm text-slate-500">Clínica y Farmacia del Patrocinio</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-sky-900/5 sm:p-8">
          <LoginForm />
        </div>

        <Link
          href="/"
          className="mt-6 flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-sky-700"
        >
          <ArrowLeft className="size-4" />
          Volver al sitio
        </Link>
      </div>
    </main>
  );
}
