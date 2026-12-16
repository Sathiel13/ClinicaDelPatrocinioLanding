import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  src: string | null;
  alt: string;
  icon: LucideIcon;
  className?: string;
  sizes?: string;
  /** "contain" suits product photos on white; "cover" suits banners. */
  fit?: "cover" | "contain";
};

/** Image from Supabase Storage, or a soft sky placeholder with an icon when there is none. */
export function MediaImage({ src, alt, icon: Icon, className, sizes, fit = "cover" }: Props) {
  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-br from-sky-50 to-sky-100", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes ?? "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
          className={cn(fit === "contain" ? "object-contain p-4" : "object-cover")}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
          <div className="flex size-16 items-center justify-center rounded-2xl bg-white/80 text-sky-500 shadow-sm ring-1 ring-sky-200">
            <Icon className="size-8" strokeWidth={1.75} />
          </div>
        </div>
      )}
    </div>
  );
}
