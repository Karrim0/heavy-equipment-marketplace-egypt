import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const [{ count: pending }, { count: approved }, { count: rejected }] = await Promise.all([
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("status", "rejected"),
  ]);
  return <div><h1 className="text-3xl font-black">لوحة الإدارة</h1><p className="mt-2 text-slate-500">إحصائيات حقيقية ومراجعة محتوى سوق المعدات.</p><div className="mt-7 grid gap-5 md:grid-cols-3"><Card className="p-6"><p className="text-sm text-slate-500">بانتظار المراجعة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(pending ?? 0)}</p></Card><Card className="p-6"><p className="text-sm text-slate-500">إعلانات منشورة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(approved ?? 0)}</p></Card><Card className="p-6"><p className="text-sm text-slate-500">إعلانات مرفوضة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(rejected ?? 0)}</p></Card></div><Link href="/admin/equipment" className={buttonVariants({ className: "mt-6" })}>فتح قائمة المراجعة</Link></div>;
}
