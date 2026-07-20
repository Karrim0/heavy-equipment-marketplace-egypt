import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, CalendarDays, FileText, MapPin, MessageSquareText, ShieldCheck, Truck, Wrench } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WantedRequestCard } from "@/features/requests/components/request-card";
import { RequestResponseForm } from "@/features/requests/components/response-form";
import { requestTypeLabels, requiredConditionLabels, urgencyLabels } from "@/features/requests/constants";
import { createRequestResponseAction } from "@/features/requests/actions";
import { getRelatedWantedRequests, getWantedRequestBySlug } from "@/features/requests/data";
import { formatRequestBudget, formatRequestDate } from "@/features/requests/utils";
import { createReportAction } from "@/features/trust/actions";
import { ReportForm } from "@/features/trust/components/report-form";
import { SaveButton } from "@/features/trust/components/save-button";
import { getViewerTrustState } from "@/features/trust/data";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const request = await getWantedRequestBySlug(slug);
  return { title: request.title_ar, description: request.description_ar.slice(0, 155) };
}

export default async function WantedRequestDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const request = await getWantedRequestBySlug(slug);
  const [supabase, currentUser] = await Promise.all([createClient(), getCurrentUser()]);
  await supabase.rpc("increment_wanted_request_view", { target_request_id: request.id });
  const [related, existingResponse, trust] = await Promise.all([
    getRelatedWantedRequests(request),
    currentUser && currentUser.id !== request.owner_id
      ? supabase.from("request_responses").select("id,status").eq("request_id", request.id).eq("responder_id", currentUser.id).maybeSingle()
      : Promise.resolve({ data: null }),
    getViewerTrustState("wanted_request", request.id),
  ]);
  const publicImages = request.media.filter((item) => item.mime_type.startsWith("image/") && item.publicUrl);
  const specs = [
    ["نوع الطلب", requestTypeLabels[request.request_type]], ["التصنيف", request.category?.name_ar], ["الماركة", request.brand?.name_ar || request.brand?.name],
    ["موديل المعدة", request.equipment_model], ["سنة الصنع", request.manufacturing_year], ["اسم القطعة", request.part_name],
    ["رقم القطعة", request.part_number], ["رقم بديل", request.alternative_part_number], ["الحالة المطلوبة", requiredConditionLabels[request.required_condition]],
    ["الكمية", new Intl.NumberFormat("ar-EG").format(request.quantity)],
  ].filter((item) => item[1] !== null && item[1] !== undefined && item[1] !== "");
  const isOwner = currentUser?.id === request.owner_id;

  return <main className="container-shell py-8">
    <div className="mb-5 text-sm text-slate-500"><Link href="/wanted-requests">طلبات السوق</Link><span className="mx-2">/</span>{request.category?.name_ar}</div>
    <div className="grid gap-7 lg:grid-cols-[1.35fr_.75fr]">
      <div className="grid gap-6">
        {publicImages.length ? <Card className="overflow-hidden p-3"><div className="grid gap-3 sm:grid-cols-2">{publicImages.map((item, index) => <div key={item.id} className={index === 0 && publicImages.length > 2 ? "relative aspect-[16/9] overflow-hidden rounded-xl bg-slate-100 sm:col-span-2" : "relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100"}>{item.publicUrl ? <Image src={item.publicUrl} alt={`${request.title_ar} - صورة ${index + 1}`} fill sizes="(max-width: 768px) 100vw, 60vw" className="object-cover" /> : null}</div>)}</div></Card> : null}
        <Card className="p-6 md:p-8"><h2 className="text-2xl font-black">تفاصيل الطلب</h2><p className="mt-4 whitespace-pre-line leading-8 text-slate-700">{request.description_ar}</p></Card>
        <Card className="p-6 md:p-8"><h2 className="text-2xl font-black">بيانات المطابقة</h2><dl className="mt-5 grid gap-px overflow-hidden rounded-xl bg-slate-200 sm:grid-cols-2">{specs.map(([label, value]) => <div key={String(label)} className="bg-white p-4"><dt className="text-sm text-slate-500">{label}</dt><dd className="mt-1 font-black">{String(value)}</dd></div>)}</dl></Card>
        {isOwner ? <Alert variant="info">هذا طلبك. إدارة العروض وتغيير الحالة متاحة من لوحة التحكم.</Alert> : existingResponse.data ? <Alert variant="success">أرسلت عرضًا على هذا الطلب بالفعل. تابع حالته من صفحة العروض المرسلة.</Alert> : currentUser && ["published", "receiving_responses"].includes(request.status) ? <RequestResponseForm action={createRequestResponseAction.bind(null, request.id)} /> : !currentUser ? <Card className="p-6 text-center"><h2 className="text-xl font-black">سجّل الدخول لإرسال عرض</h2><p className="mt-2 text-slate-500">العروض تُحفظ داخل المنصة ولا تكشف بيانات التواصل تلقائيًا.</p><Link href={`/auth/login?next=/wanted-requests/${request.slug}`} className={buttonVariants({ className: "mt-5" })}>تسجيل الدخول</Link></Card> : null}
      </div>
      <aside className="grid h-fit gap-5 lg:sticky lg:top-24">
        <Card className="p-6"><div className="flex flex-wrap gap-2"><span className="rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-black text-white">{requestTypeLabels[request.request_type]}</span><span className={request.urgency === "machine_stopped" ? "rounded-lg bg-red-100 px-3 py-1.5 text-xs font-black text-red-800" : "rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-black text-amber-900"}>{urgencyLabels[request.urgency]}</span></div><h1 className="mt-4 text-3xl font-black leading-tight">{request.title_ar}</h1><p className="mt-4 text-xl font-black text-amber-700">{formatRequestBudget(request.budget_min, request.budget_max, request.currency)}</p><div className="mt-5 grid gap-3 border-y py-5 text-sm text-slate-700"><p className="flex items-center gap-2"><MapPin className="size-5 text-amber-700" />{request.governorate?.name_ar}، {request.delivery_location}</p><p className="flex items-center gap-2"><CalendarDays className="size-5 text-amber-700" />التسليم المطلوب: {formatRequestDate(request.required_delivery_date)}</p><p className="flex items-center gap-2"><MessageSquareText className="size-5 text-amber-700" />{new Intl.NumberFormat("ar-EG").format(request.response_count)} عرض مقدم</p><p className="flex items-center gap-2"><Wrench className="size-5 text-amber-700" />{request.installation_required ? "مطلوب تركيب" : "التركيب غير مطلوب"}</p><p className="flex items-center gap-2"><Truck className="size-5 text-amber-700" />{request.delivery_required ? "مطلوب توصيل" : "التوصيل غير مطلوب"}</p><p>{new Intl.NumberFormat("ar-EG").format(Number(request.view_count) + 1)} مشاهدة</p></div>{request.media.some((item) => item.media_kind === "document" && item.publicUrl) ? <p className="mt-4 flex items-center gap-2 text-sm"><FileText className="size-4" />يوجد مستند مرفق</p> : null}{currentUser ? <div className="mt-5"><SaveButton kind="request" id={request.id} returnPath={`/wanted-requests/${request.slug}`} saved={trust.saved} /></div> : null}</Card>
        <Card className="p-6"><div className="flex items-start gap-3"><div className="grid size-11 place-items-center rounded-xl bg-slate-100"><ShieldCheck className="size-6 text-amber-700" /></div><div><p className="text-sm text-slate-500">صاحب الطلب</p><h2 className="font-black">{request.owner_display_name}</h2>{request.owner_verification_status === "verified" ? <p className="mt-1 flex items-center gap-1 text-sm font-bold text-emerald-700"><BadgeCheck className="size-4" />حساب موثق</p> : <p className="mt-1 text-sm text-slate-500">حساب غير موثق</p>}</div></div><p className="mt-4 text-sm leading-7 text-slate-600">بيانات العميل مخفية. التواصل يتم بعد قبول عرض مناسب واعتماد طلب التواصل.</p></Card>
        {!isOwner && currentUser ? <ReportForm disabled={trust.hasOpenReport} action={createReportAction.bind(null, "wanted_request", request.id)} /> : null}
        <Alert variant="warning"><strong>تنبيه:</strong> تأكد من رقم القطعة والمقاسات والمطابقة الفنية قبل الاتفاق النهائي.</Alert>
      </aside>
    </div>
    {related.length ? <section className="mt-14"><h2 className="text-3xl font-black">طلبات مشابهة</h2><div className="mt-7 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{related.map((item) => <WantedRequestCard key={item.id} request={item} />)}</div></section> : null}
  </main>;
}
