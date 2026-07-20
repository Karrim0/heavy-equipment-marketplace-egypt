import { z } from "zod";

export const interestMessageSchema = z.object({
  message: z.string().trim().min(10, "اكتب رسالة واضحة لا تقل عن 10 أحرف").max(1200, "الرسالة طويلة جدًا"),
});

export const reportSchema = z.object({
  reason: z.enum([
    "incorrect_information",
    "duplicate",
    "misleading_price",
    "suspicious_content",
    "fraud_attempt",
    "contact_violation",
    "unavailable",
    "other",
  ]),
  details: z.string().trim().max(1600, "تفاصيل البلاغ طويلة جدًا").optional(),
});

export const verificationSchema = z.object({
  requestType: z.enum(["individual", "company", "supplier"]),
  userNote: z.string().trim().max(1000, "الملاحظة طويلة جدًا").optional(),
});

export function parseInterestMessage(formData: FormData) {
  return interestMessageSchema.safeParse({ message: formData.get("message") });
}

export function parseReport(formData: FormData) {
  return reportSchema.safeParse({ reason: formData.get("reason"), details: formData.get("details") || undefined });
}

export function parseVerification(formData: FormData) {
  return verificationSchema.safeParse({ requestType: formData.get("requestType"), userNote: formData.get("userNote") || undefined });
}
