import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ResponseStatusBadge } from "@/features/requests/components/status-badge";
import { getSubmittedResponses } from "@/features/requests/data";
import { withdrawRequestResponseAction } from "@/features/requests/actions";
import { availabilityStatusLabels, responseItemConditionLabels } from "@/features/requests/constants";
import { canResponderWithdraw } from "@/features/requests/permissions";
import { formatRequestDate } from "@/features/requests/utils";

export default async function SubmittedResponsesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const query = await searchParams;
  const responses = await getSubmittedResponses();
  return <div><h1 className="text-3xl font-black">العروض اللي أرسلتها</h1><p className="mt-2 text-slate-500">تابع حالة عروضك واسحب العرض قبل القبول عند الحاجة.</p>{query.created ? <Alert variant="success" className="mt-5">تم إرسال العرض بنجاح.</Alert> : null}{query.withdrawn ? <Alert variant="success" className="mt-5">تم سحب العرض.</Alert> : null}{query.error ? <Alert variant="error" className="mt-5">تعذر تنفيذ العملية.</Alert> : null}
    {responses.length ? <div className="mt-7 grid gap-5">{responses.map((response) => <Card key={response.id} className="p-5 md:p-6"><div className="flex flex-col justify-between gap-4 md:flex-row md:items-start"><div><ResponseStatusBadge status={response.status} /><h2 className="mt-3 text-xl font-black">{response.request?.title_ar ?? "طلب سوق"}</h2><p className="mt-2 text-sm text-slate-500">أُرسل في {formatRequestDate(response.created_at)}</p></div>{response.request?.slug ? <Link href={`/wanted-requests/${response.request.slug}`} className={buttonVariants({ variant: "outline" })}>عرض الطلب</Link> : null}</div><p className="mt-5 whitespace-pre-line leading-8 text-slate-700">{response.message}</p><dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3"><div><dt className="text-slate-500">التوفر</dt><dd className="mt-1 font-black">{availabilityStatusLabels[response.availability_status]}</dd></div><div><dt className="text-slate-500">الحالة</dt><dd className="mt-1 font-black">{responseItemConditionLabels[response.item_condition]}</dd></div><div><dt className="text-slate-500">مدة التسليم</dt><dd className="mt-1 font-black">{response.delivery_time}</dd></div></dl>{response.attachments.length ? <div className="mt-4 flex flex-wrap gap-2">{response.attachments.map((item) => item.signedUrl ? <a key={item.id} href={item.signedUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", className: "h-9" })}>{item.file_name}</a> : null)}</div> : null}{canResponderWithdraw(response.status) ? <form action={withdrawRequestResponseAction.bind(null, response.id)} className="mt-5"><Button type="submit" variant="ghost" className="text-red-700">سحب العرض</Button></form> : null}</Card>)}</div> : <Card className="mt-7 p-10 text-center"><h2 className="text-2xl font-black">لم ترسل عروضًا بعد</h2><p className="mt-2 text-slate-500">تصفح طلبات السوق وقدّم عرضًا منظمًا على الطلب المناسب.</p><Link href="/wanted-requests" className={buttonVariants({ className: "mt-5" })}>تصفح الطلبات</Link></Card>}
  </div>;
}
