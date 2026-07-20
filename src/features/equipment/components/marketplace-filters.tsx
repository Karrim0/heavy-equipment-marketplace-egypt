import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { buttonVariants } from "@/components/ui/button";
import { equipmentConditions, transactionTypes } from "../constants";
import type { EquipmentFormOptions } from "../types";
import type { MarketplaceQuery } from "../data";

export function MarketplaceFilters({ options, values }: { options: EquipmentFormOptions; values: MarketplaceQuery }) {
  const roots = options.categories.filter((category) => !category.parent_id);
  return (
    <form action="/marketplace" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <input type="hidden" name="view" value={values.view ?? "grid"} />
      <div className="mb-4 flex items-center gap-2 font-black"><SlidersHorizontal className="size-5" />البحث والفلاتر</div>
      <div className="grid gap-4 lg:grid-cols-4">
        <label className="relative lg:col-span-2"><Search className="pointer-events-none absolute right-3 top-3.5 size-4 text-slate-400" /><Input name="q" defaultValue={values.q} placeholder="ابحث باسم المعدة أو الموديل" className="pe-10" /></label>
        <Select name="category" defaultValue={values.category ?? ""}><option value="">كل التصنيفات</option>{roots.map((category) => <optgroup key={category.id} label={category.name_ar}><option value={category.slug}>{category.name_ar} — الكل</option>{options.categories.filter((child) => child.parent_id === category.id).map((child) => <option key={child.id} value={child.slug}>{child.name_ar}</option>)}</optgroup>)}</Select>
        <Select name="brand" defaultValue={values.brand ?? ""}><option value="">كل الماركات</option>{options.brands.map((brand) => <option key={brand.id} value={brand.slug}>{brand.name_ar || brand.name}</option>)}</Select>
        <Select name="condition" defaultValue={values.condition ?? ""}><option value="">كل الحالات</option>{equipmentConditions.map((condition) => <option key={condition.value} value={condition.value}>{condition.label}</option>)}</Select>
        <Select name="governorate" defaultValue={values.governorate ?? ""}><option value="">كل المحافظات</option>{options.governorates.map((governorate) => <option key={governorate.id} value={governorate.id}>{governorate.name_ar}</option>)}</Select>
        <Select name="transaction" defaultValue={values.transaction ?? ""}><option value="">بيع أو إيجار</option>{transactionTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</Select>
        <Select name="sort" defaultValue={values.sort ?? "newest"}><option value="newest">الأحدث</option><option value="price_asc">السعر: الأقل أولًا</option><option value="price_desc">السعر: الأعلى أولًا</option><option value="views">الأكثر مشاهدة</option><option value="oldest">الأقدم</option></Select>
      </div>
      <details className="mt-4 rounded-xl bg-slate-50 p-4">
        <summary className="cursor-pointer font-bold">فلاتر متقدمة</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input name="minPrice" type="number" min="0" defaultValue={values.minPrice} placeholder="أقل سعر" />
          <Input name="maxPrice" type="number" min="0" defaultValue={values.maxPrice} placeholder="أعلى سعر" />
          <Input name="minYear" type="number" min="1900" defaultValue={values.minYear} placeholder="من سنة" />
          <Input name="maxYear" type="number" min="1900" defaultValue={values.maxYear} placeholder="إلى سنة" />
          <Input name="minHours" type="number" min="0" defaultValue={values.minHours} placeholder="أقل ساعات تشغيل" />
          <Input name="maxHours" type="number" min="0" defaultValue={values.maxHours} placeholder="أعلى ساعات تشغيل" />
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="verified" value="1" defaultChecked={values.verified === "1"} /> بائعون موثقون فقط</label>
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="featured" value="1" defaultChecked={values.featured === "1"} /> إعلانات مميزة فقط</label>
        </div>
      </details>
      <div className="mt-4 flex flex-wrap gap-3"><button className={buttonVariants()} type="submit">تطبيق الفلاتر</button><Link href="/marketplace" className={buttonVariants({ variant: "outline" })}>إعادة الضبط</Link></div>
    </form>
  );
}
