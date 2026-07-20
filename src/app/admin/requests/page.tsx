import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { WantedRequestCard } from "@/features/requests/components/request-card";
import { RequestStatusBadge } from "@/features/requests/components/status-badge";
import { getAdminWantedRequestQueue } from "@/features/requests/data";

const filters = [
  ["pending_review", "تحت المراجعة"],
  ["published", "المنشورة"],
  ["receiving_responses", "تستقبل عروضًا"],
  ["matched", "تم اختيار عرض"],
  ["fulfilled", "تم التنفيذ"],
  ["rejected", "المرفوضة"],
  ["cancelled", "الملغية"],
] as const;

export default async function AdminRequestsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "pending_review" } = await searchParams;
  const requests = await getAdminWantedRequestQueue(status);
  return <div><h1 className="text-3xl font-black">مراجعة طلبات السوق</h1><p className="mt-2 text-slate-500">راجع المحتوى والملفات الحساسة قبل النشر، وسجّل سبب الرفض بوضوح.</p><div className="mt-5 flex flex-wrap gap-2">{filters.map(([value, label]) => <Link key={value} href={`/admin/requests?status=${value}`} className={buttonVariants({ variant: status === value ? "primary" : "outline", className: "h-9" })}>{label}</Link>)}</div>{requests.length ? <div className="mt-7 grid gap-6 xl:grid-cols-2">{requests.map((request) => <div key={request.id} className="relative"><div className="absolute left-3 top-3 z-10"><RequestStatusBadge status={request.status} /></div><WantedRequestCard request={request} href={`/admin/requests/${request.id}`} /><Card className="-mt-2 rounded-t-none border-t-0 px-5 py-4 text-sm"><strong>صاحب الطلب:</strong> {request.owner_display_name}</Card></div>)}</div> : <Card className="mt-7 p-10 text-center"><h2 className="text-2xl font-black">القائمة فاضية</h2><p className="mt-2 text-slate-500">مفيش طلبات بالحالة المختارة حاليًا.</p></Card>}</div>;
}
