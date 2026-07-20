import { describe, expect, it } from "vitest";
import { equipmentSchema } from "./validation";

const validInput = {
  titleAr: "حفار كاتربيلر بحالة ممتازة",
  categoryId: "11111111-1111-4111-8111-111111111111",
  condition: "used_excellent",
  currency: "EGP",
  priceVisibility: "visible",
  isNegotiable: true,
  transactionType: "sale",
  governorateId: "22222222-2222-4222-8222-222222222222",
  cityOrArea: "مدينة السادات",
  descriptionAr: "حفار بحالة تشغيل ممتازة وتمت صيانته بصورة دورية وجاهز للمعاينة.",
  availabilityStatus: "available",
};

describe("equipmentSchema", () => {
  it("accepts a valid equipment listing", () => {
    expect(equipmentSchema.safeParse(validInput).success).toBe(true);
  });

  it("rejects an incomplete listing", () => {
    expect(equipmentSchema.safeParse({ ...validInput, descriptionAr: "قصير" }).success).toBe(false);
  });
});
