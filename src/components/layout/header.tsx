import Link from "next/link";
import { ClipboardPlus, Plus } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NotificationDropdown } from "@/features/trust/components/notification-dropdown";
import { getCurrentUser } from "@/lib/auth/current-user";
import { siteConfig } from "@/lib/config/site";

export async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[var(--brand-950)]/95 text-white shadow-lg shadow-slate-950/10 backdrop-blur-xl">
      <div className="container-shell flex min-h-[76px] items-center justify-between gap-5">
        <BrandLogo inverted />
        <nav className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1 lg:flex" aria-label="التنقل الرئيسي">
          {siteConfig.navigation.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-200 transition hover:bg-white/10 hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? <NotificationDropdown /> : null}
          <Link href="/dashboard/requests/new" className={buttonVariants({ variant: "outline", className: "hidden h-10 border-white/15 bg-white/5 px-4 text-white hover:bg-white/10 xl:inline-flex" })}>
            <ClipboardPlus className="size-4" />أضف طلبًا
          </Link>
          <Link href="/dashboard/equipment/new" className={buttonVariants({ className: "h-10 px-4" })}>
            <Plus className="size-4" />بيع معدتك
          </Link>
          <Link href={user ? "/dashboard" : "/auth/login"} className={buttonVariants({ variant: "outline", className: "h-10 border-white/15 bg-transparent px-4 text-white hover:bg-white/10" })}>
            {user ? "لوحة التحكم" : "تسجيل الدخول"}
          </Link>
        </div>
        <MobileMenu loggedIn={Boolean(user)} />
      </div>
    </header>
  );
}
