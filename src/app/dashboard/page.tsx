import Link from "next/link";
import {
  BadgeCheck,
  Bell,
  Bookmark,
  Boxes,
  ClipboardList,
  Eye,
  Handshake,
  MessageSquareText,
  Plus,
  Send,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    { count: openLeads },
    { count: unreadNotifications },
    { count: savedListings },
    { count: savedRequests },
  ] = await Promise.all([
    supabase.from("profiles").select("full_name,profile_completed_at,verification_status").eq("id", user.id).maybeSingle(),
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("seller_id", user.id).eq("status", "approved"),
    supabase.from("equipment_listings").select("id", { count: "exact", head: true }).eq("seller_id", user.id).eq("status", "pending_review"),
    supabase.from("equipment_listings").select("view_count,interest_count").eq("seller_id", user.id),
    supabase.from("wanted_requests").select("id", { count: "exact", head: true }).eq("owner_id", user.id).in("status", ["published", "receiving_responses", "matched"]),
    supabase.from("wanted_requests").select("id", { count: "exact", head: true }).eq("owner_id", user.id).eq("status", "pending_review"),
    supabase.from("request_responses").select("id,wanted_requests!inner(owner_id)", { count: "exact", head: true }).eq("wanted_requests.owner_id", user.id),
    supabase.from("interest_requests").select("id", { count: "exact", head: true }).or(`requester_id.eq.${user.id},target_owner_id.eq.${user.id}`).not("status", "in", "(closed,cancelled,rejected)"),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).is("read_at", null),
    supabase.from("saved_listings").select("listing_id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("saved_requests").select("request_id", { count: "exact", head: true }).eq("user_id", user.id),
  ]);

  const totalRows = (equipmentTotals ?? []) as Array<{ view_count: number | string; interest_count: number | string }>;
  const totalViews = totalRows.reduce((sum, item) => sum + Number(item.view_count), 0);
  const totalInterests = totalRows.reduce((sum, item) => sum + Number(item.interest_count), 0);
  const verificationLabel = profile?.verification_status === "verified" ? "موثق" : profile?.verification_status === "pending" ? "تحت المراجعة" : "غير موثق";
  const cards = [
    { label: "معدات منشورة", value: activeEquipment ?? 0, helper: `${pendingEquipment ?? 0} تحت المراجعة`, icon: Boxes, href: "/dashboard/equipment" },
    { label: "طلبات نشطة", value: activeRequests ?? 0, helper: `${pendingRequests ?? 0} تحت المراجعة`, icon: ClipboardList, href: "/dashboard/requests" },
    { label: "عروض مستلمة", value: receivedResponses ?? 0, helper: "على طلباتك المنشورة", icon: Send, href: "/dashboard/requests" },
    { label: "طلبات تواصل", value: openLeads ?? 0, helper: `${totalInterests} اهتمام على معداتك`, icon: Handshake, href: "/dashboard/leads" },
    { label: "إشعارات جديدة", value: unreadNotifications ?? 0, helper: "تحتاج إلى مراجعتك", icon: Bell, href: "/dashboard/notifications" },
    { label: "العناصر المحفوظة", value: (savedListings ?? 0) + (savedRequests ?? 0), helper: "معدات وطلبات سوق", icon: Bookmark, href: "/dashboard/saved" },
    { label: "مشاهدات المعدات", value: totalViews, helper: "إجمالي مشاهدات إعلاناتك", icon: Eye, href: "/dashboard/equipment" },
  ];

  return (
    <div>
      <section className="relative overflow-hidden rounded-[28px] bg-[var(--brand-950)] px-6 py-8 text-white shadow-[var(--shadow-md)] sm:px-8">
        <div className="surface-grid absolute inset-0 opacity-70" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-black text-amber-400">لوحة المستخدم</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">أهلًا {profile?.full_name || "بك"}</h1>
            <p className="mt-3 max-w-2xl leading-8 text-slate-300">تابع المعدات والطلبات والعروض والتواصل من مكان واحد، واعرف الحالات التي تحتاج إلى إجراء منك.</p>
          </div>
          <div className="inline-flex w-fit items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <BadgeCheck className={profile?.verification_status === "verified" ? "size-6 text-emerald-400" : "size-6 text-amber-400"} />
            <div><p className="text-xs font-bold text-slate-400">حالة التوثيق</p><p className="font-black">{verificationLabel}</p></div>
          </div>
        </div>
      </section>

      {!profile?.profile_completed_at ? <Alert variant="warning" className="mt-6">أكمل ملفك قبل إضافة محتوى. <Link href="/onboarding" className={buttonVariants({ className: "ms-3 h-9" })}>إكمال الملف</Link></Alert> : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, helper, icon: Icon, href }) => (
          <Link href={href} key={label} className="group">
            <Card className="h-full p-5 transition duration-300 group-hover:-translate-y-1 group-hover:border-amber-300 group-hover:shadow-[var(--shadow-md)]">
              <div className="flex items-start justify-between gap-4">
                <div><p className="text-sm font-bold text-slate-500">{label}</p><p className="mt-2 text-3xl font-black text-[var(--brand-950)]">{new Intl.NumberFormat("ar-EG").format(Number(value))}</p></div>
                <span className="grid size-11 place-items-center rounded-2xl bg-amber-50 text-amber-800"><Icon className="size-5" /></span>
              </div>
              <small className="mt-4 block border-t border-slate-100 pt-3 text-slate-400">{helper}</small>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="mt-6 overflow-hidden p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div><p className="text-sm font-black text-amber-700">إجراءات سريعة</p><h2 className="mt-1 text-2xl font-black">ابدأ خطوة جديدة</h2><p className="mt-2 text-sm leading-7 text-slate-500">أضف معدة أو طلب توريد، أو راجع التواصل والعناصر المحفوظة.</p></div>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/equipment/new" className={buttonVariants()}><Plus className="size-4" />إضافة معدة</Link>
            <Link href="/dashboard/requests/new" className={buttonVariants()}><MessageSquareText className="size-4" />إضافة طلب</Link>
            <Link href="/dashboard/leads" className={buttonVariants({ variant: "outline" })}>طلبات التواصل</Link>
            <Link href="/dashboard/saved" className={buttonVariants({ variant: "outline" })}>المحفوظات</Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
