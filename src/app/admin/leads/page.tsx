import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { moderateInterestAction } from "@/features/trust/actions";
import { TrustStatusBadge } from "@/features/trust/components/status-badge";
import { getAdminLeads } from "@/features/trust/data";
import { canAdminModerateLead } from "@/features/trust/permissions";

function targetInfo(lead: Awaited<ReturnType<typeof getAdminLeads>>[number]) {
  if (lead.listing) return { title: lead.listing.title_ar, href: `/marketplace/${lead.listing.slug}` };
  if (lead.wanted_request) return { title: lead.wanted_request.title_ar, href: `/wanted-requests/${lead.wanted_request.slug}` };
  if (lead.response) return { title: lead.response.request?.title_ar ?? "عرض مورد", href: `/dashboard/requests/${lead.response.request_id}` };
  return { title: "عنصر محذوف", href: "/admin" };
}

export default async function AdminLeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const query = await searchParams;
  const leads = await getAdminLeads();
  return <div><h1 className="text-3xl font-black">إدارة طلبات التواصل</h1><p className="mt-2 text-slate-500">مراجعة العملاء المحتملين، اعتماد تبادل البيانات، وإغلاق الطلبات.</p>{query.updated ? <Alert variant="success" className="mt-5">تم تحديث الطلب.</Alert> : null}{query.error ? <Alert variant="error" className="mt-5">تعذر تحديث الطلب.</Alert> : null}
    {leads.length ? <div className="mt-7 grid gap-5">{leads.map((lead) => { const target = targetInfo(lead); return <Card key={lead.id} className="p-5 md:p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><TrustStatusBadge status={lead.status} /><h2 className="mt-3 text-xl font-black">{target.title}</h2><p className="mt-2 text-sm text-slate-500">الطالب: {lead.requester?.full_name || lead.requester_id}</p><p className="mt-1 text-sm text-slate-500">صاحب المحتوى: {lead.target_owner?.full_name || lead.target_owner_id}</p></div><Link href={target.href} className={buttonVariants({ variant: "outline" })}>فتح العنصر</Link></div><p className="mt-5 rounded-xl bg-slate-50 p-4 leading-8">{lead.message}</p>{lead.admin_note ? <Alert variant="info" className="mt-4"><strong>ملاحظة حالية:</strong> {lead.admin_note}</Alert> : null}{canAdminModerateLead(lead.status) ? <form className="mt-5 grid gap-3"><Textarea name="adminNote" placeholder="ملاحظة داخلية أو سبب القرار" defaultValue={lead.admin_note ?? ""} /><div className="flex flex-wrap gap-2"><Button formAction={moderateInterestAction.bind(null, lead.id, "review")} type="submit" variant="outline">تحت المراجعة</Button><Button formAction={moderateInterestAction.bind(null, lead.id, "assign")} type="submit" variant="outline">تعيين لي</Button><Button formAction={moderateInterestAction.bind(null, lead.id, "approve")} type="submit">موافقة مبدئية</Button><Button formAction={moderateInterestAction.bind(null, lead.id, "release")} type="submit">إتاحة التواصل</Button><Button formAction={moderateInterestAction.bind(null, lead.id, "reject")} type="submit" variant="ghost" className="text-red-700">رفض</Button><Button formAction={moderateInterestAction.bind(null, lead.id, "close")} type="submit" variant="ghost">إغلاق</Button></div></form> : null}</Card>; })}</div> : <Card className="mt-7 p-10 text-center text-slate-500">لا توجد طلبات تواصل.</Card>}
  </div>;
}
