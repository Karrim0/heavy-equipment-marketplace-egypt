import { Card } from "@/components/ui/card";
import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import { WantedRequestCard } from "@/features/requests/components/request-card";
import { getSavedItems } from "@/features/trust/data";

export default async function SavedPage() {
  const { listings, requests } = await getSavedItems();
  return <div><h1 className="text-3xl font-black">العناصر المحفوظة</h1><p className="mt-2 text-slate-500">معدات وطلبات رجعت لها بسهولة من مكان واحد.</p>
    <section className="mt-8"><h2 className="text-2xl font-black">المعدات</h2>{listings.length ? <div className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{listings.map((item) => <EquipmentCard key={item.id} listing={item} />)}</div> : <Card className="mt-4 p-8 text-center text-slate-500">لا توجد معدات محفوظة.</Card>}</section>
    <section className="mt-10"><h2 className="text-2xl font-black">طلبات السوق</h2>{requests.length ? <div className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{requests.map((item) => <WantedRequestCard key={item.id} request={item} />)}</div> : <Card className="mt-4 p-8 text-center text-slate-500">لا توجد طلبات محفوظة.</Card>}</section>
  </div>;
}
