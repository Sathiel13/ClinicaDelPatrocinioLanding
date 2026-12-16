import type { LucideIcon } from "lucide-react";
import { whatsappUrl } from "@/lib/site-config";

/** Shown in production when a section has nothing published. */
export function EmptySection({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-sky-200 bg-white px-6 py-12 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-sky-50 text-sky-500">
        <Icon className="size-6" />
      </span>
      <p className="mt-4 font-semibold text-navy">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
        {text}{" "}
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="font-medium text-sky-700 hover:underline">
          Escríbenos por WhatsApp
        </a>
        .
      </p>
    </div>
  );
}
