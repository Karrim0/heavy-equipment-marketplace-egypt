import Link from "next/link";
import { Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import { StatusBadge } from "@/features/equipment/components/status-badge";
import { getOwnerEquipmentListings } from "@/features/equipment/data";

export default async function MyEquipmentPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const params = await searchParams;
  const listings = await getOwnerEquipmentListings();
  return <div><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="text-3xl font-black">إعلانات المعدات</h1><p className="mt-2 text-slate-500">أضف معداتك وتابع المراجعة والمشاهدات من مكان واحد.</p></div><Link href="/dashboard/equipment/new" className={buttonVariants()}><Plus className="size-4" />إضافة معدة</Link></div>{params.deleted ? <Alert variant="success" className="mt-5">تم حذف الإعلان.</Alert> : null}{listings.length ? <div className="mt-7 grid gap-6 xl:grid-cols-2">{listings.map((listing) => <div key={listing.id} className="relative"><div className="absolute left-3 top-3 z-10"><StatusBadge status={listing.status} /></div><EquipmentCard listing={listing} href={`/dashboard/equipment/${listing.id}`} /><Card className="-mt-2 rounded-t-none border-t-0 px-5 py-4 text-sm text-slate-600"><div className="flex justify-between gap-4"><span>{new Intl.NumberFormat("ar-EG").format(listing.view_count)} مشاهدة</span><span>{new Intl.NumberFormat("ar-EG").format(listing.interest_count)} طلب اهتمام</span></div></Card></div>)}</div> : <Card className="mt-7 p-10 text-center"><h2 className="text-2xl font-black">لسه مفيش إعلانات</h2><p className="mt-2 text-slate-500">ابدأ بإضافة أول معدة واحفظها كمسودة أو أرسلها للمراجعة.</p><Link href="/dashboard/equipment/new" className={buttonVariants({ className: "mt-5" })}>إضافة أول معدة</Link></Card>}</div>;
}
