import { cn } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
};

export function SectionHeading({ eyebrow, title, description, className, children }: Props) {
  return (
    <div className={cn("mb-8 flex flex-col gap-4 sm:mb-10 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <p className="text-sm font-semibold tracking-wide text-sky-600 uppercase">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">{title}</h2>
        {description ? <p className="mt-3 text-base text-slate-600">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}
