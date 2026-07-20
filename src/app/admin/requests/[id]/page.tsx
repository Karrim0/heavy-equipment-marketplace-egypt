import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { WantedRequestModerationForm } from "@/features/requests/components/moderation-form";
import { RequestStatusBadge, ResponseStatusBadge } from "@/features/requests/components/status-badge";
import { moderateWantedRequestAction } from "@/features/requests/actions";
import {
  availabilityStatusLabels,
  requestTypeLabels,
  requiredConditionLabels,
  responseItemConditionLabels,
  urgencyLabels,
} from "@/features/requests/constants";
import { getAdminWantedRequest } from "@/features/requests/data";
import { formatRequestBudget, formatRequestDate } from "@/features/requests/utils";

export default async function AdminWantedRequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const request = await getAdminWantedRequest(id);
  return <div>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><RequestStatusBadge status={request.status} /><h1 className="mt-3 text-3xl font-black">{request.title_ar}</h1><p className="mt-2 text-slate-500">صاحب الطلب: {request.owner_display_name}</p></div>{["published", "receiving_responses", "matched", "fulfilled"].includes(request.status) ? <Link href={`/wanted-requests/${request.slug}`} className={buttonVariants({ variant: "outline" })}>الصفحة العامة</Link> : null}</div>
    <div className="mt-7 grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
      <div className="grid gap-6">
        <Card className="p-6"><h2 className="text-xl font-black">الوصف</h2><p className="mt-3 whitespace-pre-line leading-8 text-slate-700">{request.description_ar}</p></Card>
        <Card className="p-6"><h2 className="text-xl font-black">الملفات المرفقة</h2>{request.media.length ? <div className="mt-4 grid gap-3 md:grid-cols-2">{request.media.map((item) => {
          const href = item.publicUrl || item.signedUrl;
          return <div key={item.id} className="rounded-xl border p-4"><strong className="block truncate">{item.file_name}</strong><p className="mt-1 text-sm text-slate-500">{item.visibility === "private" ? "خاص" : "عام"} • {item.media_kind}</p>{href ? <a href={href} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", className: "mt-3 h-9" })}>فتح الملف</a> : null}</div>;
        })}</div> : <p className="mt-3 text-slate-500">لا توجد ملفات.</p>}</Card>
        {request.responses.length ? <Card className="p-6"><h2 className="text-xl font-black">عروض الموردين</h2><div className="mt-4 grid gap-4">{request.responses.map((response) => <div key={response.id} className="rounded-xl border p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><ResponseStatusBadge status={response.status} /><h3 className="mt-2 font-black">{response.responder_display_name}</h3></div>{response.proposed_price !== null ? <strong className="text-amber-700">{new Intl.NumberFormat("ar-EG", { style: "currency", currency: response.currency, maximumFractionDigits: 0 }).format(response.proposed_price)}</strong> : null}</div><p className="mt-3 whitespace-pre-line leading-7 text-slate-700">{response.message}</p><p className="mt-3 text-sm text-slate-500">{availabilityStatusLabels[response.availability_status]} • {responseItemConditionLabels[response.item_condition]} • {response.delivery_time}</p></div>)}</div></Card> : null}
      </div>
      <div className="grid h-fit gap-5">
        <Card className="p-6"><p className="text-sm text-slate-500">الميزانية</p><p className="mt-2 text-2xl font-black">{formatRequestBudget(request.budget_min, request.budget_max, request.currency)}</p><dl className="mt-5 grid gap-3 text-sm"><div className="flex justify-between gap-3"><dt>نوع الطلب</dt><dd className="font-black">{requestTypeLabels[request.request_type]}</dd></div><div className="flex justify-between gap-3"><dt>الاستعجال</dt><dd className="font-black">{urgencyLabels[request.urgency]}</dd></div><div className="flex justify-between gap-3"><dt>الحالة المطلوبة</dt><dd className="font-black">{requiredConditionLabels[request.required_condition]}</dd></div><div className="flex justify-between gap-3"><dt>الرقم المسلسل</dt><dd className="max-w-44 truncate font-black">{request.serialNumber || "غير مضاف"}</dd></div><div className="flex justify-between gap-3"><dt>تاريخ الإنشاء</dt><dd className="font-black">{formatRequestDate(request.created_at)}</dd></div></dl></Card>
        <WantedRequestModerationForm action={moderateWantedRequestAction.bind(null, id)} />
      </div>
    </div>
    {request.reviews.length ? <Card className="mt-6 p-6"><h2 className="text-xl font-black">سجل المراجعة</h2><div className="mt-4 grid gap-3">{request.reviews.map((review: { decision: string; reason: string | null; created_at: string }, index: number) => <div key={`${review.created_at}-${index}`} className="rounded-xl bg-slate-50 p-4"><strong>{review.decision}</strong><p className="mt-1 text-sm text-slate-600">{review.reason || "بدون ملاحظة"}</p><small className="mt-2 block text-slate-400">{formatRequestDate(review.created_at)}</small></div>)}</div></Card> : null}
  </div>;
}
