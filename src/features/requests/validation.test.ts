import { describe, expect, it } from "vitest";
import { requestResponseSchema, wantedRequestSchema } from "./validation";
import { containsContactDetails } from "./utils";

const validRequest = {
  titleAr: "مطلوب طلمبة هيدروليك لحفار كاتربيلر",
  requestType: "spare_part",
  categoryId: "00000000-0000-4000-8000-000000000001",
  equipmentModel: "320D",
  partName: "طلمبة هيدروليك",
  requiredCondition: "any",
  quantity: 1,
  descriptionAr: "مطلوب طلمبة بحالة تشغيل جيدة مع توضيح بلد المنشأ ومدة التوريد المتوقعة.",
  urgency: "urgent",
  currency: "EGP",
  governorateId: "00000000-0000-4000-8000-000000000002",
  deliveryLocation: "المنطقة الصناعية بمدينة السادات",
  installationRequired: false,
  deliveryRequired: true,
};

describe("wanted request validation", () => {
  it("accepts a complete request", () => {
    expect(wantedRequestSchema.safeParse(validRequest).success).toBe(true);
  });

  it("rejects contact data in public content", () => {
    const result = wantedRequestSchema.safeParse({ ...validRequest, descriptionAr: "كلمني على 01012345678 لتفاصيل القطعة المطلوبة" });
    expect(result.success).toBe(false);
    expect(containsContactDetails("test@example.com")).toBe(true);
  });

  it("requires part name for spare-part requests", () => {
    expect(wantedRequestSchema.safeParse({ ...validRequest, partName: "" }).success).toBe(false);
  });
});

describe("supplier response validation", () => {
  it("accepts a structured response", () => {
    const result = requestResponseSchema.safeParse({
      message: "القطعة متوفرة أصلية ويمكن تجهيزها للشحن بعد تأكيد المطابقة الفنية.",
      availabilityStatus: "available_now",
      proposedPrice: 25000,
      currency: "EGP",
      deliveryTime: "خلال يومين",
      itemCondition: "original",
      installationAvailable: false,
      deliveryAvailable: true,
    });
    expect(result.success).toBe(true);
  });
});
