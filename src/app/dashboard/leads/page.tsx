import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cancelInterestRequestAction } from "@/features/trust/actions";
import { TrustStatusBadge } from "@/features/trust/components/status-badge";
import { getUserLeads } from "@/features/trust/data";
import { canCancelLead } from "@/features/trust/permissions";

function targetInfo(lead: Awaited<ReturnType<typeof getUserLeads>>[number]) {
  if (lead.listing) return { title: lead.listing.title_ar, href: `/marketplace/${lead.listing.slug}` };
  if (lead.wanted_request) return { title: lead.wanted_request.title_ar, href: `/wanted-requests/${lead.wanted_request.slug}` };
  if (lead.response) return { title: lead.response.request?.title_ar ?? "عرض مورد", href: `/dashboard/requests/${lead.response.request_id}` };
  return { title: "عنصر غير متاح", href: "/dashboard" };
}

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const query = await searchParams;
  const leads = await getUserLeads();
  return <div>
    <h1 className="text-3xl font-black">طلبات التواصل</h1>
    <p className="mt-2 text-slate-500">كل طلبات التواصل الصادرة والواردة وحالة اعتماد تبادل البيانات.</p>
    {query.cancelled ? <Alert variant="success" className="mt-5">تم إلغاء طلب التواصل.</Alert> : null}
    {query.error ? <Alert variant="error" className="mt-5">تعذر تنفيذ العملية.</Alert> : null}
    {leads.length ? <div className="mt-7 grid gap-5">{leads.map((lead) => {
      const target = targetInfo(lead);
      const outgoing = lead.requester_id !== lead.target_owner_id && lead.requester?.full_name !== undefined;
      return <Card key={lead.id} className="p-5 md:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><TrustStatusBadge status={lead.status} /><h2 className="mt-3 text-xl font-black">{target.title}</h2><p className="mt-1 text-sm text-slate-500">{outgoing ? `من ${lead.requester?.full_name || "مستخدم"} إلى ${lead.target_owner?.full_name || "صاحب المحتوى"}` : "طلب تواصل"}</p></div><Link href={target.href} className={buttonVariants({ variant: "outline" })}>فتح العنصر</Link></div>
        <p className="mt-5 whitespace-pre-line rounded-xl bg-slate-50 p-4 leading-8 text-slate-700">{lead.message}</p>
        {lead.admin_note ? <Alert variant="info" className="mt-4"><strong>ملاحظة الإدارة:</strong> {lead.admin_note}</Alert> : null}
        {lead.contact ? <Alert variant="success" className="mt-4"><strong>بيانات الطرف الآخر:</strong><span className="mt-2 block">{lead.contact.full_name}</span>{lead.contact.phone ? <a className="mt-1 block font-bold" dir="ltr" href={`tel:${lead.contact.phone}`}>{lead.contact.phone}</a> : null}{lead.contact.whatsapp_number ? <span className="mt-1 block" dir="ltr">WhatsApp: {lead.contact.whatsapp_number}</span> : null}{lead.contact.email ? <a className="mt-1 block" dir="ltr" href={`mailto:${lead.contact.email}`}>{lead.contact.email}</a> : null}</Alert> : null}
        {canCancelLead(lead.status) ? <form action={cancelInterestRequestAction.bind(null, lead.id)} className="mt-4"><Button type="submit" variant="ghost" className="text-red-700">إلغاء الطلب</Button></form> : null}
      </Card>;
    })}</div> : <Card className="mt-7 p-10 text-center"><h2 className="text-2xl font-black">لا توجد طلبات تواصل</h2><p className="mt-2 text-slate-500">ابدأ من إعلان معدة أو طلب سوق منشور.</p><Link href="/marketplace" className={buttonVariants({ className: "mt-5" })}>تصفح المعدات</Link></Card>}
  </div>;
}
