import { createWantedRequestAction } from "@/features/requests/actions";
import { WantedRequestForm } from "@/features/requests/components/request-form";
import { getWantedRequestFormOptions } from "@/features/requests/data";

export default async function NewWantedRequestPage() {
  const options = await getWantedRequestFormOptions();
  return <div><p className="font-black text-amber-700">طلب جديد</p><h1 className="mt-2 text-3xl font-black">اطلب قطعة أو معدة أو خدمة</h1><p className="mt-2 text-slate-500">احفظ الطلب كمسودة أو أرسله للمراجعة قبل ظهوره للعامة.</p><div className="mt-7"><WantedRequestForm action={createWantedRequestAction} options={options} /></div></div>;
}
