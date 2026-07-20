import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { saveBrandAction, saveCategoryAction } from "@/features/equipment/taxonomy-actions";
import { createClient } from "@/lib/supabase/server";

type AdminCategory = {
  id: string;
  parent_id: string | null;
  name_ar: string;
  slug: string;
  description_ar: string | null;
  sort_order: number;
  is_active: boolean;
};

type AdminBrand = {
  id: string;
  name: string;
  name_ar: string | null;
  slug: string;
  sort_order: number;
  is_active: boolean;
};

function CategoryFields({ category, roots }: { category?: AdminCategory; roots: AdminCategory[] }) {
  return <>
    {category ? <input type="hidden" name="id" value={category.id} /> : null}
    <Input name="nameAr" defaultValue={category?.name_ar} placeholder="اسم التصنيف بالعربي" required minLength={2} maxLength={100} />
    <Input name="slug" defaultValue={category?.slug} placeholder="slug-in-english" required dir="ltr" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
    <Select name="parentId" defaultValue={category?.parent_id ?? ""}><option value="">تصنيف رئيسي</option>{roots.filter((root) => root.id !== category?.id).map((root) => <option key={root.id} value={root.id}>فرعي من: {root.name_ar}</option>)}</Select>
    <Input name="descriptionAr" defaultValue={category?.description_ar ?? ""} placeholder="وصف مختصر اختياري" maxLength={500} />
    <Input name="sortOrder" type="number" min={0} max={10000} defaultValue={category?.sort_order ?? 0} placeholder="الترتيب" />
    <label className="flex items-center gap-2 font-bold"><input name="isActive" type="checkbox" defaultChecked={category?.is_active ?? true} /> نشط ويظهر للمستخدمين</label>
  </>;
}

function BrandFields({ brand }: { brand?: AdminBrand }) {
  return <>
    {brand ? <input type="hidden" name="id" value={brand.id} /> : null}
    <Input name="name" defaultValue={brand?.name} placeholder="English brand name" required dir="ltr" maxLength={100} />
    <Input name="nameAr" defaultValue={brand?.name_ar ?? ""} placeholder="اسم الماركة بالعربي" maxLength={100} />
    <Input name="slug" defaultValue={brand?.slug} placeholder="brand-slug" required dir="ltr" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
    <Input name="sortOrder" type="number" min={0} max={10000} defaultValue={brand?.sort_order ?? 0} placeholder="الترتيب" />
    <label className="flex items-center gap-2 font-bold"><input name="isActive" type="checkbox" defaultChecked={brand?.is_active ?? true} /> نشطة وتظهر للمستخدمين</label>
  </>;
}

export default async function TaxonomyPage({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const query = await searchParams;
  const supabase = await createClient();
  const [{ data: categoryRows, error: categoryError }, { data: brandRows, error: brandError }] = await Promise.all([
    supabase.from("categories").select("id,parent_id,name_ar,slug,description_ar,sort_order,is_active").order("sort_order").order("name_ar"),
    supabase.from("brands").select("id,name,name_ar,slug,sort_order,is_active").order("sort_order").order("name"),
  ]);
  if (categoryError || brandError) throw new Error("تعذر تحميل التصنيفات والماركات");
  const categories = (categoryRows ?? []) as AdminCategory[];
  const brands = (brandRows ?? []) as AdminBrand[];
  const roots = categories.filter((category) => !category.parent_id);

  return <div>
    <h1 className="text-3xl font-black">التصنيفات والماركات</h1>
    <p className="mt-2 text-slate-500">إدارة بيانات الفلاتر ونماذج إضافة المعدات بدون تعديل الكود.</p>
    {query.success ? <Alert variant="success" className="mt-5">{query.success}</Alert> : null}
    {query.error ? <Alert variant="error" className="mt-5">{query.error}</Alert> : null}

    <section className="mt-7 grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
      <Card className="h-fit p-6">
        <h2 className="text-xl font-black">إضافة تصنيف</h2>
        <form action={saveCategoryAction} className="mt-5 grid gap-4"><CategoryFields roots={roots} /><Button type="submit">حفظ التصنيف</Button></form>
      </Card>
      <div className="grid gap-4">
        <h2 className="text-xl font-black">التصنيفات الحالية ({categories.length})</h2>
        {categories.map((category) => <details key={category.id} className="rounded-2xl border bg-white p-5" open={!category.parent_id}>
          <summary className="cursor-pointer font-black">{category.name_ar} <span className="text-sm font-normal text-slate-400">— {category.parent_id ? "فرعي" : "رئيسي"} — {category.is_active ? "نشط" : "متوقف"}</span></summary>
          <form action={saveCategoryAction} className="mt-5 grid gap-4 md:grid-cols-2"><CategoryFields category={category} roots={roots} /><Button type="submit" className="md:col-span-2">حفظ التعديلات</Button></form>
        </details>)}
      </div>
    </section>

    <section className="mt-12 grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
      <Card className="h-fit p-6">
        <h2 className="text-xl font-black">إضافة ماركة</h2>
        <form action={saveBrandAction} className="mt-5 grid gap-4"><BrandFields /><Button type="submit">حفظ الماركة</Button></form>
      </Card>
      <div className="grid gap-4">
        <h2 className="text-xl font-black">الماركات الحالية ({brands.length})</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {brands.map((brand) => <details key={brand.id} className="rounded-2xl border bg-white p-5"><summary className="cursor-pointer font-black">{brand.name_ar || brand.name} <span className="text-sm font-normal text-slate-400">— {brand.is_active ? "نشطة" : "متوقفة"}</span></summary><form action={saveBrandAction} className="mt-5 grid gap-4"><BrandFields brand={brand} /><Button type="submit">حفظ التعديلات</Button></form></details>)}
        </div>
      </div>
    </section>
  </div>;
}
