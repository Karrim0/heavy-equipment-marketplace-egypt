"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ActionState } from "@/lib/actions/state";
import { requireUser } from "@/lib/auth/current-user";
import { requireAdmin } from "@/lib/auth/permissions";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { canOwnerEditEquipment } from "./permissions";
import { createEquipmentSlug } from "./utils";
import { parseEquipmentForm, type EquipmentInput } from "./validation";

const MAX_IMAGES = 10;
const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type ExistingImageRow = {
  id: string;
  storage_path: string;
  sort_order: number;
  is_cover: boolean;
};

function nullable<T>(value: T | undefined) {
  return value ?? null;
}

function listingPayload(input: EquipmentInput, id: string, sellerId?: string) {
  return {
    ...(sellerId ? { id, seller_id: sellerId } : {}),
    title_ar: input.titleAr,
    slug: createEquipmentSlug(input.titleAr, id),
    category_id: input.categoryId,
    subcategory_id: nullable(input.subcategoryId),
    brand_id: nullable(input.brandId),
    model: nullable(input.model),
    manufacturing_year: nullable(input.manufacturingYear),
    condition: input.condition,
    usage_status: nullable(input.usageStatus),
    operating_hours: nullable(input.operatingHours),
    country_of_origin: nullable(input.countryOfOrigin),
    price: nullable(input.price),
    currency: input.currency,
    price_visibility: input.priceVisibility,
    is_negotiable: input.isNegotiable,
    transaction_type: input.transactionType,
    governorate_id: input.governorateId,
    city_or_area: input.cityOrArea,
    location_description: nullable(input.locationDescription),
    description_ar: input.descriptionAr,
    engine_type: nullable(input.engineType),
    engine_power: nullable(input.enginePower),
    fuel_type: nullable(input.fuelType),
    capacity: nullable(input.capacity),
    included_attachments: nullable(input.includedAttachments),
    maintenance_history: nullable(input.maintenanceHistory),
    availability_status: input.availabilityStatus,
    video_url: nullable(input.videoUrl),
  };
}

function getImageFiles(formData: FormData) {
  return formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
}

async function detectImageMime(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value);
  const isWebp = bytes.length >= 12
    && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
    && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (isJpeg) return "image/jpeg";
  if (isPng) return "image/png";
  if (isWebp) return "image/webp";
  return null;
}

async function validateImages(files: File[]) {
  if (files.length > MAX_IMAGES) return "الحد الأقصى 10 صور";
  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) return "الصور المسموحة JPG أو PNG أو WebP فقط";
    if (file.size > MAX_IMAGE_SIZE) return "حجم الصورة الواحدة لازم يكون أقل من 8 ميجابايت";
    const detectedMime = await detectImageMime(file);
    if (!detectedMime || detectedMime !== file.type) return "محتوى ملف الصورة غير مطابق لنوعه أو الملف تالف";
  }
  return null;
}

function extensionFor(file: File) {
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

async function uploadImages(
  supabase: SupabaseClient,
  userId: string,
  listingId: string,
  title: string,
  files: File[],
  startOrder: number,
  makeFirstCover: boolean,
) {
  const uploadedPaths: string[] = [];
  const rows: Array<{
    listing_id: string;
    storage_path: string;
    alt_text: string;
    sort_order: number;
    is_cover: boolean;
    file_size_bytes: number;
  }> = [];

  for (const [index, file] of files.entries()) {
    const path = `${userId}/${listingId}/${randomUUID()}.${extensionFor(file)}`;
    const { error } = await supabase.storage.from("equipment-media").upload(path, file, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) {
      if (uploadedPaths.length) await supabase.storage.from("equipment-media").remove(uploadedPaths);
      throw new Error("تعذر رفع الصور. تأكد من نوع الملفات وحجمها وحاول مرة تانية");
    }
    uploadedPaths.push(path);
    rows.push({
      listing_id: listingId,
      storage_path: path,
      alt_text: `${title} - صورة ${startOrder + index + 1}`,
      sort_order: startOrder + index,
      is_cover: makeFirstCover && index === 0,
      file_size_bytes: file.size,
    });
  }

  if (rows.length) {
    const { error } = await supabase.from("equipment_images").insert(rows);
    if (error) {
      await supabase.storage.from("equipment-media").remove(uploadedPaths);
      throw new Error("تم رفع الصور لكن تعذر ربطها بالإعلان. حاول مرة تانية");
    }
  }
  return uploadedPaths;
}

function mapSubmitError(message: string) {
  if (message.includes("profile_incomplete_or_suspended")) return "أكمل ملفك الشخصي وتأكد أن الحساب غير موقوف قبل إرسال الإعلان";
  if (message.includes("profile_incomplete")) return "أكمل ملفك الشخصي قبل إرسال الإعلان للمراجعة";
  if (message.includes("image_required")) return "أضف صورة واحدة على الأقل قبل إرسال الإعلان";
  if (message.includes("invalid_status")) return "حالة الإعلان الحالية لا تسمح بإرساله للمراجعة";
  return "تعذر إرسال الإعلان للمراجعة";
}

function mapListingMutationError(message: string) {
  if (message.includes("invalid_equipment_category")) return "التصنيف الرئيسي غير صحيح أو غير نشط";
  if (message.includes("invalid_equipment_subcategory")) return "التصنيف الفرعي لا يتبع التصنيف الرئيسي المختار";
  if (message.includes("invalid_equipment_brand")) return "الماركة المختارة غير متاحة";
  if (message.includes("invalid_equipment_governorate")) return "المحافظة المختارة غير متاحة";
  if (message.includes("duplicate key") || message.includes("23505")) return "تعذر إنشاء رابط فريد للإعلان. أعد المحاولة";
  return "تعذر حفظ الإعلان. راجع البيانات وحاول مرة تانية";
}

export async function createEquipmentAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseEquipmentForm(formData);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const files = getImageFiles(formData);
  const imageError = await validateImages(files);
  if (imageError) return { status: "error", message: imageError };
  if (formData.get("intent") === "submit" && files.length === 0) {
    return { status: "error", message: "أضف صورة واحدة على الأقل قبل إرسال الإعلان للمراجعة" };
  }

  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("profile_completed_at").eq("id", user.id).maybeSingle();
  if (!profile?.profile_completed_at) return { status: "error", message: "أكمل ملفك الشخصي أولًا" };

  const id = randomUUID();
  const payload = listingPayload(parsed.data, id, user.id);
  const { error } = await supabase.from("equipment_listings").insert(payload);
  if (error) return { status: "error", message: mapListingMutationError(error.message) };

  const cleanup = async () => {
    await supabase.from("equipment_listings").delete().eq("id", id).eq("seller_id", user.id);
  };

  try {
    if (parsed.data.serialNumber) {
      const { error: privateError } = await supabase.from("equipment_listing_private").insert({
        listing_id: id,
        serial_number: parsed.data.serialNumber,
      });
      if (privateError) throw new Error("تعذر حفظ الرقم المسلسل الخاص بالإعلان");
    }
    await uploadImages(supabase, user.id, id, parsed.data.titleAr, files, 0, true);
  } catch (uploadError) {
    await cleanup();
    return { status: "error", message: uploadError instanceof Error ? uploadError.message : "تعذر حفظ الإعلان" };
  }

  if (formData.get("intent") === "submit") {
    const { error: submitError } = await supabase.rpc("submit_equipment_listing", { target_listing_id: id });
    if (submitError) return { status: "error", message: mapSubmitError(submitError.message) };
  }

  revalidatePath("/marketplace");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/equipment");
  redirect(`/dashboard/equipment/${id}?created=1`);
}

export async function updateEquipmentAction(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseEquipmentForm(formData);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const newFiles = getImageFiles(formData);
  const imageError = await validateImages(newFiles);
  if (imageError) return { status: "error", message: imageError };

  const user = await requireUser();
  const supabase = await createClient();
  const { data: current, error: currentError } = await supabase
    .from("equipment_listings")
    .select("id,status,title_ar")
    .eq("id", id)
    .eq("seller_id", user.id)
    .maybeSingle();
  if (currentError || !current) return { status: "error", message: "الإعلان غير موجود" };
  if (!canOwnerEditEquipment(current.status)) return { status: "error", message: "لا يمكن تعديل الإعلان في حالته الحالية" };

  const deleteIds = formData.getAll("deleteImageId").map(String).filter(Boolean);
  const { data: allImages } = await supabase
    .from("equipment_images")
    .select("id,storage_path,sort_order,is_cover")
    .eq("listing_id", id)
    .order("sort_order");
  const imageRows = (allImages ?? []) as ExistingImageRow[];
  const remainingImages = imageRows.filter((image: ExistingImageRow) => !deleteIds.includes(image.id));
  if (remainingImages.length + newFiles.length > MAX_IMAGES) return { status: "error", message: "الحد الأقصى 10 صور" };

  const { error: updateError } = await supabase
    .from("equipment_listings")
    .update(listingPayload(parsed.data, id))
    .eq("id", id)
    .eq("seller_id", user.id);
  if (updateError) return { status: "error", message: mapListingMutationError(updateError.message) };

  const { error: privateError } = await supabase.from("equipment_listing_private").upsert({
    listing_id: id,
    serial_number: parsed.data.serialNumber ?? null,
  });
  if (privateError) return { status: "error", message: "تعذر تحديث البيانات الخاصة" };

  if (deleteIds.length) {
    const deleted = imageRows.filter((image: ExistingImageRow) => deleteIds.includes(image.id));
    const { error: deleteRowsError } = await supabase.from("equipment_images").delete().in("id", deleteIds).eq("listing_id", id);
    if (deleteRowsError) return { status: "error", message: "تعذر حذف الصور المحددة" };
    if (deleted.length) await supabase.storage.from("equipment-media").remove(deleted.map((image: ExistingImageRow) => image.storage_path));
  }

  const surviving = remainingImages.sort((a: ExistingImageRow, b: ExistingImageRow) => a.sort_order - b.sort_order);
  const requestedCover = String(formData.get("coverImageId") ?? "");
  const coverId = surviving.some((image: ExistingImageRow) => image.id === requestedCover) ? requestedCover : surviving[0]?.id;
  if (surviving.length) {
    await supabase.from("equipment_images").update({ is_cover: false }).eq("listing_id", id);
    for (const [index, image] of surviving.entries()) {
      const requestedOrder = Number(formData.get(`imageOrder_${image.id}`));
      await supabase.from("equipment_images").update({
        sort_order: Number.isFinite(requestedOrder) ? requestedOrder : index,
        is_cover: image.id === coverId,
      }).eq("id", image.id).eq("listing_id", id);
    }
  }

  try {
    const nextOrder = surviving.length ? Math.max(...surviving.map((image: ExistingImageRow) => image.sort_order)) + 1 : 0;
    await uploadImages(supabase, user.id, id, parsed.data.titleAr, newFiles, nextOrder, surviving.length === 0);
  } catch (uploadError) {
    return { status: "error", message: uploadError instanceof Error ? uploadError.message : "تعذر رفع الصور الجديدة" };
  }

  if (formData.get("intent") === "submit") {
    const { error: submitError } = await supabase.rpc("submit_equipment_listing", { target_listing_id: id });
    if (submitError) return { status: "error", message: mapSubmitError(submitError.message) };
  }

  revalidatePath("/marketplace");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/equipment");
  revalidatePath(`/dashboard/equipment/${id}`);
  redirect(`/dashboard/equipment/${id}?updated=1`);
}

export async function submitEquipmentListingAction(id: string, _formData: FormData) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_equipment_listing", { target_listing_id: id });
  if (error) redirect(`/dashboard/equipment/${id}?error=${encodeURIComponent(mapSubmitError(error.message))}`);
  revalidatePath("/dashboard/equipment");
  revalidatePath(`/dashboard/equipment/${id}`);
  redirect(`/dashboard/equipment/${id}?submitted=1`);
}

export async function setEquipmentOwnerStatusAction(id: string, status: "approved" | "paused" | "sold", _formData: FormData) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_equipment_owner_status", { target_listing_id: id, target_status: status });
  if (error) redirect(`/dashboard/equipment/${id}?error=${encodeURIComponent("تعذر تغيير حالة الإعلان")}`);
  revalidatePath("/marketplace");
  revalidatePath("/dashboard/equipment");
  revalidatePath(`/dashboard/equipment/${id}`);
  redirect(`/dashboard/equipment/${id}?statusChanged=1`);
}

export async function deleteEquipmentListingAction(id: string, _formData: FormData) {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: images } = await supabase.from("equipment_images").select("storage_path").eq("listing_id", id);
  const { error } = await supabase.from("equipment_listings").delete().eq("id", id).eq("seller_id", user.id);
  if (error) redirect(`/dashboard/equipment/${id}?error=${encodeURIComponent("يمكن حذف المسودات والإعلانات المرفوضة فقط")}`);
  if (images?.length) await supabase.storage.from("equipment-media").remove(images.map((image: { storage_path: string }) => image.storage_path));
  revalidatePath("/dashboard/equipment");
  redirect("/dashboard/equipment?deleted=1");
}

export async function moderateEquipmentAction(id: string, _state: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const decision = String(formData.get("decision") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!new Set(["approved", "rejected", "hidden", "featured", "unfeatured"]).has(decision)) {
    return { status: "error", message: "قرار المراجعة غير صحيح" };
  }
  if (decision === "rejected" && reason.length < 5) return { status: "error", message: "اكتب سبب رفض واضح" };

  const supabase = createAdminClient();
  const { data: currentListing, error: currentError } = await supabase
    .from("equipment_listings")
    .select("status")
    .eq("id", id)
    .maybeSingle();
  if (currentError || !currentListing) return { status: "error", message: "الإعلان غير موجود" };
  if (["approved", "rejected"].includes(decision) && currentListing.status !== "pending_review") {
    return { status: "error", message: "يمكن قبول أو رفض الإعلانات الموجودة تحت المراجعة فقط" };
  }
  if (["featured", "unfeatured"].includes(decision) && currentListing.status !== "approved") {
    return { status: "error", message: "يمكن تمييز الإعلانات المنشورة فقط" };
  }

  const update: Record<string, unknown> = {};
  if (decision === "approved") {
    update.status = "approved";
    update.published_at = new Date().toISOString();
    update.expires_at = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
  } else if (decision === "rejected") {
    update.status = "rejected";
    update.published_at = null;
  } else if (decision === "hidden") {
    update.status = "archived";
  } else if (decision === "featured") {
    update.is_featured = true;
  } else if (decision === "unfeatured") {
    update.is_featured = false;
  }

  const { error } = await supabase.from("equipment_listings").update(update).eq("id", id);
  if (error) return { status: "error", message: `تعذر تطبيق القرار: ${error.message}` };
  await supabase.from("equipment_listing_reviews").insert({
    listing_id: id,
    reviewer_id: admin.id,
    decision,
    reason: reason || null,
  });
  await supabase.from("audit_logs").insert({
    actor_id: admin.id,
    action: `equipment.${decision}`,
    entity_type: "equipment_listing",
    entity_id: id,
    metadata: { reason: reason || null },
  });

  revalidatePath("/marketplace");
  revalidatePath("/admin/equipment");
  revalidatePath(`/admin/equipment/${id}`);
  return { status: "success", message: "تم حفظ قرار المراجعة" };
}
