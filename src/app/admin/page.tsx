import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const [
    { count: pendingEquipment },
    { count: approvedEquipment },
    { count: pendingRequests },
    { count: publishedRequests },
    { count: responses },
    { count: users },
  ] = await Promise.all([
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("wanted_requests").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("wanted_requests").select("id", { count: "exact", head: true }).in("status", ["published", "receiving_responses"]),
    supabase.from("request_responses").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
  ]);
  return <div><h1 className="text-3xl font-black">لوحة الإدارة</h1><p className="mt-2 text-slate-500">إحصائيات حقيقية ومراجعة محتوى سوق المعدات وطلبات التوريد.</p><div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3"><Card className="p-6"><p className="text-sm text-slate-500">معدات بانتظار المراجعة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(pendingEquipment ?? 0)}</p></Card><Card className="p-6"><p className="text-sm text-slate-500">معدات منشورة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(approvedEquipment ?? 0)}</p></Card><Card className="p-6"><p className="text-sm text-slate-500">طلبات بانتظار المراجعة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(pendingRequests ?? 0)}</p></Card><Card className="p-6"><p className="text-sm text-slate-500">طلبات منشورة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(publishedRequests ?? 0)}</p></Card><Card className="p-6"><p className="text-sm text-slate-500">عروض الموردين</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(responses ?? 0)}</p></Card><Card className="p-6"><p className="text-sm text-slate-500">المستخدمون</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(users ?? 0)}</p></Card></div><div className="mt-6 flex flex-wrap gap-3"><Link href="/admin/equipment" className={buttonVariants()}>مراجعة المعدات</Link><Link href="/admin/requests" className={buttonVariants()}>مراجعة الطلبات</Link></div></div>;
}
