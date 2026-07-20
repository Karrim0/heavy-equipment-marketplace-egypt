import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Pagination } from "@/features/equipment/components/pagination";
import { WantedRequestCard } from "@/features/requests/components/request-card";
import { WantedRequestFilters } from "@/features/requests/components/request-filters";
import { getWantedRequestFormOptions, getWantedRequestsData, type WantedRequestsQuery } from "@/features/requests/data";

export const metadata: Metadata = {
  title: "طلبات قطع الغيار والخدمات والمعدات",
  description: "طلبات سوق منظمة لقطع الغيار والمعدات والصيانة والخدمات الصناعية داخل مصر.",
};

export default async function WantedRequestsPage({ searchParams }: { searchParams: Promise<WantedRequestsQuery> }) {
  const params = await searchParams;
  const [options, result] = await Promise.all([getWantedRequestFormOptions(), getWantedRequestsData(params)]);
  return <main className="container-shell py-10">
    <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div><p className="font-black text-amber-700">توريد منظم بدل البحث العشوائي</p><h1 className="mt-2 text-4xl font-black">طلبات السوق</h1><p className="mt-3 text-slate-600">{new Intl.NumberFormat("ar-EG").format(result.count)} طلب منشور — بيانات العملاء والتواصل مخفية.</p></div>
      <Link href="/dashboard/requests/new" className={buttonVariants()}><Plus className="size-4" />أضف طلبًا</Link>
    </div>
    <WantedRequestFilters options={options} params={params as Record<string, string | undefined>} />
    {result.requests.length ? <><div className="mt-7 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{result.requests.map((request) => <WantedRequestCard key={request.id} request={request} />)}</div><Pagination page={result.page} totalPages={result.pages} searchParams={params as Record<string, string | undefined>} basePath="/wanted-requests" /></> : <Card className="mt-8 grid min-h-72 place-items-center border-dashed p-10 text-center"><div><ClipboardList className="mx-auto size-12 text-slate-400" /><h2 className="mt-4 text-2xl font-black">مفيش طلبات مطابقة</h2><p className="mt-2 text-slate-500">جرّب كلمات مختلفة أو قلل الفلاتر.</p><Link href="/wanted-requests" className={buttonVariants({ variant: "outline", className: "mt-5" })}>عرض كل الطلبات</Link></div></Card>}
  </main>;
}
