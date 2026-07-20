import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { WantedRequestFormOptions } from "../types";
import { requestTypes, urgencyLevels } from "../constants";

export function WantedRequestFilters({ options, params }: { options: WantedRequestFormOptions; params: Record<string, string | undefined> }) {
  const roots = options.categories.filter((item) => !item.parent_id);
  return <Card className="p-5">
    <form action="/wanted-requests" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <label className="relative md:col-span-2 xl:col-span-4"><Search className="absolute right-4 top-3.5 size-5 text-slate-400" /><Input className="pr-12" name="q" defaultValue={params.q} placeholder="ابحث باسم القطعة أو الموديل أو رقم القطعة..." /></label>
      <Select name="type" defaultValue={params.type}><option value="">كل أنواع الطلبات</option>{requestTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</Select>
      <Select name="category" defaultValue={params.category}><option value="">كل التصنيفات</option>{roots.map((item) => <option key={item.id} value={item.slug}>{item.name_ar}</option>)}</Select>
      <Select name="brand" defaultValue={params.brand}><option value="">كل الماركات</option>{options.brands.map((item) => <option key={item.id} value={item.slug}>{item.name_ar || item.name}</option>)}</Select>
      <Select name="governorate" defaultValue={params.governorate}><option value="">كل المحافظات</option>{options.governorates.map((item) => <option key={item.id} value={item.id}>{item.name_ar}</option>)}</Select>
      <Select name="urgency" defaultValue={params.urgency}><option value="">كل درجات الاستعجال</option>{urgencyLevels.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</Select>
      <Select name="sort" defaultValue={params.sort ?? "newest"}><option value="newest">الأحدث</option><option value="urgent">الأكثر استعجالًا</option><option value="responses">الأكثر عروضًا</option></Select>
      <label className="flex h-12 items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 font-bold"><input type="checkbox" name="withImages" value="1" defaultChecked={params.withImages === "1"} />طلبات بها صور</label>
      <Button type="submit"><SlidersHorizontal className="size-4" />تطبيق الفلاتر</Button>
    </form>
  </Card>;
}
