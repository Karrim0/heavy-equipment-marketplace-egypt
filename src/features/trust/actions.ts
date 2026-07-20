"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/actions/state";
import { requireUser } from "@/lib/auth/current-user";
import { requireAdmin } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";
import { parseInterestMessage, parseReport, parseVerification } from "./validation";

function mapTrustError(message: string) {
  if (message.includes("profile_incomplete_or_suspended") || message.includes("account_suspended")) return "أكمل ملفك الشخصي وتأكد أن الحساب غير موقوف";
  if (message.includes("daily_limit_reached")) return "وصلت للحد اليومي لطلبات التواصل. جرّب غدًا";
  if (message.includes("duplicate_open_interest")) return "عندك طلب تواصل مفتوح بالفعل على هذا العنصر";
  if (message.includes("cannot_contact_self")) return "لا يمكن طلب التواصل مع نفسك";
  if (message.includes("duplicate_open_report")) return "قدمت بلاغًا مفتوحًا على هذا المحتوى بالفعل";
  if (message.includes("cannot_report_self")) return "لا يمكن الإبلاغ عن محتواك";
  if (message.includes("pending_request_exists")) return "يوجد طلب توثيق تحت المراجعة بالفعل";
  if (message.includes("documents_required")) return "أرفق مستندًا واحدًا على الأقل";
  if (message.includes("invalid_target")) return "العنصر غير متاح أو لم يعد يقبل العملية";
  if (message.includes("not_allowed")) return "غير مصرح بتنفيذ العملية";
  return "تعذر تنفيذ العملية. حاول مرة أخرى";
}

export async function createInterestRequestAction(
  targetType: "listing" | "wanted_request" | "request_response",
  targetId: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseInterestMessage(formData);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_interest_request", {
    target_type: targetType,
    target_id: targetId,
    target_message: parsed.data.message,
  });
  if (error) return { status: "error", message: mapTrustError(error.message) };
  revalidatePath("/dashboard/leads");
  revalidatePath("/dashboard");
  return { status: "success", message: "تم إرسال طلب التواصل وسيظهر تحديثه في لوحة التحكم" };
}

export async function cancelInterestRequestAction(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_interest_request", { target_interest_id: id });
  revalidatePath("/dashboard/leads");
  redirect(error ? "/dashboard/leads?error=1" : "/dashboard/leads?cancelled=1");
}

export async function toggleSavedAction(kind: "listing" | "request", id: string, returnPath: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = kind === "listing"
    ? await supabase.rpc("toggle_saved_listing", { target_listing_id: id })
    : await supabase.rpc("toggle_saved_request", { target_request_id: id });
  if (!error) {
    revalidatePath(returnPath);
    revalidatePath("/dashboard/saved");
  }
}

export async function createReportAction(
  targetType: "listing" | "wanted_request" | "request_response",
  targetId: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseReport(formData);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_content_report", {
    target_type: targetType,
    target_id: targetId,
    target_reason: parsed.data.reason,
    target_details: parsed.data.details || null,
  });
  if (error) return { status: "error", message: mapTrustError(error.message) };
  revalidatePath("/dashboard/reports");
  return { status: "success", message: "تم استلام البلاغ وسيتم مراجعته بدون كشف هويتك للطرف الآخر" };
}

export async function markNotificationReadAction(id: string, href?: string | null) {
  await requireUser();
  const supabase = await createClient();
  const { data: storedHref } = await supabase.rpc("mark_notification_read", { target_notification_id: id });
  revalidatePath("/dashboard/notifications");
  revalidatePath("/");
  const destination = href || storedHref;
  if (destination) redirect(destination);
}

export async function markAllNotificationsReadAction() {
  await requireUser();
  const supabase = await createClient();
  await supabase.rpc("mark_all_notifications_read");
  revalidatePath("/dashboard/notifications");
  revalidatePath("/");
}

const allowedVerificationMime = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const maxVerificationFileSize = 12 * 1024 * 1024;

function filesFrom(formData: FormData) {
  return formData.getAll("documents").filter((item): item is File => item instanceof File && item.size > 0);
}

async function detectVerificationMime(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value)) return "image/png";
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  if (bytes.length >= 5 && String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-") return "application/pdf";
  return null;
}

function verificationExtension(file: File) {
  if (file.type === "application/pdf") return "pdf";
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

export async function submitVerificationAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseVerification(formData);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const files = filesFrom(formData);
  if (!files.length) return { status: "error", message: "أرفق مستندًا واحدًا على الأقل" };
  if (files.length > 5) return { status: "error", message: "الحد الأقصى 5 مستندات" };
  for (const file of files) {
    if (!allowedVerificationMime.has(file.type)) return { status: "error", message: "المسموح PDF أو صور JPG/PNG/WebP فقط" };
    if (file.size > maxVerificationFileSize) return { status: "error", message: "حجم الملف الواحد يجب أن يكون أقل من 12 ميجابايت" };
    if (await detectVerificationMime(file) !== file.type) return { status: "error", message: "محتوى أحد الملفات لا يطابق نوعه" };
  }

  const user = await requireUser();
  const supabase = await createClient();
  const { data: company } = await supabase.from("companies").select("id").eq("owner_id", user.id).maybeSingle();
  if (parsed.data.requestType === "company" && !company?.id) return { status: "error", message: "أنشئ بيانات الشركة في الملف الشخصي أولًا" };

  const folder = `${user.id}/${randomUUID()}`;
  const uploaded: string[] = [];
  for (const file of files) {
    const path = `${folder}/${randomUUID()}.${verificationExtension(file)}`;
    const { error } = await supabase.storage.from("verification-documents").upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
    if (error) {
      if (uploaded.length) await supabase.storage.from("verification-documents").remove(uploaded);
      return { status: "error", message: "تعذر رفع مستندات التوثيق" };
    }
    uploaded.push(path);
  }

  const { error } = await supabase.rpc("submit_verification_request", {
    target_request_type: parsed.data.requestType,
    target_company_id: parsed.data.requestType === "company" ? company?.id : null,
    target_user_note: parsed.data.userNote || null,
    target_document_paths: uploaded,
  });
  if (error) {
    await supabase.storage.from("verification-documents").remove(uploaded);
    return { status: "error", message: mapTrustError(error.message) };
  }
  revalidatePath("/dashboard/verification");
  redirect("/dashboard/verification?submitted=1");
}

export async function cancelVerificationAction(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_verification_request", { target_request_id: id });
  revalidatePath("/dashboard/verification");
  redirect(error ? "/dashboard/verification?error=1" : "/dashboard/verification?cancelled=1");
}

export async function moderateInterestAction(id: string, action: string, formData: FormData) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("moderate_interest_request", {
    target_interest_id: id,
    target_action: action,
    target_note: String(formData.get("adminNote") || "") || null,
    target_assignee: null,
  });
  revalidatePath("/admin/leads");
  redirect(error ? "/admin/leads?error=1" : "/admin/leads?updated=1");
}

export async function moderateReportAction(id: string, action: string, formData: FormData) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("moderate_report", {
    target_report_id: id,
    target_action: action,
    target_note: String(formData.get("adminNote") || "") || null,
    target_assignee: null,
  });
  revalidatePath("/admin/reports");
  redirect(error ? "/admin/reports?error=1" : "/admin/reports?updated=1");
}

export async function moderateVerificationAction(id: string, decision: "approve" | "reject", formData: FormData) {
  await requireAdmin();
  const supabase = await createClient();
  const note = String(formData.get("adminNote") || "").trim();
  if (decision === "reject" && note.length < 5) redirect("/admin/verification?error=reason");
  const { error } = await supabase.rpc("moderate_verification_request", {
    target_request_id: id,
    target_decision: decision,
    target_note: note || null,
  });
  revalidatePath("/admin/verification");
  redirect(error ? "/admin/verification?error=1" : "/admin/verification?updated=1");
}

export async function setUserAccountStatusAction(id: string, status: "active" | "suspended", formData: FormData) {
  await requireAdmin();
  const supabase = await createClient();
  const reason = String(formData.get("reason") || "").trim();
  if (status === "suspended" && reason.length < 5) redirect("/admin/users?error=reason");
  const { error } = await supabase.rpc("set_user_account_status", {
    target_user_id: id,
    target_status: status,
    target_reason: reason || null,
  });
  revalidatePath("/admin/users");
  redirect(error ? "/admin/users?error=1" : "/admin/users?updated=1");
}

export async function addAdminNoteAction(entityType: string, entityId: string, formData: FormData) {
  await requireAdmin();
  const note = String(formData.get("note") || "").trim();
  if (note.length < 2) return;
  const supabase = await createClient();
  await supabase.rpc("add_admin_note", { target_entity_type: entityType, target_entity_id: entityId, target_note: note });
  revalidatePath("/admin/leads");
  revalidatePath("/admin/reports");
  revalidatePath("/admin/verification");
}
