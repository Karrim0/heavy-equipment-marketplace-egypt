import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const user = await requireUser();
  const supabase = await createClient();
  const [
    { data: profile },
    { count: activeEquipment },
    { count: pendingEquipment },
    { data: equipmentTotals },
    { count: activeRequests },
    { count: pendingRequests },
    { count: receivedResponses },
  ] = await Promise.all([
    supabase.from("profiles").select("full_name,profile_completed_at,verification_status").eq("id", user.id).maybeSingle(),
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("seller_id", user.id).eq("status", "approved"),
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("seller_id", user.id).eq("status", "pending_review"),
    supabase.from("equipment_listings").select("view_count,interest_count").eq("seller_id", user.id),
    supabase.from("wanted_requests").select("id", { count: "exact", head: true }).eq("owner_id", user.id).in("status", ["published", "receiving_responses", "matched"]),
    supabase.from("wanted_requests").select("id", { count: "exact", head: true }).eq("owner_id", user.id).eq("status", "pending_review"),
    supabase.from("request_responses").select("id,wanted_requests!inner(owner_id)", { count: "exact", head: true }).eq("wanted_requests.owner_id", user.id),
  ]);
  const totalRows = (equipmentTotals ?? []) as Array<{ view_count: number | string; interest_count: number | string }>;
  const totalViews = totalRows.reduce((sum, item) => sum + Number(item.view_count), 0);
  return <div><h1 className="text-3xl font-black">أهلًا {profile?.full_name || "بك"}</h1><p className="mt-2 text-slate-500">تابع المعدات والطلبات والعروض من مكان واحد.</p>{!profile?.profile_completed_at ? <Alert variant="warning" className="mt-6">أكمل ملفك قبل إضافة محتوى. <Link href="/onboarding" className={buttonVariants({ className: "ms-3 h-9" })}>إكمال الملف</Link></Alert> : null}<div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4"><Card className="p-6"><p className="text-sm text-slate-500">معدات منشورة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(activeEquipment ?? 0)}</p><small className="mt-2 block text-slate-400">{pendingEquipment ?? 0} تحت المراجعة</small></Card><Card className="p-6"><p className="text-sm text-slate-500">طلبات نشطة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(activeRequests ?? 0)}</p><small className="mt-2 block text-slate-400">{pendingRequests ?? 0} تحت المراجعة</small></Card><Card className="p-6"><p className="text-sm text-slate-500">عروض مستلمة</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(receivedResponses ?? 0)}</p></Card><Card className="p-6"><p className="text-sm text-slate-500">مشاهدات المعدات</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(totalViews)}</p></Card></div><div className="mt-6 flex flex-wrap gap-3"><Link href="/dashboard/equipment/new" className={buttonVariants()}>إضافة معدة</Link><Link href="/dashboard/requests/new" className={buttonVariants()}>إضافة طلب</Link><Link href="/dashboard/requests" className={buttonVariants({ variant: "outline" })}>إدارة الطلبات</Link><Link href="/dashboard/responses" className={buttonVariants({ variant: "outline" })}>العروض المرسلة</Link></div></div>;
}
