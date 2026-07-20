import { notFound } from "next/navigation";
import { updateEquipmentAction } from "@/features/equipment/actions";
import { EquipmentForm } from "@/features/equipment/components/equipment-form";
import { getEquipmentFormOptions, getEquipmentFormValues } from "@/features/equipment/data";

export default async function EditEquipmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [options, listing] = await Promise.all([getEquipmentFormOptions(), getEquipmentFormValues(id)]);
  if (!["draft", "rejected"].includes(listing.status)) notFound();
  return <div><h1 className="text-3xl font-black">تعديل الإعلان</h1><p className="mt-2 text-slate-500">راجع البيانات والصور قبل إعادة إرسال الإعلان للمراجعة.</p><div className="mt-7"><EquipmentForm action={updateEquipmentAction.bind(null, id)} options={options} values={listing.values} existingImages={listing.images} /></div></div>;
}
