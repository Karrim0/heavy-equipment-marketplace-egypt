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
    { count: openLeads },
    { count: openReports },
    { count: pendingVerification },
  ] = await Promise.all([
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("wanted_requests").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("wanted_requests").select("id", { count: "exact", head: true }).in("status", ["published", "receiving_responses"]),
    supabase.from("request_responses").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("interest_requests").select("id", { count: "exact", head: true }).in("status", ["submitted", "under_review", "assigned", "approved"]),
    supabase.from("reports").select("id", { count: "exact", head: true }).in("status", ["open", "under_review"]),
    supabase.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const cards = [
    ["معدات بانتظار المراجعة", pendingEquipment], ["معدات منشورة", approvedEquipment], ["طلبات بانتظار المراجعة", pendingRequests],
    ["طلبات منشورة", publishedRequests], ["عروض الموردين", responses], ["المستخدمون", users],
    ["طلبات تواصل مفتوحة", openLeads], ["بلاغات مفتوحة", openReports], ["طلبات توثيق", pendingVerification],
  ];
  return <div><h1 className="text-3xl font-black">لوحة الإدارة</h1><p className="mt-2 text-slate-500">إحصائيات حقيقية ومراجعة المحتوى والعملاء المحتملين والثقة.</p><div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{cards.map(([label, value]) => <Card key={String(label)} className="p-6"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-black">{new Intl.NumberFormat("ar-EG").format(Number(value ?? 0))}</p></Card>)}</div><div className="mt-6 flex flex-wrap gap-3"><Link href="/admin/equipment" className={buttonVariants()}>مراجعة المعدات</Link><Link href="/admin/requests" className={buttonVariants()}>مراجعة الطلبات</Link><Link href="/admin/leads" className={buttonVariants({ variant: "outline" })}>طلبات التواصل</Link><Link href="/admin/reports" className={buttonVariants({ variant: "outline" })}>البلاغات</Link><Link href="/admin/verification" className={buttonVariants({ variant: "outline" })}>التوثيق</Link><Link href="/admin/audit" className={buttonVariants({ variant: "outline" })}>سجل التدقيق</Link></div></div>;
}
