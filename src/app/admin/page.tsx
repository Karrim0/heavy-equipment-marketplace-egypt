import Link from "next/link";
import {
  BadgeCheck,
  Boxes,
  ClipboardCheck,
  FileClock,
  Handshake,
  MessageSquareText,
  ScrollText,
  ShieldAlert,
  UsersRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    { label: "معدات بانتظار المراجعة", value: pendingEquipment, icon: FileClock, href: "/admin/equipment" },
    { label: "معدات منشورة", value: approvedEquipment, icon: Boxes, href: "/admin/equipment" },
    { label: "طلبات بانتظار المراجعة", value: pendingRequests, icon: ClipboardCheck, href: "/admin/requests" },
    { label: "طلبات منشورة", value: publishedRequests, icon: MessageSquareText, href: "/admin/requests" },
    { label: "عروض الموردين", value: responses, icon: Handshake, href: "/admin/requests" },
    { label: "المستخدمون", value: users, icon: UsersRound, href: "/admin/users" },
    { label: "طلبات تواصل مفتوحة", value: openLeads, icon: Handshake, href: "/admin/leads" },
    { label: "بلاغات مفتوحة", value: openReports, icon: ShieldAlert, href: "/admin/reports" },
    { label: "طلبات توثيق", value: pendingVerification, icon: BadgeCheck, href: "/admin/verification" },
  ];

  return (
    <div>
      <section className="relative overflow-hidden rounded-[28px] bg-[var(--brand-950)] px-6 py-8 text-white shadow-[var(--shadow-md)] sm:px-8">
        <div className="surface-grid absolute inset-0 opacity-70" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div><p className="text-sm font-black text-amber-400">مركز التحكم</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">لوحة إدارة المنصة</h1><p className="mt-3 max-w-2xl leading-8 text-slate-300">إحصائيات حقيقية ومداخل مباشرة لمراجعة المحتوى والعملاء المحتملين والثقة.</p></div>
          <Link href="/admin/audit" className={buttonVariants({ variant: "outline", className: "border-white/15 bg-white/5 text-white hover:bg-white/10" })}><ScrollText className="size-4" />سجل التدقيق</Link>
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, href }) => (
          <Link href={href} key={label} className="group">
            <Card className="h-full p-5 transition duration-300 group-hover:-translate-y-1 group-hover:border-amber-300 group-hover:shadow-[var(--shadow-md)]">
              <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-bold text-slate-500">{label}</p><p className="mt-2 text-3xl font-black text-[var(--brand-950)]">{new Intl.NumberFormat("ar-EG").format(Number(value ?? 0))}</p></div><span className="grid size-11 place-items-center rounded-2xl bg-amber-50 text-amber-800"><Icon className="size-5" /></span></div>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="mt-6 p-6 sm:p-7">
        <p className="text-sm font-black text-amber-700">أهم الإجراءات</p>
        <h2 className="mt-1 text-2xl font-black">المهام التي تحتاج مراجعة</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/admin/equipment" className={buttonVariants()}>مراجعة المعدات</Link>
          <Link href="/admin/requests" className={buttonVariants()}>مراجعة الطلبات</Link>
          <Link href="/admin/leads" className={buttonVariants({ variant: "outline" })}>طلبات التواصل</Link>
          <Link href="/admin/reports" className={buttonVariants({ variant: "outline" })}>البلاغات</Link>
          <Link href="/admin/verification" className={buttonVariants({ variant: "outline" })}>التوثيق</Link>
        </div>
      </Card>
    </div>
  );
}
