import {
  BadgeCheck,
  Bell,
  Bookmark,
  Boxes,
  ClipboardList,
  FileCheck2,
  Gauge,
  Handshake,
  LogOut,
  PlusCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/ui/nav-link";
import { logoutAction } from "@/features/auth/actions";
import { requireUser } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/permissions";

const dashboardLinks = [
  { href: "/dashboard", label: "نظرة عامة", icon: Gauge, exact: true },
  { href: "/dashboard/equipment", label: "إعلانات المعدات", icon: Boxes },
  { href: "/dashboard/equipment/new", label: "إضافة معدة", icon: PlusCircle },
  { href: "/dashboard/requests", label: "طلباتي", icon: ClipboardList },
  { href: "/dashboard/requests/new", label: "إضافة طلب", icon: FileCheck2 },
  { href: "/dashboard/responses", label: "العروض المرسلة", icon: Send },
  { href: "/dashboard/leads", label: "طلبات التواصل", icon: Handshake },
  { href: "/dashboard/saved", label: "المحفوظات", icon: Bookmark },
  { href: "/dashboard/notifications", label: "الإشعارات", icon: Bell },
  { href: "/dashboard/reports", label: "بلاغاتي", icon: ShieldAlert },
  { href: "/dashboard/verification", label: "التوثيق", icon: BadgeCheck },
  { href: "/dashboard/profile", label: "الملف الشخصي", icon: UserRound },
] as const;

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [user, isAdmin] = await Promise.all([requireUser(), hasRole("admin")]);
  return (
    <div className="container-shell grid gap-6 py-7 lg:grid-cols-[280px_minmax(0,1fr)] lg:py-9">
      <aside className="h-fit overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[var(--shadow-sm)] lg:sticky lg:top-24">
        <div className="border-b border-slate-200 bg-[var(--brand-950)] p-5 text-white">
          <BrandLogo inverted />
          <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-xs font-bold text-slate-400">الحساب الحالي</p>
            <p className="mt-1 truncate text-sm font-black" dir="ltr">{user.email}</p>
          </div>
        </div>
        <nav className="grid max-h-[65vh] gap-1 overflow-y-auto p-3" aria-label="قائمة لوحة المستخدم">
          {dashboardLinks.map((item) => <NavLink key={item.href} {...item} />)}
          {isAdmin ? <NavLink href="/admin" label="لوحة الإدارة" icon={ShieldCheck} className="mt-2 bg-slate-950 text-white hover:bg-slate-800 hover:text-white" /> : null}
        </nav>
        <form action={logoutAction} className="border-t border-slate-200 p-3">
          <Button type="submit" variant="ghost" className="w-full justify-start text-red-700 hover:bg-red-50 hover:text-red-800"><LogOut className="size-[18px]" />تسجيل الخروج</Button>
        </form>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
