"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState, type ActionState } from "@/lib/actions/state";
import { availabilityStatuses, responseItemConditions } from "../constants";

function SubmitButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>{pending ? "جاري إرسال العرض..." : "إرسال العرض"}</Button>;
}

export function RequestResponseForm({ action }: { action: (state: ActionState, formData: FormData) => Promise<ActionState> }) {
  const [state, formAction] = useActionState(action, initialActionState);
  return <Card className="p-5 md:p-7">
    <h2 className="text-2xl font-black">قدّم عرضك على الطلب</h2>
    <p className="mt-2 text-sm leading-7 text-slate-500">اكتب تفاصيل التوفر والسعر والتسليم بدون أرقام هاتف أو واتساب. بيانات التواصل لن تُشارك تلقائيًا.</p>
    <form action={formAction} className="mt-6 grid gap-5">
      <label className="grid gap-2 font-bold">تفاصيل العرض<Textarea name="message" required minLength={20} maxLength={3000} placeholder="وضح المطابقة الفنية، بلد المنشأ، وما يشمله السعر..." /></label>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="grid gap-2 font-bold">حالة التوفر<Select name="availabilityStatus" defaultValue="available_now">{availabilityStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</Select></label>
        <label className="grid gap-2 font-bold">حالة القطعة أو نوع الخدمة<Select name="itemCondition" defaultValue="original">{responseItemConditions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</Select></label>
        <label className="grid gap-2 font-bold">السعر المقترح<Input name="proposedPrice" type="number" min={0} step="0.01" /></label>
        <label className="grid gap-2 font-bold">العملة<Select name="currency" defaultValue="EGP"><option value="EGP">جنيه مصري</option><option value="USD">دولار أمريكي</option><option value="EUR">يورو</option></Select></label>
        <label className="grid gap-2 font-bold">مدة التسليم<Input name="deliveryTime" required maxLength={160} placeholder="مثال: خلال 3 أيام" /></label>
        <label className="grid gap-2 font-bold">الضمان<Input name="warrantyInformation" maxLength={600} placeholder="اختياري" /></label>
      </div>
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-3 font-bold"><input name="installationAvailable" type="checkbox" />التركيب متاح</label>
        <label className="flex items-center gap-3 font-bold"><input name="deliveryAvailable" type="checkbox" />التوصيل متاح</label>
      </div>
      <label className="grid gap-2 font-bold">صور أو عرض سعر مرفق<Input name="attachments" type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" /><small className="font-normal text-slate-500">حتى 4 ملفات، صور أو PDF/DOCX. تظهر فقط للأطراف المصرح لها.</small></label>
      {state.message ? <Alert variant="error">{state.message}</Alert> : null}
      <SubmitButton />
    </form>
  </Card>;
}
