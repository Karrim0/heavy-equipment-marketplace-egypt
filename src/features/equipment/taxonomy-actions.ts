"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/permissions";
import { createAdminClient } from "@/lib/supabase/admin";

const slugSchema = z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "استخدم حروف إنجليزية صغيرة وأرقام وشرطات فقط");
const optionalUuid = z.preprocess((value: unknown) => value === "" ? undefined : value, z.string().uuid().optional());

const categorySchema = z.object({
  id: optionalUuid,
  parentId: optionalUuid,
  nameAr: z.string().trim().min(2, "اسم التصنيف قصير").max(100),
  slug: slugSchema,
  descriptionAr: z.preprocess((value: unknown) => typeof value === "string" && value.trim() === "" ? undefined : value, z.string().trim().max(500).optional()),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  isActive: z.boolean(),
});

const brandSchema = z.object({
  id: optionalUuid,
  name: z.string().trim().min(2, "اسم الماركة مطلوب").max(100),
  nameAr: z.preprocess((value: unknown) => typeof value === "string" && value.trim() === "" ? undefined : value, z.string().trim().max(100).optional()),
  slug: slugSchema,
  sortOrder: z.coerce.number().int().min(0).max(10000),
  isActive: z.boolean(),
});

function taxonomyRedirect(type: "success" | "error", message: string): never {
  redirect(`/admin/taxonomy?${type}=${encodeURIComponent(message)}`);
}

function mapTaxonomyError(error: { code?: string; message: string }, entity: "التصنيف" | "الماركة") {
  if (error.code === "23505") return entity === "التصنيف" ? "الـSlug مستخدم قبل كده" : "الاسم أو الـSlug مستخدم قبل كده";
  if (error.message.includes("category_parent_must_be_root")) return "التصنيف الفرعي لازم يتبع تصنيفًا رئيسيًا";
  if (error.message.includes("category_with_children_cannot_become_child")) return "لا يمكن تحويل تصنيف رئيسي له تصنيفات فرعية إلى تصنيف فرعي";
  return `تعذر حفظ ${entity}`;
}

export async function saveCategoryAction(formData: FormData) {
  await requireAdmin();
  const parsed = categorySchema.safeParse({
    id: formData.get("id"),
    parentId: formData.get("parentId"),
    nameAr: formData.get("nameAr"),
    slug: formData.get("slug"),
    descriptionAr: formData.get("descriptionAr"),
    sortOrder: formData.get("sortOrder") || "0",
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) taxonomyRedirect("error", parsed.error.issues[0]?.message ?? "بيانات التصنيف غير صحيحة");

  const input = parsed.data;
  if (input.id && input.parentId === input.id) taxonomyRedirect("error", "التصنيف لا يمكن أن يكون تابعًا لنفسه");
  const supabase = createAdminClient();
  if (input.parentId) {
    const { data: parent } = await supabase.from("categories").select("id,parent_id").eq("id", input.parentId).maybeSingle();
    if (!parent || parent.parent_id) taxonomyRedirect("error", "التصنيف الفرعي لازم يتبع تصنيفًا رئيسيًا");
  }

  const payload = {
    parent_id: input.parentId ?? null,
    name_ar: input.nameAr,
    slug: input.slug,
    description_ar: input.descriptionAr ?? null,
    sort_order: input.sortOrder,
    is_active: input.isActive,
  };
  const result = input.id
    ? await supabase.from("categories").update(payload).eq("id", input.id)
    : await supabase.from("categories").insert(payload);
  if (result.error) taxonomyRedirect("error", mapTaxonomyError(result.error, "التصنيف"));

  revalidatePath("/");
  revalidatePath("/marketplace");
  revalidatePath("/admin/taxonomy");
  taxonomyRedirect("success", input.id ? "تم تحديث التصنيف" : "تمت إضافة التصنيف");
}

export async function saveBrandAction(formData: FormData) {
  await requireAdmin();
  const parsed = brandSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    nameAr: formData.get("nameAr"),
    slug: formData.get("slug"),
    sortOrder: formData.get("sortOrder") || "0",
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) taxonomyRedirect("error", parsed.error.issues[0]?.message ?? "بيانات الماركة غير صحيحة");

  const input = parsed.data;
  const supabase = createAdminClient();
  const payload = {
    name: input.name,
    name_ar: input.nameAr ?? null,
    slug: input.slug,
    sort_order: input.sortOrder,
    is_active: input.isActive,
  };
  const result = input.id
    ? await supabase.from("brands").update(payload).eq("id", input.id)
    : await supabase.from("brands").insert(payload);
  if (result.error) taxonomyRedirect("error", mapTaxonomyError(result.error, "الماركة"));

  revalidatePath("/");
  revalidatePath("/marketplace");
  revalidatePath("/admin/taxonomy");
  taxonomyRedirect("success", input.id ? "تم تحديث الماركة" : "تمت إضافة الماركة");
}
