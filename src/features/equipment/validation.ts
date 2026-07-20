import { z } from "zod";

const optionalText = (max: number) => z.preprocess(
  (value: unknown) => typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().max(max).optional(),
);

const optionalNumber = (minimum: number, maximum?: number) => z.preprocess(
  (value: unknown) => value === "" || value === null ? undefined : value,
  maximum === undefined ? z.coerce.number().int().min(minimum).optional() : z.coerce.number().int().min(minimum).max(maximum).optional(),
);

export const equipmentSchema = z.object({
  titleAr: z.string().trim().min(8, "عنوان الإعلان لازم يكون 8 حروف على الأقل").max(140),
  categoryId: z.string().uuid("اختر التصنيف الرئيسي"),
  subcategoryId: z.preprocess((value: unknown) => value === "" ? undefined : value, z.string().uuid().optional()),
  brandId: z.preprocess((value: unknown) => value === "" ? undefined : value, z.string().uuid().optional()),
  model: optionalText(100),
  manufacturingYear: optionalNumber(1900, new Date().getFullYear() + 1),
  condition: z.enum(["new", "like_new", "used_excellent", "used_good", "needs_maintenance", "parts"]),
  usageStatus: z.preprocess((value: unknown) => value === "" ? undefined : value, z.enum(["unused", "light", "normal", "heavy", "stopped"]).optional()),
  operatingHours: optionalNumber(0),
  countryOfOrigin: optionalText(80),
  serialNumber: optionalText(160),
  price: z.preprocess((value: unknown) => value === "" || value === null ? undefined : value, z.coerce.number().min(0).optional()),
  currency: z.enum(["EGP", "USD", "EUR"]),
  priceVisibility: z.enum(["visible", "contact", "range"]),
  isNegotiable: z.boolean(),
  transactionType: z.enum(["sale", "rent", "sale_or_rent"]),
  governorateId: z.string().uuid("اختر المحافظة"),
  cityOrArea: z.string().trim().min(2, "اكتب المدينة أو المنطقة").max(120),
  locationDescription: optionalText(300),
  descriptionAr: z.string().trim().min(30, "الوصف لازم يكون 30 حرف على الأقل").max(5000),
  engineType: optionalText(120),
  enginePower: optionalText(120),
  fuelType: z.preprocess((value: unknown) => value === "" ? undefined : value, z.enum(["diesel", "gasoline", "electric", "hybrid", "other"]).optional()),
  capacity: optionalText(160),
  includedAttachments: optionalText(1000),
  maintenanceHistory: optionalText(1500),
  availabilityStatus: z.enum(["available", "reserved", "sold", "rented", "unavailable"]),
  videoUrl: z.preprocess((value: unknown) => typeof value === "string" && value.trim() === "" ? undefined : value, z.string().url("رابط الفيديو غير صحيح").max(500).optional()),
});

export type EquipmentInput = z.infer<typeof equipmentSchema>;

export function parseEquipmentForm(formData: FormData) {
  return equipmentSchema.safeParse({
    titleAr: formData.get("titleAr"),
    categoryId: formData.get("categoryId"),
    subcategoryId: formData.get("subcategoryId"),
    brandId: formData.get("brandId"),
    model: formData.get("model"),
    manufacturingYear: formData.get("manufacturingYear"),
    condition: formData.get("condition"),
    usageStatus: formData.get("usageStatus"),
    operatingHours: formData.get("operatingHours"),
    countryOfOrigin: formData.get("countryOfOrigin"),
    serialNumber: formData.get("serialNumber"),
    price: formData.get("price"),
    currency: formData.get("currency"),
    priceVisibility: formData.get("priceVisibility"),
    isNegotiable: formData.get("isNegotiable") === "on",
    transactionType: formData.get("transactionType"),
    governorateId: formData.get("governorateId"),
    cityOrArea: formData.get("cityOrArea"),
    locationDescription: formData.get("locationDescription"),
    descriptionAr: formData.get("descriptionAr"),
    engineType: formData.get("engineType"),
    enginePower: formData.get("enginePower"),
    fuelType: formData.get("fuelType"),
    capacity: formData.get("capacity"),
    includedAttachments: formData.get("includedAttachments"),
    maintenanceHistory: formData.get("maintenanceHistory"),
    availabilityStatus: formData.get("availabilityStatus"),
    videoUrl: formData.get("videoUrl"),
  });
}
