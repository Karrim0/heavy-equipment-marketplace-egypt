import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { moderateVerificationAction } from "@/features/trust/actions";
import { verificationTypeLabels } from "@/features/trust/constants";
import { TrustStatusBadge } from "@/features/trust/components/status-badge";
import { getAdminVerificationRequests } from "@/features/trust/data";

export default async function AdminVerificationPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const query = await searchParams;
  const requests = await getAdminVerificationRequests();
  return <div><h1 className="text-3xl font-black">طلبات التوثيق</h1><p className="mt-2 text-slate-500">المستندات خاصة ومتاح الوصول إليها للإدارة فقط.</p>{query.updated ? <Alert variant="success" className="mt-5">تم تحديث طلب التوثيق.</Alert> : null}{query.error ? <Alert variant="error" className="mt-5">تعذر تنفيذ القرار. عند الرفض اكتب سببًا واضحًا.</Alert> : null}
    {requests.length ? <div className="mt-7 grid gap-5">{requests.map((item) => <Card key={item.id} className="p-5 md:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><TrustStatusBadge kind="verification" status={item.status} /><h2 className="mt-3 text-xl font-black">{item.applicant_display_name || item.requester?.full_name || "مستخدم"}</h2><p className="mt-1 text-sm text-slate-500">{verificationTypeLabels[item.request_type] ?? item.request_type}{item.company?.name ? ` • ${item.company.name}` : ""}</p></div><span className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-black">{item.document_paths.length} مستند</span></div>{item.user_note ? <p className="mt-4 rounded-xl bg-slate-50 p-4 leading-7">{item.user_note}</p> : null}<div className="mt-4 flex flex-wrap gap-2">{item.documentUrls?.map((document, index) => document.signedUrl ? <a key={document.path} href={document.signedUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold">فتح المستند {index + 1}</a> : null)}</div>{item.status === "pending" ? <form className="mt-5 grid gap-3"><Textarea name="adminNote" placeholder="ملاحظة أو سبب الرفض" /><div className="flex flex-wrap gap-2"><Button formAction={moderateVerificationAction.bind(null, item.id, "approve")} type="submit">اعتماد التوثيق</Button><Button formAction={moderateVerificationAction.bind(null, item.id, "reject")} type="submit" variant="ghost" className="text-red-700">رفض الطلب</Button></div></form> : item.admin_note ? <Alert variant="info" className="mt-4">{item.admin_note}</Alert> : null}</Card>)}</div> : <Card className="mt-7 p-10 text-center text-slate-500">لا توجد طلبات توثيق.</Card>}
  </div>;
}
