import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth/permissions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <div className="container-shell grid gap-6 py-8 lg:grid-cols-[250px_1fr]"><aside className="h-fit rounded-2xl border border-slate-200 bg-slate-950 p-4 text-white lg:sticky lg:top-24"><div className="flex items-center gap-2 px-3 py-2 font-black"><ShieldCheck className="size-5 text-amber-400" />إدارة المنصة</div><nav className="mt-4 grid gap-1"><Link className="rounded-xl px-3 py-3 font-bold hover:bg-white/10" href="/admin">نظرة عامة</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-white/10" href="/admin/equipment">مراجعة المعدات</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-white/10" href="/admin/requests">مراجعة طلبات السوق</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-white/10" href="/admin/taxonomy">التصنيفات والماركات</Link><Link className="rounded-xl px-3 py-3 font-bold hover:bg-white/10" href="/dashboard">لوحة المستخدم</Link></nav></aside><section>{children}</section></div>;
}
