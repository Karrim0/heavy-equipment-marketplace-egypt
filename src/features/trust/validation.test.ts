import { describe, expect, it } from "vitest";
import { interestMessageSchema, reportSchema, verificationSchema } from "./validation";

describe("trust validation", () => {
  it("rejects short interest messages", () => {
    expect(interestMessageSchema.safeParse({ message: "مهتم" }).success).toBe(false);
  });

  it("accepts valid reports", () => {
    expect(reportSchema.safeParse({ reason: "suspicious_content", details: "الوصف يحتوي معلومات غير منطقية" }).success).toBe(true);
  });

  it("accepts supported verification types", () => {
    expect(verificationSchema.safeParse({ requestType: "supplier", userNote: "مستندات النشاط" }).success).toBe(true);
  });
});
