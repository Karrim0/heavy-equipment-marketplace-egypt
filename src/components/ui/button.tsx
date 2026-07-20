import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export function buttonVariants({
  variant = "primary",
  className = "",
}: {
  variant?: "primary" | "outline" | "ghost";
  className?: string;
} = {}) {
  return cn(
    "focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-black transition duration-200 disabled:pointer-events-none disabled:opacity-50",
    {
      "bg-amber-400 text-slate-950 shadow-sm shadow-amber-900/10 hover:-translate-y-0.5 hover:bg-amber-300 hover:shadow-md": variant === "primary",
      "border border-slate-300 bg-white text-slate-800 shadow-sm hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-50": variant === "outline",
      "text-slate-700 hover:bg-slate-100 hover:text-slate-950": variant === "ghost",
    },
    className,
  );
}

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" }) {
  return <button type={type} className={buttonVariants({ variant, className })} {...props} />;
}
