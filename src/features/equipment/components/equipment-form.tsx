"use client";

import { useActionState, useMemo, useState, type ChangeEvent } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState, type ActionState } from "@/lib/actions/state";
import { equipmentConditions, fuelTypes, transactionTypes, usageStatuses } from "../constants";
import type { EquipmentCategory, EquipmentFormOptions, EquipmentFormValues, EquipmentImage } from "../types";
import { getEquipmentImageUrl } from "../utils";
import { ImageUploader } from "./image-uploader";

const emptyValues: EquipmentFormValues = {
  titleAr: "", categoryId: "", subcategoryId: "", brandId: "", model: "", manufacturingYear: "",
  condition: "used_good", usageStatus: "", operatingHours: "", countryOfOrigin: "", serialNumber: "",
  price: "", currency: "EGP", priceVisibility: "visible", isNegotiable: false, transactionType: "sale",
  governorateId: "", cityOrArea: "", locationDescription: "", descriptionAr: "", engineType: "",
  enginePower: "", fuelType: "diesel", capacity: "", includedAttachments: "", maintenanceHistory: "",
  availabilityStatus: "available", videoUrl: "",
};

function SubmitButtons({ canSubmit }: { canSubmit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-6">
      <Button name="intent" value="draft" type="submit" variant="outline" disabled={pending}>{pending ? "جاري الحفظ..." : "حفظ كمسودة"}</Button>
      <Button name="intent" value="submit" type="submit" disabled={pending || !canSubmit}>{pending ? "جاري الإرسال..." : "حفظ وإرسال للمراجعة"}</Button>
    </div>
  );
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="grid gap-2 font-bold"><span>{label}</span>{children}{hint ? <small className="font-normal text-slate-500">{hint}</small> : null}</label>;
}

export function EquipmentForm({
  action,
  options,
  values = emptyValues,
  existingImages = [],
  editable = true,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  options: EquipmentFormOptions;
  values?: EquipmentFormValues;
  existingImages?: EquipmentImage[];
  editable?: boolean;
}) {
  const [state, formAction] = useActionState(action, initialActionState);
  const [categoryId, setCategoryId] = useState(values.categoryId);
  const roots = useMemo(() => options.categories.filter((category) => !category.parent_id), [options.categories]);
  const children = useMemo(() => options.categories.filter((category) => category.parent_id === categoryId), [options.categories, categoryId]);
  const canSubmit = existingImages.length > 0 || editable;

  return (
    <form action={formAction} className="grid gap-6">
      <fieldset disabled={!editable} className="grid gap-6 disabled:opacity-70">
        <Card className="p-5 md:p-7">
          <div className="mb-6"><p className="text-sm font-black text-amber-700">1. البيانات الأساسية</p><h2 className="mt-1 text-2xl font-black">عرّف المعدة بوضوح</h2></div>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="عنوان الإعلان"><Input name="titleAr" defaultValue={values.titleAr} placeholder="مثال: حفار كاتربيلر 320D موديل 2015" required minLength={8} maxLength={140} /></Field>
            <Field label="التصنيف الرئيسي"><Select name="categoryId" value={categoryId} onChange={(event: ChangeEvent<HTMLSelectElement>) => setCategoryId(event.target.value)} required><option value="">اختر التصنيف</option>{roots.map((category: EquipmentCategory) => <option key={category.id} value={category.id}>{category.name_ar}</option>)}</Select></Field>
            <Field label="التصنيف الفرعي"><Select name="subcategoryId" defaultValue={values.subcategoryId}><option value="">بدون تصنيف فرعي</option>{children.map((category: EquipmentCategory) => <option key={category.id} value={category.id}>{category.name_ar}</option>)}</Select></Field>
            <Field label="الماركة"><Select name="brandId" defaultValue={values.brandId}><option value="">اختر الماركة</option>{options.brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name_ar || brand.name}</option>)}</Select></Field>
            <Field label="الموديل"><Input name="model" defaultValue={values.model} placeholder="320D" maxLength={100} /></Field>
            <Field label="سنة الصنع"><Input name="manufacturingYear" type="number" min={1900} max={new Date().getFullYear() + 1} defaultValue={values.manufacturingYear} /></Field>
            <Field label="الحالة"><Select name="condition" defaultValue={values.condition} required>{equipmentConditions.map((condition) => <option key={condition.value} value={condition.value}>{condition.label}</option>)}</Select></Field>
            <Field label="حالة الاستخدام"><Select name="usageStatus" defaultValue={values.usageStatus}><option value="">غير محدد</option>{usageStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</Select></Field>
          </div>
        </Card>

        <Card className="p-5 md:p-7">
          <div className="mb-6"><p className="text-sm font-black text-amber-700">2. التفاصيل الفنية</p><h2 className="mt-1 text-2xl font-black">المواصفات وحالة التشغيل</h2></div>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="ساعات التشغيل"><Input name="operatingHours" type="number" min={0} defaultValue={values.operatingHours} /></Field>
            <Field label="بلد المنشأ"><Input name="countryOfOrigin" defaultValue={values.countryOfOrigin} maxLength={80} /></Field>
            <Field label="نوع المحرك"><Input name="engineType" defaultValue={values.engineType} maxLength={120} /></Field>
            <Field label="قوة المحرك"><Input name="enginePower" defaultValue={values.enginePower} placeholder="مثال: 150 حصان" maxLength={120} /></Field>
            <Field label="نوع الوقود"><Select name="fuelType" defaultValue={values.fuelType}><option value="">غير محدد</option>{fuelTypes.map((fuel) => <option key={fuel.value} value={fuel.value}>{fuel.label}</option>)}</Select></Field>
            <Field label="السعة أو قدرة الرفع"><Input name="capacity" defaultValue={values.capacity} placeholder="مثال: 20 طن" maxLength={160} /></Field>
            <Field label="الرقم المسلسل" hint="خاص بصاحب الإعلان والإدارة، ولا يظهر للعامة"><Input name="serialNumber" defaultValue={values.serialNumber} maxLength={160} /></Field>
            <Field label="حالة التوفر"><Select name="availabilityStatus" defaultValue={values.availabilityStatus}><option value="available">متاحة</option><option value="reserved">محجوزة</option><option value="sold">مباعة</option><option value="rented">مؤجرة</option><option value="unavailable">غير متاحة</option></Select></Field>
          </div>
          <div className="mt-5 grid gap-5">
            <Field label="الملحقات الموجودة"><Textarea name="includedAttachments" defaultValue={values.includedAttachments} maxLength={1000} placeholder="اكتب البواكت أو الشواكيش أو الملحقات المرفقة" /></Field>
            <Field label="تاريخ الصيانة"><Textarea name="maintenanceHistory" defaultValue={values.maintenanceHistory} maxLength={1500} placeholder="أهم أعمال الصيانة والتغييرات الأخيرة" /></Field>
          </div>
        </Card>

        <Card className="p-5 md:p-7">
          <div className="mb-6"><p className="text-sm font-black text-amber-700">3. السعر والموقع</p><h2 className="mt-1 text-2xl font-black">حدد طريقة البيع ومكان المعاينة</h2></div>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="نوع العملية"><Select name="transactionType" defaultValue={values.transactionType}>{transactionTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</Select></Field>
            <Field label="طريقة عرض السعر"><Select name="priceVisibility" defaultValue={values.priceVisibility}><option value="visible">إظهار السعر</option><option value="contact">السعر عند التواصل</option><option value="range">سعر تقريبي</option></Select></Field>
            <Field label="السعر"><Input name="price" type="number" min={0} step="0.01" defaultValue={values.price} /></Field>
            <Field label="العملة"><Select name="currency" defaultValue={values.currency}><option value="EGP">جنيه مصري</option><option value="USD">دولار أمريكي</option><option value="EUR">يورو</option></Select></Field>
            <Field label="المحافظة"><Select name="governorateId" defaultValue={values.governorateId} required><option value="">اختر المحافظة</option>{options.governorates.map((governorate) => <option key={governorate.id} value={governorate.id}>{governorate.name_ar}</option>)}</Select></Field>
            <Field label="المدينة أو المنطقة"><Input name="cityOrArea" defaultValue={values.cityOrArea} required maxLength={120} /></Field>
          </div>
          <label className="mt-5 flex items-center gap-3 font-bold"><input name="isNegotiable" type="checkbox" defaultChecked={values.isNegotiable} /> السعر قابل للتفاوض</label>
          <div className="mt-5"><Field label="وصف مكان المعدة"><Textarea name="locationDescription" defaultValue={values.locationDescription} maxLength={300} placeholder="علامة مميزة أو منطقة صناعية بدون نشر بيانات تواصل" /></Field></div>
        </Card>

        <Card className="p-5 md:p-7">
          <div className="mb-6"><p className="text-sm font-black text-amber-700">4. الوصف والصور</p><h2 className="mt-1 text-2xl font-black">اعرض الحالة الحقيقية للمعدة</h2></div>
          <Field label="الوصف الكامل"><Textarea name="descriptionAr" defaultValue={values.descriptionAr} required minLength={30} maxLength={5000} className="min-h-48" placeholder="اكتب حالة التشغيل، سبب البيع، الملاحظات الفنية وأي عيوب معروفة بوضوح" /></Field>
          <div className="mt-5"><Field label="رابط فيديو اختياري"><Input name="videoUrl" type="url" dir="ltr" defaultValue={values.videoUrl} placeholder="https://..." /></Field></div>

          {existingImages.length ? (
            <div className="mt-6">
              <h3 className="font-black">الصور الحالية</h3>
              <p className="mt-1 text-sm text-slate-500">اختار صورة الغلاف، وعدّل الترتيب أو حدد الصور المطلوب حذفها.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {existingImages.map((image, index) => {
                  const url = getEquipmentImageUrl(image.storage_path);
                  return (
                    <div key={image.id} className="rounded-xl border p-3">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-100">{url ? <Image src={url} alt={image.alt_text ?? `صورة ${index + 1}`} fill sizes="300px" className="object-cover" /> : null}</div>
                      <div className="mt-3 grid gap-2 text-sm">
                        <label className="flex items-center gap-2 font-bold"><input type="radio" name="coverImageId" value={image.id} defaultChecked={image.is_cover} /> صورة الغلاف</label>
                        <label className="flex items-center gap-2">الترتيب <Input className="h-9" type="number" min={0} name={`imageOrder_${image.id}`} defaultValue={image.sort_order} /></label>
                        <label className="flex items-center gap-2 font-bold text-red-700"><input type="checkbox" name="deleteImageId" value={image.id} /> حذف الصورة</label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="mt-6"><ImageUploader remainingSlots={Math.max(0, 10 - existingImages.length)} /></div>
        </Card>
      </fieldset>

      {state.message ? <Alert variant={state.status === "success" ? "success" : "error"}>{state.message}</Alert> : null}
      {editable ? <SubmitButtons canSubmit={canSubmit} /> : <Alert variant="warning">هذا الإعلان لا يمكن تعديله في حالته الحالية.</Alert>}
    </form>
  );
}
