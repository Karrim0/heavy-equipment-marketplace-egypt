import { notFound } from "next/navigation";
import { updateWantedRequestAction } from "@/features/requests/actions";
import { WantedRequestForm } from "@/features/requests/components/request-form";
import { getWantedRequestFormOptions, getWantedRequestFormValues } from "@/features/requests/data";
import { canOwnerEditWantedRequest } from "@/features/requests/permissions";

export default async function EditWantedRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [options, data] = await Promise.all([getWantedRequestFormOptions(), getWantedRequestFormValues(id)]);
  if (!canOwnerEditWantedRequest(data.status)) notFound();
  return <div><p className="font-black text-amber-700">تعديل الطلب</p><h1 className="mt-2 text-3xl font-black">راجع البيانات قبل إعادة الإرسال</h1><div className="mt-7"><WantedRequestForm action={updateWantedRequestAction.bind(null, id)} options={options} values={data.values} existingMedia={data.media} /></div></div>;
}
