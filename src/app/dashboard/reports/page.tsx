import Link from "next/link";
import { Card } from "@/components/ui/card";
import { TrustStatusBadge } from "@/features/trust/components/status-badge";
import { getUserReports } from "@/features/trust/data";
import { reportReasonLabels } from "@/features/trust/constants";
import { buttonVariants } from "@/components/ui/button";

export default async function ReportsPage() {
  const reports = await getUserReports();
  return <div><h1 className="text-3xl font-black">بلاغاتي</h1><p className="mt-2 text-slate-500">تابع حالة البلاغات التي أرسلتها لفريق المراجعة.</p>{reports.length ? <div className="mt-7 grid gap-5">{reports.map((report) => {
    const target = report.listing ? { title: report.listing.title_ar, href: `/marketplace/${report.listing.slug}` } : report.wanted_request ? { title: report.wanted_request.title_ar, href: `/wanted-requests/${report.wanted_request.slug}` } : { title: report.response?.request?.title_ar ?? "عرض مورد", href: "/dashboard" };
    return <Card key={report.id} className="p-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><TrustStatusBadge kind="report" status={report.status} /><h2 className="mt-3 text-xl font-black">{target.title}</h2><p className="mt-1 text-sm font-bold text-red-700">{reportReasonLabels[report.reason] ?? report.reason}</p></div><Link href={target.href} className={buttonVariants({ variant: "outline" })}>فتح المحتوى</Link></div>{report.details ? <p className="mt-4 rounded-xl bg-slate-50 p-4 leading-7">{report.details}</p> : null}{report.admin_note ? <p className="mt-4 text-sm"><strong>رد الإدارة:</strong> {report.admin_note}</p> : null}</Card>;
  })}</div> : <Card className="mt-7 p-10 text-center text-slate-500">لم ترسل أي بلاغات.</Card>}</div>;
}
