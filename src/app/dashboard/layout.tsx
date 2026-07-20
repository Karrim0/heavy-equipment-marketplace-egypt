import Link from "next/link";
import { logoutAction } from "@/features/auth/actions";
import { requireUser } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/permissions";
import { Button } from "@/components/ui/button";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [user, isAdmin] = await Promise.all([requireUser(), hasRole("admin")]);
  return <div className="container-shell grid gap-6 py-8 lg:grid-cols-[250px_1fr]"><aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-24"><p className="truncate font-black" dir="ltr">{user.email}</p><nav className="mt-4 grid gap-1"><Link className="rounded-xl px-3 py-3 font-bold hover:bg-slate-100" href="/dashboard">نظرة عامة</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-slate-100" href="/dashboard/equipment">إعلانات المعدات</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-slate-100" href="/dashboard/equipment/new">إضافة معدة</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-slate-100" href="/dashboard/requests">طلباتي</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-slate-100" href="/dashboard/requests/new">إضافة طلب</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-slate-100" href="/dashboard/responses">العروض المرسلة</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-slate-100" href="/dashboard/profile">الملف الشخصي</Link>{isAdmin ? <Link className="rounded-xl bg-slate-950 px-3 py-3 font-bold text-white hover:bg-slate-800" href="/admin">لوحة الإدارة</Link> : null}</nav><form action={logoutAction} className="mt-4 border-t pt-4"><Button type="submit" variant="ghost" className="w-full">تسجيل الخروج</Button></form></aside><section>{children}</section></div>;
}
