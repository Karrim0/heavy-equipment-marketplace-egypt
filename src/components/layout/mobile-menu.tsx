"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/lib/config/site";

export function MobileMenu({ loggedIn }: { loggedIn: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-white"
        aria-label="فتح القائمة"
        aria-expanded={open}
      >
        <Menu className="size-5" />
      </button>
      {open ? (
        <div className="fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <aside
            className="ms-auto flex h-full w-[min(88vw,360px)] flex-col bg-white p-5 text-slate-950 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
              <BrandLogo />
              <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-xl bg-slate-100" aria-label="إغلاق القائمة">
                <X className="size-5" />
              </button>
            </div>
            <nav className="mt-5 grid gap-2">
              {siteConfig.navigation.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 font-black hover:bg-slate-100">
                  {item.label}
                </Link>
              ))}
              <Link href="/dashboard/equipment/new" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 font-black hover:bg-slate-100">بيع معدتك</Link>
              <Link href="/dashboard/requests/new" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 font-black hover:bg-slate-100">أضف طلبًا</Link>
            </nav>
            <div className="mt-auto grid gap-3 border-t border-slate-200 pt-5">
              <Link href={loggedIn ? "/dashboard" : "/auth/login"} onClick={() => setOpen(false)} className={buttonVariants({ className: "w-full" })}>
                {loggedIn ? "لوحة التحكم" : "تسجيل الدخول"}
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
