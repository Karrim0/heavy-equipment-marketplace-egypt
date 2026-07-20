import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { moderateReportAction } from "@/features/trust/actions";
import { reportReasonLabels } from "@/features/trust/constants";
import { TrustStatusBadge } from "@/features/trust/components/status-badge";
import { getAdminReports } from "@/features/trust/data";

export default async function AdminReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const query = await searchParams;
  const reports = await getAdminReports();
  return <div><h1 className="text-3xl font-black">البلاغات والشكاوى</h1><p className="mt-2 text-slate-500">مراجعة المحتوى المبلغ عنه وتسجيل القرار الإداري.</p>{query.updated ? <Alert variant="success" className="mt-5">تم تحديث البلاغ.</Alert> : null}{query.error ? <Alert variant="error" className="mt-5">تعذر تحديث البلاغ.</Alert> : null}
    {reports.length ? <div className="mt-7 grid gap-5">{reports.map((report) => { const target = report.listing ? { title: report.listing.title_ar, href: `/marketplace/${report.listing.slug}` } : report.wanted_request ? { title: report.wanted_request.title_ar, href: `/wanted-requests/${report.wanted_request.slug}` } : { title: report.response?.request?.title_ar ?? "عرض مورد", href: "/admin/requests" }; return <Card key={report.id} className="p-5 md:p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><TrustStatusBadge kind="report" status={report.status} /><h2 className="mt-3 text-xl font-black">{target.title}</h2><p className="mt-2 font-bold text-red-700">{reportReasonLabels[report.reason] ?? report.reason}</p><p className="mt-1 text-sm text-slate-500">المبلّغ: {report.reporter?.full_name || report.reporter_id}</p></div><Link href={target.href} className={buttonVariants({ variant: "outline" })}>فتح المحتوى</Link></div>{report.details ? <p className="mt-5 rounded-xl bg-slate-50 p-4 leading-8">{report.details}</p> : null}<form className="mt-5 grid gap-3"><Textarea name="adminNote" placeholder="نتيجة المراجعة أو الملاحظة الداخلية" defaultValue={report.admin_note ?? ""} /><div className="flex flex-wrap gap-2"><Button formAction={moderateReportAction.bind(null, report.id, "review")} type="submit" variant="outline">تحت المراجعة</Button><Button formAction={moderateReportAction.bind(null, report.id, "resolve")} type="submit">تم الحل</Button><Button formAction={moderateReportAction.bind(null, report.id, "dismiss")} type="submit" variant="ghost">رفض البلاغ</Button></div></form></Card>; })}</div> : <Card className="mt-7 p-10 text-center text-slate-500">لا توجد بلاغات.</Card>}
  </div>;
}
