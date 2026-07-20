import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WantedRequestCard } from "@/features/requests/components/request-card";
import { RequestStatusBadge } from "@/features/requests/components/status-badge";
import { getOwnerWantedRequests } from "@/features/requests/data";

export default async function OwnerRequestsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const query = await searchParams;
  const requests = await getOwnerWantedRequests();
  return <div>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="text-3xl font-black">طلباتي</h1><p className="mt-2 text-slate-500">تابع المراجعة والعروض وحالة كل طلب.</p></div><Link href="/dashboard/requests/new" className={buttonVariants()}><Plus className="size-4" />إضافة طلب</Link></div>
    {query.deleted ? <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">تم حذف الطلب.</div> : null}
    {requests.length ? <div className="mt-7 grid gap-6 xl:grid-cols-2">{requests.map((request) => <div key={request.id} className="relative"><div className="absolute left-3 top-3 z-10"><RequestStatusBadge status={request.status} /></div><WantedRequestCard request={request} href={`/dashboard/requests/${request.id}`} /><Card className="-mt-2 rounded-t-none border-t-0 px-5 py-4 text-sm text-slate-600"><div className="flex justify-between gap-4"><span>{new Intl.NumberFormat("ar-EG").format(request.view_count)} مشاهدة</span><span>{new Intl.NumberFormat("ar-EG").format(request.response_count)} عرض</span></div></Card></div>)}</div> : <Card className="mt-7 p-10 text-center"><h2 className="text-2xl font-black">لسه مفيش طلبات</h2><p className="mt-2 text-slate-500">أضف أول طلب واحفظه كمسودة أو أرسله للمراجعة.</p><Link href="/dashboard/requests/new" className={buttonVariants({ className: "mt-5" })}>إضافة أول طلب</Link></Card>}
  </div>;
}
