"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils/cn";

export function NavLink({
  href,
  label,
  icon: Icon,
  dark = false,
  exact = false,
  className,
}: {
  href: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  dark?: boolean;
  exact?: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-extrabold transition",
        dark
          ? active
            ? "bg-amber-400 text-slate-950 shadow-sm"
            : "text-slate-200 hover:bg-white/10 hover:text-white"
          : active
            ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
            : "text-slate-700 hover:bg-slate-100 hover:text-slate-950",
        className,
      )}
      aria-current={active ? "page" : undefined}
    >
      {Icon ? <Icon className="size-[18px] shrink-0" /> : null}
      <span>{label}</span>
    </Link>
  );
}
