import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  deleteWantedRequestAction,
  manageRequestResponseAction,
  setWantedRequestOwnerStatusAction,
} from "@/features/requests/actions";
import { RequestStatusBadge, ResponseStatusBadge } from "@/features/requests/components/status-badge";
import {
  availabilityStatusLabels,
  requestTypeLabels,
  requiredConditionLabels,
  responseItemConditionLabels,
  urgencyLabels,
} from "@/features/requests/constants";
import { getOwnerWantedRequest } from "@/features/requests/data";
import { canOwnerCancelWantedRequest, canOwnerEditWantedRequest, canOwnerManageResponse } from "@/features/requests/permissions";
import { formatRequestBudget, formatRequestDate } from "@/features/requests/utils";
import { createInterestRequestAction } from "@/features/trust/actions";
import { InterestRequestForm } from "@/features/trust/components/interest-request-form";

export default async function OwnerWantedRequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const request = await getOwnerWantedRequest(id);
  const editable = canOwnerEditWantedRequest(request.status);
  return <div>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
      <div><RequestStatusBadge status={request.status} /><h1 className="mt-3 text-3xl font-black">{request.title_ar}</h1><p className="mt-2 text-slate-500">آخر تحديث: {formatRequestDate(request.updated_at)}</p></div>
      {editable ? <Link href={`/dashboard/requests/${id}/edit`} className={buttonVariants()}>تعديل الطلب</Link> : null}
    </div>
    {query.created ? <Alert variant="success" className="mt-5">تم إنشاء الطلب بنجاح.</Alert> : null}
    {query.updated ? <Alert variant="success" className="mt-5">تم تحديث الطلب بنجاح.</Alert> : null}
    {query.status ? <Alert variant="success" className="mt-5">تم تحديث حالة الطلب.</Alert> : null}
    {query.response ? <Alert variant="success" className="mt-5">تم تحديث حالة العرض.</Alert> : null}
    {query.error ? <Alert variant="error" className="mt-5">تعذر تنفيذ العملية المطلوبة.</Alert> : null}
    {request.status === "rejected" && request.reviews[0]?.reason ? <Alert variant="error" className="mt-5"><strong>سبب الرفض:</strong> {request.reviews[0].reason}</Alert> : null}

    <div className="mt-7 grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
      <div className="grid gap-6">
        <Card className="p-6"><h2 className="text-xl font-black">تفاصيل الطلب</h2><p className="mt-3 whitespace-pre-line leading-8 text-slate-700">{request.description_ar}</p></Card>
        <Card className="p-6"><h2 className="text-xl font-black">الصور والملفات</h2>{request.media.length ? <div className="mt-4 grid gap-3 md:grid-cols-2">{request.media.map((item) => {
          const href = item.publicUrl || item.signedUrl;
          return <div key={item.id} className="rounded-xl border p-4"><strong className="block truncate">{item.file_name}</strong><p className="mt-1 text-sm text-slate-500">{item.visibility === "private" ? "خاص" : "عام"} • {item.media_kind}</p>{href ? <a className={buttonVariants({ variant: "outline", className: "mt-3 h-9" })} href={href} target="_blank" rel="noreferrer">فتح الملف</a> : null}</div>;
        })}</div> : <p className="mt-3 text-slate-500">لا توجد ملفات مرفقة.</p>}</Card>
      </div>

      <div className="grid h-fit gap-5">
        <Card className="p-6"><p className="text-sm text-slate-500">الميزانية</p><p className="mt-2 text-2xl font-black">{formatRequestBudget(request.budget_min, request.budget_max, request.currency)}</p><dl className="mt-5 grid gap-3 text-sm">
          <div className="flex justify-between gap-3"><dt>نوع الطلب</dt><dd className="font-black">{requestTypeLabels[request.request_type]}</dd></div>
          <div className="flex justify-between gap-3"><dt>الاستعجال</dt><dd className="font-black">{urgencyLabels[request.urgency]}</dd></div>
          <div className="flex justify-between gap-3"><dt>الحالة المطلوبة</dt><dd className="font-black">{requiredConditionLabels[request.required_condition]}</dd></div>
          <div className="flex justify-between gap-3"><dt>الردود</dt><dd className="font-black">{new Intl.NumberFormat("ar-EG").format(request.response_count)}</dd></div>
          <div className="flex justify-between gap-3"><dt>المشاهدات</dt><dd className="font-black">{new Intl.NumberFormat("ar-EG").format(request.view_count)}</dd></div>
          <div className="flex justify-between gap-3"><dt>الرقم المسلسل</dt><dd className="max-w-48 truncate font-black">{request.serialNumber || "غير مضاف"}</dd></div>
        </dl></Card>
        <Card className="p-6"><h2 className="font-black">إجراءات الطلب</h2><div className="mt-4 grid gap-3">
          {["published", "receiving_responses"].includes(request.status) ? <Link href={`/wanted-requests/${request.slug}`} className={buttonVariants({ variant: "outline", className: "w-full" })}>عرض الصفحة العامة</Link> : null}
          {canOwnerCancelWantedRequest(request.status) ? <form action={setWantedRequestOwnerStatusAction.bind(null, id, "cancelled")}><Button type="submit" variant="outline" className="w-full">إلغاء الطلب</Button></form> : null}
          {["published", "receiving_responses", "matched"].includes(request.status) ? <form action={setWantedRequestOwnerStatusAction.bind(null, id, "fulfilled")}><Button type="submit" className="w-full">تحديد كتم التنفيذ</Button></form> : null}
          {editable ? <form action={deleteWantedRequestAction.bind(null, id)}><Button type="submit" variant="ghost" className="w-full text-red-700">حذف الطلب</Button></form> : null}
        </div></Card>
      </div>
    </div>

    <section className="mt-8"><div className="flex items-end justify-between gap-4"><div><h2 className="text-2xl font-black">العروض المستلمة</h2><p className="mt-2 text-slate-500">مراجعة داخلية بدون كشف بيانات التواصل تلقائيًا.</p></div><span className="rounded-xl bg-white px-4 py-2 font-black">{request.responses.length} عرض</span></div>
      {request.responses.length ? <div className="mt-5 grid gap-5">{request.responses.map((response) => <Card key={response.id} className="p-5 md:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><ResponseStatusBadge status={response.status} /><h3 className="mt-3 text-xl font-black">{response.responder_display_name}</h3><p className="mt-1 text-sm text-slate-500">{formatRequestDate(response.created_at)}{response.responder_verification_status === "verified" ? " • مورد موثق" : ""}</p></div>{response.proposed_price !== null ? <p className="text-xl font-black text-amber-700">{new Intl.NumberFormat("ar-EG", { style: "currency", currency: response.currency, maximumFractionDigits: 0 }).format(response.proposed_price)}</p> : null}</div>
        <p className="mt-5 whitespace-pre-line leading-8 text-slate-700">{response.message}</p>
        <dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3"><div><dt className="text-slate-500">التوفر</dt><dd className="mt-1 font-black">{availabilityStatusLabels[response.availability_status]}</dd></div><div><dt className="text-slate-500">الحالة</dt><dd className="mt-1 font-black">{responseItemConditionLabels[response.item_condition]}</dd></div><div><dt className="text-slate-500">التسليم</dt><dd className="mt-1 font-black">{response.delivery_time}</dd></div></dl>
        {response.warranty_information ? <p className="mt-4 text-sm"><strong>الضمان:</strong> {response.warranty_information}</p> : null}
        {response.attachments.length ? <div className="mt-4 flex flex-wrap gap-2">{response.attachments.map((item) => item.signedUrl ? <a key={item.id} href={item.signedUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", className: "h-9" })}>{item.file_name}</a> : null)}</div> : null}
        {canOwnerManageResponse(response.status) ? <div className="mt-5 flex flex-wrap gap-2">
          {response.status !== "viewed" ? <form action={manageRequestResponseAction.bind(null, response.id, "viewed")}><Button type="submit" variant="ghost">تحديد كمشاهد</Button></form> : null}
          {response.status !== "shortlisted" ? <form action={manageRequestResponseAction.bind(null, response.id, "shortlisted")}><Button type="submit" variant="outline">إضافة للقائمة المختصرة</Button></form> : null}
          <form action={manageRequestResponseAction.bind(null, response.id, "accepted")}><Button type="submit">قبول مبدئي</Button></form>
          <form action={manageRequestResponseAction.bind(null, response.id, "rejected")}><Button type="submit" variant="ghost" className="text-red-700">رفض العرض</Button></form>
        </div> : null}{response.status === "accepted" ? <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4"><h4 className="font-black">طلب تبادل بيانات التواصل</h4><p className="mt-1 text-sm text-slate-600">بعد اعتماد الإدارة ستظهر بيانات التواصل للطرفين.</p><div className="mt-3"><InterestRequestForm compact action={createInterestRequestAction.bind(null, "request_response", response.id)} /></div></div> : null}
      </Card>)}</div> : <Card className="mt-5 p-8 text-center"><h3 className="text-xl font-black">لم تصل عروض بعد</h3><p className="mt-2 text-slate-500">سيظهر هنا أي عرض يقدمه مورد أو بائع مسجل.</p></Card>}
    </section>
  </div>;
}
