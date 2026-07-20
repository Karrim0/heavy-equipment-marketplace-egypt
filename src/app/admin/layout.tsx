import {
  BadgeCheck,
  Boxes,
  Building2,
  FileClock,
  Gauge,
  Handshake,
  Layers3,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { NavLink } from "@/components/ui/nav-link";
import { requireAdmin } from "@/lib/auth/permissions";

const adminLinks = [
  { href: "/admin", label: "نظرة عامة", icon: Gauge, exact: true },
  { href: "/admin/equipment", label: "مراجعة المعدات", icon: Boxes },
  { href: "/admin/requests", label: "طلبات السوق", icon: FileClock },
  { href: "/admin/taxonomy", label: "التصنيفات والماركات", icon: Layers3 },
  { href: "/admin/users", label: "المستخدمون", icon: UsersRound },
  { href: "/admin/leads", label: "طلبات التواصل", icon: Handshake },
  { href: "/admin/reports", label: "البلاغات", icon: ShieldAlert },
  { href: "/admin/verification", label: "طلبات التوثيق", icon: BadgeCheck },
  { href: "/admin/audit", label: "سجل التدقيق", icon: ScrollText },
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="container-shell grid gap-6 py-7 lg:grid-cols-[288px_minmax(0,1fr)] lg:py-9">
      <aside className="h-fit overflow-hidden rounded-[24px] bg-[var(--brand-950)] text-white shadow-[var(--shadow-md)] lg:sticky lg:top-24">
        <div className="surface-grid border-b border-white/10 p-5">
          <BrandLogo inverted />
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-3">
            <span className="grid size-10 place-items-center rounded-xl bg-amber-400 text-slate-950"><ShieldCheck className="size-5" /></span>
            <div><p className="text-xs font-bold text-slate-300">وضع الإدارة</p><p className="font-black">إدارة المنصة</p></div>
          </div>
        </div>
        <nav className="grid max-h-[68vh] gap-1 overflow-y-auto p-3" aria-label="قائمة لوحة الإدارة">
          {adminLinks.map((item) => <NavLink key={item.href} {...item} dark />)}
          <div className="my-2 border-t border-white/10" />
          <NavLink href="/dashboard" label="لوحة المستخدم" icon={Building2} dark />
        </nav>
        <div className="border-t border-white/10 p-4 text-xs leading-6 text-slate-400">
          كل إجراءات الإدارة الحساسة يجب أن تظهر في سجل التدقيق.
        </div>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
