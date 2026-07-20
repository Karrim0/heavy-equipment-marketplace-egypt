"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { FileText, ImagePlus, LockKeyhole } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState, type ActionState } from "@/lib/actions/state";
import { requestTypes, requiredConditions, urgencyLevels } from "../constants";
import type { RequestMedia, WantedRequestFormOptions, WantedRequestFormValues } from "../types";

const emptyValues: WantedRequestFormValues = {
  titleAr: "", requestType: "spare_part", categoryId: "", brandId: "", equipmentModel: "",
  manufacturingYear: "", serialNumber: "", partName: "", partNumber: "", alternativePartNumber: "",
  requiredCondition: "any", quantity: "1", descriptionAr: "", urgency: "normal",
  requiredDeliveryDate: "", budgetMin: "", budgetMax: "", currency: "EGP", governorateId: "",
  deliveryLocation: "", installationRequired: false, deliveryRequired: true,
};

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="grid gap-2 font-bold"><span>{label}</span>{children}{hint ? <small className="font-normal leading-6 text-slate-500">{hint}</small> : null}</label>;
}

function SubmitButtons() {
  const { pending } = useFormStatus();
  return <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-6">
    <Button name="intent" value="draft" type="submit" variant="outline" disabled={pending}>{pending ? "جاري الحفظ..." : "حفظ كمسودة"}</Button>
    <Button name="intent" value="submit" type="submit" disabled={pending}>{pending ? "جاري الإرسال..." : "حفظ وإرسال للمراجعة"}</Button>
  </div>;
}

export function WantedRequestForm({
  action,
  options,
  values = emptyValues,
  existingMedia = [],
  editable = true,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  options: WantedRequestFormOptions;
  values?: WantedRequestFormValues;
  existingMedia?: RequestMedia[];
  editable?: boolean;
}) {
  const [state, formAction] = useActionState(action, initialActionState);
  const roots = options.categories.filter((category) => !category.parent_id);
  return <form action={formAction} className="grid gap-6">
    <fieldset disabled={!editable} className="grid gap-6 disabled:opacity-70">
      <Card className="p-5 md:p-7">
        <p className="text-sm font-black text-amber-700">1. نوع الطلب والمعدة</p>
        <h2 className="mt-1 text-2xl font-black">حدد المطلوب بدقة</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="عنوان الطلب"><Input name="titleAr" defaultValue={values.titleAr} required minLength={8} maxLength={160} placeholder="مثال: مطلوب طلمبة هيدروليك لحفار كاتربيلر 320D" /></Field>
          <Field label="نوع الطلب"><Select name="requestType" defaultValue={values.requestType}>{requestTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</Select></Field>
          <Field label="التصنيف"><Select name="categoryId" defaultValue={values.categoryId} required><option value="">اختر التصنيف</option>{roots.map((item) => <option key={item.id} value={item.id}>{item.name_ar}</option>)}</Select></Field>
          <Field label="الماركة"><Select name="brandId" defaultValue={values.brandId}><option value="">غير محددة</option>{options.brands.map((item) => <option key={item.id} value={item.id}>{item.name_ar || item.name}</option>)}</Select></Field>
          <Field label="موديل المعدة"><Input name="equipmentModel" defaultValue={values.equipmentModel} maxLength={120} /></Field>
          <Field label="سنة الصنع"><Input name="manufacturingYear" type="number" min={1900} max={new Date().getFullYear() + 1} defaultValue={values.manufacturingYear} /></Field>
          <Field label="الرقم المسلسل للمعدة" hint="بيانات خاصة لا تظهر للعامة"><Input name="serialNumber" defaultValue={values.serialNumber} maxLength={180} /></Field>
        </div>
      </Card>

      <Card className="p-5 md:p-7">
        <p className="text-sm font-black text-amber-700">2. بيانات القطعة أو الخدمة</p>
        <h2 className="mt-1 text-2xl font-black">ساعد المورد على مطابقة المطلوب</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="اسم القطعة"><Input name="partName" defaultValue={values.partName} maxLength={160} placeholder="مطلوب للطلبات الخاصة بقطع الغيار" /></Field>
          <Field label="رقم القطعة"><Input name="partNumber" defaultValue={values.partNumber} maxLength={160} dir="ltr" /></Field>
          <Field label="رقم بديل اختياري"><Input name="alternativePartNumber" defaultValue={values.alternativePartNumber} maxLength={160} dir="ltr" /></Field>
          <Field label="الحالة المطلوبة"><Select name="requiredCondition" defaultValue={values.requiredCondition}>{requiredConditions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</Select></Field>
          <Field label="الكمية"><Input name="quantity" type="number" min={1} max={100000} defaultValue={values.quantity} required /></Field>
        </div>
        <div className="mt-5"><Field label="وصف المشكلة أو المتطلبات" hint="لا تكتب رقم هاتف أو بريد إلكتروني أو واتساب؛ التواصل يتم داخل المنصة"><Textarea className="min-h-48" name="descriptionAr" defaultValue={values.descriptionAr} required minLength={30} maxLength={5000} placeholder="اكتب المقاسات، الحالة الحالية، العلامات المكتوبة على القطعة وأي تفاصيل فنية مهمة..." /></Field></div>
      </Card>

      <Card className="p-5 md:p-7">
        <p className="text-sm font-black text-amber-700">3. التسليم والاستعجال</p>
        <h2 className="mt-1 text-2xl font-black">حدد الأولوية ومكان الاستلام</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="درجة الاستعجال"><Select name="urgency" defaultValue={values.urgency}>{urgencyLevels.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</Select></Field>
          <Field label="تاريخ التسليم المطلوب"><Input name="requiredDeliveryDate" type="date" defaultValue={values.requiredDeliveryDate} /></Field>
          <Field label="الحد الأدنى للميزانية"><Input name="budgetMin" type="number" min={0} step="0.01" defaultValue={values.budgetMin} /></Field>
          <Field label="الحد الأقصى للميزانية"><Input name="budgetMax" type="number" min={0} step="0.01" defaultValue={values.budgetMax} /></Field>
          <Field label="العملة"><Select name="currency" defaultValue={values.currency}><option value="EGP">جنيه مصري</option><option value="USD">دولار أمريكي</option><option value="EUR">يورو</option></Select></Field>
          <Field label="المحافظة"><Select name="governorateId" defaultValue={values.governorateId} required><option value="">اختر المحافظة</option>{options.governorates.map((item) => <option key={item.id} value={item.id}>{item.name_ar}</option>)}</Select></Field>
          <Field label="منطقة التسليم"><Input name="deliveryLocation" defaultValue={values.deliveryLocation} required maxLength={180} placeholder="مدينة أو منطقة صناعية، بدون بيانات تواصل" /></Field>
        </div>
        <div className="mt-5 flex flex-wrap gap-6">
          <label className="flex items-center gap-3 font-bold"><input name="installationRequired" type="checkbox" defaultChecked={values.installationRequired} />مطلوب تركيب</label>
          <label className="flex items-center gap-3 font-bold"><input name="deliveryRequired" type="checkbox" defaultChecked={values.deliveryRequired} />مطلوب توصيل</label>
        </div>
      </Card>

      <Card className="p-5 md:p-7">
        <p className="text-sm font-black text-amber-700">4. الصور والمستندات</p>
        <h2 className="mt-1 text-2xl font-black">ارفع ما يساعد على المطابقة</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="صور عامة للطلب" hint="حتى 6 صور، وتظهر في صفحة الطلب العامة"><div className="rounded-xl border border-dashed border-slate-300 p-4"><ImagePlus className="mb-3 size-6 text-amber-700" /><Input name="requestImages" type="file" accept="image/jpeg,image/png,image/webp" multiple /></div></Field>
          <Field label="صورة القطعة القديمة" hint="صورة واحدة اختيارية وتظهر للعامة"><div className="rounded-xl border border-dashed border-slate-300 p-4"><ImagePlus className="mb-3 size-6 text-amber-700" /><Input name="oldPartImage" type="file" accept="image/jpeg,image/png,image/webp" /></div></Field>
          <Field label="صورة لوحة البيانات" hint="تحفظ بشكل خاص لصاحب الطلب والإدارة"><div className="rounded-xl border border-dashed border-slate-300 p-4"><LockKeyhole className="mb-3 size-6 text-slate-700" /><Input name="nameplateImage" type="file" accept="image/jpeg,image/png,image/webp" /></div></Field>
          <Field label="مستند أو PDF" hint="PDF أو DOCX بحد أقصى 12MB ويحفظ بشكل خاص"><div className="rounded-xl border border-dashed border-slate-300 p-4"><FileText className="mb-3 size-6 text-slate-700" /><Input name="requestDocument" type="file" accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" /></div></Field>
        </div>

        {existingMedia.length ? <div className="mt-7"><h3 className="font-black">الملفات الحالية</h3><div className="mt-3 grid gap-3 md:grid-cols-2">{existingMedia.map((item) => <label key={item.id} className="flex items-center justify-between gap-3 rounded-xl border p-4"><span className="min-w-0"><strong className="block truncate">{item.file_name}</strong><small className="text-slate-500">{item.visibility === "private" ? "خاص" : "عام"} • {item.media_kind}</small></span><span className="flex items-center gap-2 font-bold text-red-700"><input type="checkbox" name="deleteMediaId" value={item.id} />حذف</span></label>)}</div></div> : null}
      </Card>
    </fieldset>
    {state.message ? <Alert variant={state.status === "success" ? "success" : "error"}>{state.message}</Alert> : null}
    {editable ? <SubmitButtons /> : <Alert variant="warning">هذا الطلب لا يمكن تعديله في حالته الحالية.</Alert>}
  </form>;
}
