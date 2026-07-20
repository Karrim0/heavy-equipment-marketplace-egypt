"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ActionState } from "@/lib/actions/state";
import { requireUser } from "@/lib/auth/current-user";
import { requireAdmin } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";
import { canOwnerEditWantedRequest } from "./permissions";
import { createWantedRequestSlug } from "./utils";
import {
  parseRequestResponseForm,
  parseWantedRequestForm,
  type RequestResponseInput,
  type WantedRequestInput,
} from "./validation";

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const MAX_DOCUMENT_SIZE = 12 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_DOCUMENT_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

type UploadDescriptor = {
  file: File;
  bucket: "wanted-request-images" | "wanted-request-private" | "response-attachments";
  kind: "general" | "old_part" | "nameplate" | "document" | "quotation";
  visibility: "public" | "private";
};

function nullable<T>(value: T | undefined) {
  return value ?? null;
}

function requestPayload(input: WantedRequestInput, id: string, ownerId?: string) {
  return {
    ...(ownerId ? { id, owner_id: ownerId } : {}),
    title_ar: input.titleAr,
    slug: createWantedRequestSlug(input.titleAr, id),
    request_type: input.requestType,
    category_id: input.categoryId,
    brand_id: nullable(input.brandId),
    equipment_model: nullable(input.equipmentModel),
    manufacturing_year: nullable(input.manufacturingYear),
    part_name: nullable(input.partName),
    part_number: nullable(input.partNumber),
    alternative_part_number: nullable(input.alternativePartNumber),
    required_condition: input.requiredCondition,
    quantity: input.quantity,
    description_ar: input.descriptionAr,
    urgency: input.urgency,
    required_delivery_date: nullable(input.requiredDeliveryDate),
    budget_min: nullable(input.budgetMin),
    budget_max: nullable(input.budgetMax),
    currency: input.currency,
    governorate_id: input.governorateId,
    delivery_location: input.deliveryLocation,
    installation_required: input.installationRequired,
    delivery_required: input.deliveryRequired,
  };
}

function responsePayload(input: RequestResponseInput, requestId: string, responderId: string, id: string) {
  return {
    id,
    request_id: requestId,
    responder_id: responderId,
    message: input.message,
    availability_status: input.availabilityStatus,
    proposed_price: nullable(input.proposedPrice),
    currency: input.currency,
    delivery_time: input.deliveryTime,
    item_condition: input.itemCondition,
    warranty_information: nullable(input.warrantyInformation),
    installation_available: input.installationAvailable,
    delivery_available: input.deliveryAvailable,
  };
}

function filesFrom(formData: FormData, name: string) {
  return formData.getAll(name).filter((entry): entry is File => entry instanceof File && entry.size > 0);
}

function getRequestUploads(formData: FormData): UploadDescriptor[] {
  const general = filesFrom(formData, "requestImages").map((file) => ({
    file, bucket: "wanted-request-images" as const, kind: "general" as const, visibility: "public" as const,
  }));
  const oldPart = filesFrom(formData, "oldPartImage").map((file) => ({
    file, bucket: "wanted-request-images" as const, kind: "old_part" as const, visibility: "public" as const,
  }));
  const nameplate = filesFrom(formData, "nameplateImage").map((file) => ({
    file, bucket: "wanted-request-private" as const, kind: "nameplate" as const, visibility: "private" as const,
  }));
  const documents = filesFrom(formData, "requestDocument").map((file) => ({
    file, bucket: "wanted-request-private" as const, kind: "document" as const, visibility: "private" as const,
  }));
  return [...general, ...oldPart, ...nameplate, ...documents];
}

function getResponseUploads(formData: FormData): UploadDescriptor[] {
  return filesFrom(formData, "attachments").map((file) => ({
    file,
    bucket: "response-attachments" as const,
    kind: ALLOWED_IMAGE_TYPES.has(file.type) ? "general" as const : "quotation" as const,
    visibility: "private" as const,
  }));
}

async function detectMime(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value);
  const isWebp = bytes.length >= 12
    && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
    && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  const isPdf = bytes.length >= 5 && String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";
  const isZip = bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && [0x03, 0x05, 0x07].includes(bytes[2]) && [0x04, 0x06, 0x08].includes(bytes[3]);
  if (isJpeg) return "image/jpeg";
  if (isPng) return "image/png";
  if (isWebp) return "image/webp";
  if (isPdf) return "application/pdf";
  if (isZip) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  return null;
}

async function validateUploads(uploads: UploadDescriptor[], maxFiles: number) {
  if (uploads.length > maxFiles) return `الحد الأقصى ${maxFiles} ملفات`;
  const kindCounts = uploads.reduce<Record<string, number>>((counts, upload) => {
    counts[upload.kind] = (counts[upload.kind] ?? 0) + 1;
    return counts;
  }, {});
  if ((kindCounts.general ?? 0) > 6 && maxFiles === 9) return "الحد الأقصى لصور الطلب العامة 6 صور";
  if ((kindCounts.old_part ?? 0) > 1) return "مسموح بصورة واحدة للقطعة القديمة";
  if ((kindCounts.nameplate ?? 0) > 1) return "مسموح بصورة واحدة للوحة البيانات";
  if ((kindCounts.document ?? 0) > 1 && maxFiles === 9) return "مسموح بمستند واحد للطلب";
  for (const { file, bucket } of uploads) {
    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isDocument = ALLOWED_DOCUMENT_TYPES.has(file.type);
    if (!isImage && !isDocument) return "الملفات المسموحة صور JPG/PNG/WebP أو PDF/DOCX فقط";
    if (bucket === "wanted-request-images" && !isImage) return "معرض الطلب يقبل صورًا فقط";
    if (isImage && file.size > MAX_IMAGE_SIZE) return "حجم الصورة الواحدة لازم يكون أقل من 8 ميجابايت";
    if (isDocument && file.size > MAX_DOCUMENT_SIZE) return "حجم المستند لازم يكون أقل من 12 ميجابايت";
    const detected = await detectMime(file);
    if (!detected || detected !== file.type) return "محتوى الملف غير مطابق لنوعه أو الملف تالف";
  }
  return null;
}

function extensionFor(file: File) {
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  if (file.type === "application/pdf") return "pdf";
  if (file.type.includes("wordprocessingml")) return "docx";
  return "jpg";
}

async function uploadRequestFiles(
  supabase: SupabaseClient,
  userId: string,
  requestId: string,
  uploads: UploadDescriptor[],
  startOrder = 0,
) {
  const uploaded: Array<{ bucket: string; path: string }> = [];
  const rows: Array<{
    request_id: string;
    storage_path: string;
    bucket_name: string;
    media_kind: string;
    visibility: string;
    file_name: string;
    mime_type: string;
    file_size_bytes: number;
    sort_order: number;
  }> = [];

  for (const [index, upload] of uploads.entries()) {
    const path = `${userId}/${requestId}/${randomUUID()}.${extensionFor(upload.file)}`;
    const { error } = await supabase.storage.from(upload.bucket).upload(path, upload.file, {
      contentType: upload.file.type,
      cacheControl: upload.visibility === "public" ? "31536000" : "3600",
      upsert: false,
    });
    if (error) {
      await Promise.all(uploaded.map((item) => supabase.storage.from(item.bucket).remove([item.path])));
      throw new Error("تعذر رفع ملفات الطلب. راجع النوع والحجم وحاول مرة تانية");
    }
    uploaded.push({ bucket: upload.bucket, path });
    rows.push({
      request_id: requestId,
      storage_path: path,
      bucket_name: upload.bucket,
      media_kind: upload.kind,
      visibility: upload.visibility,
      file_name: upload.file.name.slice(0, 255),
      mime_type: upload.file.type,
      file_size_bytes: upload.file.size,
      sort_order: startOrder + index,
    });
  }

  if (rows.length) {
    const { error } = await supabase.from("wanted_request_media").insert(rows);
    if (error) {
      await Promise.all(uploaded.map((item) => supabase.storage.from(item.bucket).remove([item.path])));
      throw new Error("تم رفع الملفات لكن تعذر ربطها بالطلب");
    }
  }
}

async function uploadResponseFiles(
  supabase: SupabaseClient,
  userId: string,
  responseId: string,
  uploads: UploadDescriptor[],
) {
  const uploaded: string[] = [];
  const rows = [];
  for (const [index, upload] of uploads.entries()) {
    const path = `${userId}/${responseId}/${randomUUID()}.${extensionFor(upload.file)}`;
    const { error } = await supabase.storage.from("response-attachments").upload(path, upload.file, {
      contentType: upload.file.type,
      cacheControl: "3600",
      upsert: false,
    });
    if (error) {
      if (uploaded.length) await supabase.storage.from("response-attachments").remove(uploaded);
      throw new Error("تعذر رفع مرفقات العرض");
    }
    uploaded.push(path);
    rows.push({
      response_id: responseId,
      storage_path: path,
      bucket_name: "response-attachments",
      media_kind: upload.kind,
      visibility: "private",
      file_name: upload.file.name.slice(0, 255),
      mime_type: upload.file.type,
      file_size_bytes: upload.file.size,
      sort_order: index,
    });
  }
  if (rows.length) {
    const { error } = await supabase.from("response_attachments").insert(rows);
    if (error) {
      await supabase.storage.from("response-attachments").remove(uploaded);
      throw new Error("تم رفع المرفقات لكن تعذر ربطها بالعرض");
    }
  }
}

function mapRequestError(message: string) {
  if (message.includes("profile_incomplete_or_suspended")) return "أكمل ملفك الشخصي وتأكد أن الحساب غير موقوف";
  if (message.includes("invalid_request_category")) return "التصنيف المختار غير صحيح";
  if (message.includes("invalid_request_brand")) return "الماركة المختارة غير متاحة";
  if (message.includes("invalid_request_governorate")) return "المحافظة المختارة غير متاحة";
  if (message.includes("invalid_status")) return "حالة الطلب الحالية لا تسمح بهذه العملية";
  if (message.includes("not_allowed")) return "غير مصرح بتنفيذ العملية";
  return "تعذر حفظ الطلب. راجع البيانات وحاول مرة تانية";
}

export async function createWantedRequestAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseWantedRequestForm(formData);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const uploads = getRequestUploads(formData);
  const uploadError = await validateUploads(uploads, 9);
  if (uploadError) return { status: "error", message: uploadError };

  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("profile_completed_at").eq("id", user.id).maybeSingle();
  if (!profile?.profile_completed_at) return { status: "error", message: "أكمل ملفك الشخصي أولًا" };

  const id = randomUUID();
  const { error } = await supabase.from("wanted_requests").insert(requestPayload(parsed.data, id, user.id));
  if (error) return { status: "error", message: mapRequestError(error.message) };

  try {
    if (parsed.data.serialNumber) {
      const { error: privateError } = await supabase.from("wanted_request_private").insert({
        request_id: id,
        serial_number: parsed.data.serialNumber,
      });
      if (privateError) throw new Error("تعذر حفظ الرقم المسلسل الخاص");
    }
    await uploadRequestFiles(supabase, user.id, id, uploads);
  } catch (uploadFailure) {
    await supabase.from("wanted_requests").delete().eq("id", id).eq("owner_id", user.id);
    return { status: "error", message: uploadFailure instanceof Error ? uploadFailure.message : "تعذر حفظ الطلب" };
  }

  if (formData.get("intent") === "submit") {
    const { error: submitError } = await supabase.rpc("submit_wanted_request", { target_request_id: id });
    if (submitError) return { status: "error", message: mapRequestError(submitError.message) };
  }

  revalidatePath("/");
  revalidatePath("/wanted-requests");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/requests");
  redirect(`/dashboard/requests/${id}?created=1`);
}

export async function updateWantedRequestAction(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseWantedRequestForm(formData);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const uploads = getRequestUploads(formData);
  const uploadError = await validateUploads(uploads, 9);
  if (uploadError) return { status: "error", message: uploadError };

  const user = await requireUser();
  const supabase = await createClient();
  const { data: existing } = await supabase.from("wanted_requests").select("status").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!existing || !canOwnerEditWantedRequest(existing.status)) return { status: "error", message: "الطلب لا يمكن تعديله في حالته الحالية" };

  const { error } = await supabase.from("wanted_requests").update(requestPayload(parsed.data, id)).eq("id", id).eq("owner_id", user.id);
  if (error) return { status: "error", message: mapRequestError(error.message) };

  const { error: privateError } = await supabase.from("wanted_request_private").upsert({
    request_id: id,
    serial_number: parsed.data.serialNumber ?? null,
  });
  if (privateError) return { status: "error", message: "تم تحديث الطلب لكن تعذر تحديث الرقم المسلسل" };

  const deleteIds = formData.getAll("deleteMediaId").filter((value): value is string => typeof value === "string");
  if (deleteIds.length) {
    const { data: mediaRows } = await supabase
      .from("wanted_request_media")
      .select("id,storage_path,bucket_name")
      .eq("request_id", id)
      .in("id", deleteIds);
    for (const media of mediaRows ?? []) {
      await supabase.storage.from(media.bucket_name).remove([media.storage_path]);
    }
    await supabase.from("wanted_request_media").delete().eq("request_id", id).in("id", deleteIds);
  }

  const { count } = await supabase.from("wanted_request_media").select("id", { count: "exact", head: true }).eq("request_id", id);
  if ((count ?? 0) + uploads.length > 9) {
    return { status: "error", message: "بعد الملفات الحالية، الحد الأقصى للطلب 9 ملفات" };
  }
  try {
    await uploadRequestFiles(supabase, user.id, id, uploads, count ?? 0);
  } catch (uploadFailure) {
    return { status: "error", message: uploadFailure instanceof Error ? uploadFailure.message : "تعذر رفع الملفات الجديدة" };
  }

  if (formData.get("intent") === "submit") {
    const { error: submitError } = await supabase.rpc("submit_wanted_request", { target_request_id: id });
    if (submitError) return { status: "error", message: mapRequestError(submitError.message) };
  }

  revalidatePath("/");
  revalidatePath("/wanted-requests");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/requests");
  revalidatePath(`/dashboard/requests/${id}`);
  redirect(`/dashboard/requests/${id}?updated=1`);
}

export async function deleteWantedRequestAction(id: string) {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: request } = await supabase.from("wanted_requests").select("status").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!request || !canOwnerEditWantedRequest(request.status)) redirect(`/dashboard/requests/${id}?error=delete`);
  const { data: media } = await supabase.from("wanted_request_media").select("storage_path,bucket_name").eq("request_id", id);
  for (const item of media ?? []) await supabase.storage.from(item.bucket_name).remove([item.storage_path]);
  await supabase.from("wanted_requests").delete().eq("id", id).eq("owner_id", user.id);
  revalidatePath("/dashboard/requests");
  redirect("/dashboard/requests?deleted=1");
}

export async function setWantedRequestOwnerStatusAction(id: string, status: "cancelled" | "fulfilled") {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_wanted_request_owner_status", {
    target_request_id: id,
    target_status: status,
  });
  revalidatePath("/");
  revalidatePath("/wanted-requests");
  revalidatePath("/dashboard/requests");
  revalidatePath(`/dashboard/requests/${id}`);
  redirect(`/dashboard/requests/${id}?${error ? "error=status" : "status=updated"}`);
}

export async function createRequestResponseAction(requestId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseRequestResponseForm(formData);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const uploads = getResponseUploads(formData);
  const uploadError = await validateUploads(uploads, 4);
  if (uploadError) return { status: "error", message: uploadError };

  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: request }, { data: profile }] = await Promise.all([
    supabase.from("wanted_requests").select("owner_id,status").eq("id", requestId).maybeSingle(),
    supabase.from("profiles").select("profile_completed_at,verification_status").eq("id", user.id).maybeSingle(),
  ]);
  if (!profile?.profile_completed_at || profile.verification_status === "suspended") return { status: "error", message: "أكمل ملفك الشخصي وتأكد أن حسابك نشط" };
  if (!request || !["published", "receiving_responses"].includes(request.status)) return { status: "error", message: "الطلب لا يستقبل عروضًا حاليًا" };
  if (request.owner_id === user.id) return { status: "error", message: "لا يمكنك إرسال عرض على طلبك" };

  const id = randomUUID();
  const { error } = await supabase.from("request_responses").insert(responsePayload(parsed.data, requestId, user.id, id));
  if (error) {
    if (error.message.includes("duplicate")) return { status: "error", message: "أرسلت عرضًا على هذا الطلب بالفعل" };
    return { status: "error", message: "تعذر إرسال العرض" };
  }
  try {
    await uploadResponseFiles(supabase, user.id, id, uploads);
  } catch (uploadFailure) {
    await supabase.from("request_responses").delete().eq("id", id).eq("responder_id", user.id);
    return { status: "error", message: uploadFailure instanceof Error ? uploadFailure.message : "تعذر رفع المرفقات" };
  }

  revalidatePath("/wanted-requests");
  revalidatePath("/dashboard/responses");
  redirect("/dashboard/responses?created=1");
}

export async function manageRequestResponseAction(responseId: string, status: "viewed" | "shortlisted" | "accepted" | "rejected") {
  await requireUser();
  const supabase = await createClient();
  const { data: response } = await supabase.from("request_responses").select("request_id").eq("id", responseId).maybeSingle();
  const { error } = await supabase.rpc("set_request_response_status", {
    target_response_id: responseId,
    target_status: status,
  });
  if (response?.request_id) {
    revalidatePath(`/dashboard/requests/${response.request_id}`);
    revalidatePath(`/wanted-requests`);
  }
  redirect(response?.request_id ? `/dashboard/requests/${response.request_id}?${error ? "error=response" : "response=updated"}` : "/dashboard/requests");
}

export async function withdrawRequestResponseAction(responseId: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("withdraw_request_response", { target_response_id: responseId });
  revalidatePath("/dashboard/responses");
  redirect(`/dashboard/responses?${error ? "error=withdraw" : "withdrawn=1"}`);
}

export async function moderateWantedRequestAction(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const decision = formData.get("decision");
  const reason = formData.get("reason");
  if (typeof decision !== "string" || !["approve", "reject", "archive"].includes(decision)) {
    return { status: "error", message: "اختر قرار المراجعة" };
  }
  if (decision === "reject" && (typeof reason !== "string" || reason.trim().length < 5)) {
    return { status: "error", message: "اكتب سبب رفض واضح" };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("moderate_wanted_request", {
    target_request_id: id,
    target_decision: decision,
    target_reason: typeof reason === "string" && reason.trim() ? reason.trim() : null,
  });
  if (error) return { status: "error", message: mapRequestError(error.message) };
  revalidatePath("/");
  revalidatePath("/wanted-requests");
  revalidatePath("/admin");
  revalidatePath("/admin/requests");
  revalidatePath(`/admin/requests/${id}`);
  return { status: "success", message: "تم حفظ قرار المراجعة" };
}
