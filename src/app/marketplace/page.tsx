import type { Metadata } from "next";
import Link from "next/link";
import { Grid2X2, List, PackageSearch, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import { MarketplaceFilters } from "@/features/equipment/components/marketplace-filters";
import { Pagination } from "@/features/equipment/components/pagination";
import { getEquipmentFormOptions, getMarketplaceData, type MarketplaceQuery } from "@/features/equipment/data";


function marketplaceViewHref(params: MarketplaceQuery, view: "grid" | "list") {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value && key !== "page" && key !== "view") query.set(key, value);
  });
  query.set("view", view);
  return `/marketplace?${query.toString()}`;
}

export const metadata: Metadata = {
  title: "سوق المعدات الثقيلة في مصر",
  description: "معدات ثقيلة ومولدات ومحركات وملحقات معروضة للبيع أو الإيجار داخل مصر.",
};

export default async function MarketplacePage({ searchParams }: { searchParams: Promise<MarketplaceQuery> }) {
  const params = await searchParams;
  const [options, result] = await Promise.all([getEquipmentFormOptions(), getMarketplaceData(params)]);
  return (
    <main className="container-shell py-10">
      <PageHero
        eyebrow="سوق متخصص للمعدات الثقيلة"
        title="سوق المعدات"
        description={`${new Intl.NumberFormat("ar-EG").format(result.count)} إعلان مطابق — تصفح معدات موثقة التفاصيل مع حماية بيانات التواصل حتى طلب التواصل.`}
        image="/images/banners/marketplace.svg"
        imageAlt="بطاقات معدات داخل سوق منظم"
        action={<Link href="/dashboard/equipment/new" className={buttonVariants()}><Plus className="size-4" />أضف معدة</Link>}
      />
      <div className="mt-7"><MarketplaceFilters options={options} values={params} /></div>
      <div className="mt-5 flex items-center justify-between gap-3"><p className="text-sm font-bold text-slate-500">طريقة العرض</p><div className="flex rounded-xl border bg-white p-1"><Link href={marketplaceViewHref(params, "grid")} className={buttonVariants({ variant: params.view !== "list" ? "primary" : "ghost", className: "h-9 px-3" })}><Grid2X2 className="size-4" />شبكة</Link><Link href={marketplaceViewHref(params, "list")} className={buttonVariants({ variant: params.view === "list" ? "primary" : "ghost", className: "h-9 px-3" })}><List className="size-4" />قائمة</Link></div></div>
      {result.listings.length ? (
        <><div className={params.view === "list" ? "mt-6 grid gap-5" : "mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"}>{result.listings.map((listing) => <EquipmentCard key={listing.id} listing={listing} variant={params.view === "list" ? "list" : "grid"} />)}</div><Pagination page={result.page} totalPages={result.totalPages} searchParams={params as Record<string, string | undefined>} /></>
      ) : (
        <div className="mt-8 grid min-h-72 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><div><PackageSearch className="mx-auto size-12 text-slate-400" /><h2 className="mt-4 text-2xl font-black">مفيش نتائج مطابقة</h2><p className="mt-2 text-slate-500">جرّب تقلل الفلاتر أو استخدم كلمات بحث مختلفة.</p><Link href="/marketplace" className={buttonVariants({ variant: "outline", className: "mt-5" })}>عرض كل المعدات</Link></div></div>
      )}
    </main>
  );
}
