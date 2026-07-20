import { z } from "zod";
import { containsContactDetails } from "./utils";

const optionalText = (max: number) => z.preprocess(
  (value: unknown) => typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().max(max).optional(),
);

const optionalNumber = (minimum: number, maximum?: number) => z.preprocess(
  (value: unknown) => value === "" || value === null ? undefined : value,
  maximum === undefined
    ? z.coerce.number().min(minimum).optional()
    : z.coerce.number().int().min(minimum).max(maximum).optional(),
);

const safePublicText = (schema: z.ZodString) => schema.refine(
  (value) => !containsContactDetails(value),
  "لا تكتب رقم هاتف أو بريد إلكتروني أو واتساب داخل المحتوى العام",
);

export const wantedRequestSchema = z.object({
  titleAr: safePublicText(z.string().trim().min(8, "عنوان الطلب لازم يكون 8 حروف على الأقل").max(160)),
  requestType: z.enum(["spare_part", "equipment_purchase", "equipment_rental", "maintenance", "technician", "generator", "engine", "hydraulic", "other"]),
  categoryId: z.string().uuid("اختر التصنيف"),
  brandId: z.preprocess((value: unknown) => value === "" ? undefined : value, z.string().uuid().optional()),
  equipmentModel: optionalText(120),
  manufacturingYear: optionalNumber(1900, new Date().getFullYear() + 1),
  serialNumber: optionalText(180),
  partName: optionalText(160),
  partNumber: optionalText(160),
  alternativePartNumber: optionalText(160),
  requiredCondition: z.enum(["new", "original", "aftermarket", "used", "any"]),
  quantity: z.coerce.number().int().min(1, "الكمية لازم تكون 1 على الأقل").max(100000),
  descriptionAr: safePublicText(z.string().trim().min(30, "اكتب تفاصيل الطلب في 30 حرف على الأقل").max(5000)),
  urgency: z.enum(["normal", "within_week", "urgent", "machine_stopped"]),
  requiredDeliveryDate: z.preprocess((value: unknown) => value === "" ? undefined : value, z.string().date().optional()),
  budgetMin: optionalNumber(0),
  budgetMax: optionalNumber(0),
  currency: z.enum(["EGP", "USD", "EUR"]),
  governorateId: z.string().uuid("اختر المحافظة"),
  deliveryLocation: safePublicText(z.string().trim().min(2, "اكتب منطقة التسليم").max(180)),
  installationRequired: z.boolean(),
  deliveryRequired: z.boolean(),
}).superRefine((value, context) => {
  if (value.budgetMin !== undefined && value.budgetMax !== undefined && value.budgetMax < value.budgetMin) {
    context.addIssue({ code: "custom", path: ["budgetMax"], message: "الحد الأقصى للميزانية لازم يكون أكبر من أو يساوي الحد الأدنى" });
  }
  if (value.requestType === "spare_part" && !value.partName) {
    context.addIssue({ code: "custom", path: ["partName"], message: "اكتب اسم قطعة الغيار المطلوبة" });
  }
});

export const requestResponseSchema = z.object({
  message: safePublicText(z.string().trim().min(20, "اكتب تفاصيل العرض في 20 حرف على الأقل").max(3000)),
  availabilityStatus: z.enum(["available_now", "available_to_order", "alternative_available", "service_available"]),
  proposedPrice: optionalNumber(0),
  currency: z.enum(["EGP", "USD", "EUR"]),
  deliveryTime: z.string().trim().min(2, "اكتب مدة التسليم المتوقعة").max(160),
  itemCondition: z.enum(["new", "original", "aftermarket", "used", "service"]),
  warrantyInformation: optionalText(600),
  installationAvailable: z.boolean(),
  deliveryAvailable: z.boolean(),
});

export type WantedRequestInput = z.infer<typeof wantedRequestSchema>;
export type RequestResponseInput = z.infer<typeof requestResponseSchema>;

export function parseWantedRequestForm(formData: FormData) {
  return wantedRequestSchema.safeParse({
    titleAr: formData.get("titleAr"),
    requestType: formData.get("requestType"),
    categoryId: formData.get("categoryId"),
    brandId: formData.get("brandId"),
    equipmentModel: formData.get("equipmentModel"),
    manufacturingYear: formData.get("manufacturingYear"),
    serialNumber: formData.get("serialNumber"),
    partName: formData.get("partName"),
    partNumber: formData.get("partNumber"),
    alternativePartNumber: formData.get("alternativePartNumber"),
    requiredCondition: formData.get("requiredCondition"),
    quantity: formData.get("quantity"),
    descriptionAr: formData.get("descriptionAr"),
    urgency: formData.get("urgency"),
    requiredDeliveryDate: formData.get("requiredDeliveryDate"),
    budgetMin: formData.get("budgetMin"),
    budgetMax: formData.get("budgetMax"),
    currency: formData.get("currency"),
    governorateId: formData.get("governorateId"),
    deliveryLocation: formData.get("deliveryLocation"),
    installationRequired: formData.get("installationRequired") === "on",
    deliveryRequired: formData.get("deliveryRequired") === "on",
  });
}

export function parseRequestResponseForm(formData: FormData) {
  return requestResponseSchema.safeParse({
    message: formData.get("message"),
    availabilityStatus: formData.get("availabilityStatus"),
    proposedPrice: formData.get("proposedPrice"),
    currency: formData.get("currency"),
    deliveryTime: formData.get("deliveryTime"),
    itemCondition: formData.get("itemCondition"),
    warrantyInformation: formData.get("warrantyInformation"),
    installationAvailable: formData.get("installationAvailable") === "on",
    deliveryAvailable: formData.get("deliveryAvailable") === "on",
  });
}
