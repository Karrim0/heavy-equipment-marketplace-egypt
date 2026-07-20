import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Clock3, MapPin, ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { conditionLabels, fuelLabels, transactionLabels, usageStatuses } from "@/features/equipment/constants";
import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import { EquipmentGallery } from "@/features/equipment/components/equipment-gallery";
import { ShareButton } from "@/features/equipment/components/share-button";
import { getEquipmentBySlug, getRelatedEquipment } from "@/features/equipment/data";
import { formatArabicDate, formatPrice } from "@/features/equipment/utils";
import { createInterestRequestAction, createReportAction } from "@/features/trust/actions";
import { InterestRequestForm } from "@/features/trust/components/interest-request-form";
import { ReportForm } from "@/features/trust/components/report-form";
import { SaveButton } from "@/features/trust/components/save-button";
import { getViewerTrustState } from "@/features/trust/data";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getEquipmentBySlug(slug);
  return { title: listing.title_ar, description: listing.description_ar.slice(0, 155) };
}

export default async function EquipmentDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getEquipmentBySlug(slug);
  const [supabase, currentUser] = await Promise.all([createClient(), getCurrentUser()]);
  await supabase.rpc("increment_equipment_view", { target_listing_id: listing.id });
  const [related, trust] = await Promise.all([getRelatedEquipment(listing), getViewerTrustState("listing", listing.id)]);
  const isOwner = currentUser?.id === listing.seller_id;
  const usageLabel = usageStatuses.find((item) => item.value === listing.usage_status)?.label;
  const specs = [
    ["الماركة", listing.brand?.name_ar || listing.brand?.name], ["الموديل", listing.model], ["سنة الصنع", listing.manufacturing_year],
    ["الحالة", conditionLabels[listing.condition]], ["حالة الاستخدام", usageLabel], ["ساعات التشغيل", listing.operating_hours !== null ? `${new Intl.NumberFormat("ar-EG").format(listing.operating_hours)} ساعة` : null],
    ["نوع المحرك", listing.engine_type], ["قوة المحرك", listing.engine_power], ["الوقود", listing.fuel_type ? fuelLabels[listing.fuel_type] : null],
    ["السعة / قدرة الرفع", listing.capacity], ["بلد المنشأ", listing.country_of_origin], ["نوع العرض", transactionLabels[listing.transaction_type]],
  ].filter((item) => item[1] !== null && item[1] !== undefined && item[1] !== "");

  return <main className="container-shell py-8">
    <div className="mb-5 text-sm text-slate-500"><Link href="/marketplace">سوق المعدات</Link><span className="mx-2">/</span>{listing.category?.name_ar}</div>
    <div className="grid gap-7 lg:grid-cols-[1.45fr_.75fr]">
      <div className="grid gap-6">
        <EquipmentGallery images={listing.images} title={listing.title_ar} />
        <Card className="p-6 md:p-8"><h2 className="text-2xl font-black">وصف المعدة</h2><p className="mt-4 whitespace-pre-line leading-8 text-slate-700">{listing.description_ar}</p></Card>
        <Card className="p-6 md:p-8"><h2 className="text-2xl font-black">المواصفات الفنية</h2><dl className="mt-5 grid gap-px overflow-hidden rounded-xl bg-slate-200 sm:grid-cols-2">{specs.map(([label, value]) => <div key={String(label)} className="bg-white p-4"><dt className="text-sm text-slate-500">{label}</dt><dd className="mt-1 font-black">{String(value)}</dd></div>)}</dl></Card>
        {listing.included_attachments ? <Card className="p-6"><h2 className="text-xl font-black">الملحقات الموجودة</h2><p className="mt-3 whitespace-pre-line leading-8 text-slate-700">{listing.included_attachments}</p></Card> : null}
        {listing.maintenance_history ? <Card className="p-6"><h2 className="text-xl font-black">تاريخ الصيانة</h2><p className="mt-3 whitespace-pre-line leading-8 text-slate-700">{listing.maintenance_history}</p></Card> : null}
      </div>
      <aside className="grid h-fit gap-5 lg:sticky lg:top-24">
        <Card className="p-6">
          <div className="flex flex-wrap gap-2"><span className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-black text-white">{transactionLabels[listing.transaction_type]}</span>{listing.is_featured ? <span className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-black">إعلان مميز</span> : null}</div>
          <h1 className="mt-4 text-3xl font-black leading-tight">{listing.title_ar}</h1>
          <p className="mt-4 text-3xl font-black text-amber-700">{formatPrice(listing.price, listing.currency, listing.price_visibility)}</p>
          {listing.is_negotiable ? <p className="mt-2 font-bold text-emerald-700">السعر قابل للتفاوض</p> : null}
          <div className="mt-5 grid gap-3 border-y py-5 text-sm"><p className="flex items-center gap-2"><MapPin className="size-5 text-amber-700" />{listing.governorate?.name_ar}، {listing.city_or_area}</p>{listing.operating_hours !== null ? <p className="flex items-center gap-2"><Clock3 className="size-5 text-amber-700" />{new Intl.NumberFormat("ar-EG").format(listing.operating_hours)} ساعة تشغيل</p> : null}<p>نُشر في {formatArabicDate(listing.created_at)}</p><p>{new Intl.NumberFormat("ar-EG").format(Number(listing.view_count) + 1)} مشاهدة</p></div>
          <div className="mt-5 grid gap-3">{currentUser ? <SaveButton kind="listing" id={listing.id} returnPath={`/marketplace/${listing.slug}`} saved={trust.saved} /> : null}<ShareButton title={listing.title_ar} /></div>
        </Card>
        <Card className="p-6"><div className="flex items-start gap-3"><div className="grid size-11 place-items-center rounded-xl bg-slate-100"><ShieldCheck className="size-6 text-amber-700" /></div><div><p className="text-sm text-slate-500">مقدم الإعلان</p><h2 className="font-black">{listing.seller_display_name}</h2>{listing.seller_verification_status === "verified" ? <p className="mt-1 flex items-center gap-1 text-sm font-bold text-emerald-700"><BadgeCheck className="size-4" />حساب موثق</p> : <p className="mt-1 text-sm text-slate-500">حساب غير موثق</p>}</div></div><p className="mt-4 text-sm leading-7 text-slate-600">بيانات البائع مخفية حفاظًا على الخصوصية، وتُتاح فقط بعد اعتماد طلب التواصل.</p></Card>
        {isOwner ? <Alert variant="info">هذا إعلانك. طلبات المهتمين تظهر في لوحة التحكم.</Alert> : currentUser ? trust.hasOpenLead ? <Alert variant="success">عندك طلب تواصل مفتوح على هذه المعدة. تابع حالته من لوحة التحكم.</Alert> : <Card className="p-5"><InterestRequestForm compact action={createInterestRequestAction.bind(null, "listing", listing.id)} /></Card> : <Link href={`/auth/login?next=/marketplace/${listing.slug}`} className={buttonVariants({ className: "w-full" })}>سجّل لطلب التواصل</Link>}
        {!isOwner && currentUser ? <ReportForm disabled={trust.hasOpenReport} action={createReportAction.bind(null, "listing", listing.id)} /> : null}
        <Alert variant="warning"><strong>تنبيه أمان:</strong> عاين المعدة ومستنداتها قبل الاتفاق، ولا تحول أي مبالغ خارج مسار موثوق.</Alert>
      </aside>
    </div>
    {related.length ? <section className="mt-14"><h2 className="text-3xl font-black">معدات مشابهة</h2><div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{related.map((item) => <EquipmentCard key={item.id} listing={item} />)}</div></section> : null}
  </main>;
}
