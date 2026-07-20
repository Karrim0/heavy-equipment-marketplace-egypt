import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import { StatusBadge } from "@/features/equipment/components/status-badge";
import { getAdminEquipmentQueue } from "@/features/equipment/data";

const filters = [
  ["pending_review", "تحت المراجعة"], ["approved", "المنشورة"], ["rejected", "المرفوضة"], ["draft", "المسودات"], ["paused", "المتوقفة"],
] as const;

export default async function AdminEquipmentPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "pending_review" } = await searchParams;
  const listings = await getAdminEquipmentQueue(status);
  return <div><h1 className="text-3xl font-black">مراجعة إعلانات المعدات</h1><p className="mt-2 text-slate-500">راجع البيانات والصور قبل النشر، وسجّل سبب الرفض للمستخدم.</p><div className="mt-5 flex flex-wrap gap-2">{filters.map(([value, label]) => <Link key={value} href={`/admin/equipment?status=${value}`} className={buttonVariants({ variant: status === value ? "primary" : "outline", className: "h-9" })}>{label}</Link>)}</div>{listings.length ? <div className="mt-7 grid gap-6 xl:grid-cols-2">{listings.map((listing) => <div key={listing.id} className="relative"><div className="absolute left-3 top-3 z-10"><StatusBadge status={listing.status} /></div><EquipmentCard listing={listing} href={`/admin/equipment/${listing.id}`} /><Card className="-mt-2 rounded-t-none border-t-0 px-5 py-4 text-sm"><strong>صاحب الإعلان:</strong> {listing.seller_display_name}</Card></div>)}</div> : <Card className="mt-7 p-10 text-center"><h2 className="text-2xl font-black">القائمة فاضية</h2><p className="mt-2 text-slate-500">مفيش إعلانات بالحالة المختارة حاليًا.</p></Card>}</div>;
}
