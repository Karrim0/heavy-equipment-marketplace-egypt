import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[22px] border border-slate-200/90 bg-white shadow-[var(--shadow-sm)]", className)} {...props} />;
}
