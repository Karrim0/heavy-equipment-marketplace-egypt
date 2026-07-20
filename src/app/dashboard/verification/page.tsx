import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cancelVerificationAction, submitVerificationAction } from "@/features/trust/actions";
import { VerificationForm } from "@/features/trust/components/verification-form";
import { TrustStatusBadge } from "@/features/trust/components/status-badge";
import { getVerificationOverview } from "@/features/trust/data";
import { verificationTypeLabels } from "@/features/trust/constants";

export default async function VerificationPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const query = await searchParams;
  const { profile, company, requests } = await getVerificationOverview();
  const hasPending = requests.some((item) => item.status === "pending");
  const verified = profile?.verification_status === "verified" || company?.verification_status === "verified";
  return <div><h1 className="text-3xl font-black">التوثيق</h1><p className="mt-2 text-slate-500">ارفع مستندات النشاط بشكل خاص لتحصل على شارة توثيق بعد المراجعة.</p>
    {query.submitted ? <Alert variant="success" className="mt-5">تم إرسال طلب التوثيق بنجاح.</Alert> : null}{query.cancelled ? <Alert variant="success" className="mt-5">تم إلغاء الطلب.</Alert> : null}{query.error ? <Alert variant="error" className="mt-5">تعذر تنفيذ العملية.</Alert> : null}
    <div className="mt-7 grid gap-6 lg:grid-cols-[.8fr_1.2fr]"><Card className="p-6"><p className="text-sm text-slate-500">حالة الحساب</p><div className="mt-3"><TrustStatusBadge kind="verification" status={profile?.verification_status ?? "unverified"} /></div>{company ? <div className="mt-5 border-t pt-5"><p className="font-black">{company.name}</p><div className="mt-2"><TrustStatusBadge kind="verification" status={company.verification_status} /></div></div> : null}<p className="mt-5 text-sm leading-7 text-slate-600">التوثيق لا يضمن إتمام الصفقة، لكنه يعني أن فريق المنصة راجع المستندات المقدمة.</p></Card>
      <Card className="p-6"><h2 className="text-xl font-black">طلب توثيق جديد</h2>{verified ? <Alert variant="success" className="mt-4">الحساب موثق بالفعل.</Alert> : hasPending ? <Alert variant="info" className="mt-4">يوجد طلب تحت المراجعة. انتظر قرار الإدارة أو ألغِه من السجل بالأسفل.</Alert> : <div className="mt-5"><VerificationForm action={submitVerificationAction} hasCompany={Boolean(company)} /></div>}</Card></div>
    <section className="mt-8"><h2 className="text-2xl font-black">سجل الطلبات</h2>{requests.length ? <div className="mt-5 grid gap-4">{requests.map((item) => <Card key={item.id} className="p-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><TrustStatusBadge kind="verification" status={item.status} /><h3 className="mt-3 font-black">{verificationTypeLabels[item.request_type] ?? item.request_type}</h3><p className="mt-1 text-sm text-slate-500">{item.document_paths.length} مستند</p></div>{item.status === "pending" ? <form action={cancelVerificationAction.bind(null, item.id)}><Button type="submit" variant="ghost" className="text-red-700">إلغاء الطلب</Button></form> : null}</div>{item.user_note ? <p className="mt-4 text-sm">{item.user_note}</p> : null}{item.rejection_reason ? <Alert variant="error" className="mt-4">{item.rejection_reason}</Alert> : null}</Card>)}</div> : <Card className="mt-4 p-8 text-center text-slate-500">لا توجد طلبات سابقة.</Card>}</section>
  </div>;
}
