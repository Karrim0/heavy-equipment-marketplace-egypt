import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col justify-between gap-5 md:flex-row md:items-end", className)}>
      <div className="max-w-3xl">
        {eyebrow ? <p className="section-eyebrow">{eyebrow}</p> : null}
        <h2 className="mt-2 text-3xl font-black tracking-tight text-[var(--brand-950)] sm:text-4xl">{title}</h2>
        {description ? <p className="mt-3 text-base leading-8 text-slate-600">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
