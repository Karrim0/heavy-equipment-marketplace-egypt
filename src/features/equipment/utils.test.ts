import { describe, expect, it } from "vitest";
import { createEquipmentSlug, sanitizeSearchTerm } from "./utils";

describe("equipment utilities", () => {
  it("creates a stable Arabic-friendly slug with a unique id suffix", () => {
    expect(createEquipmentSlug(" حفار كاتربيلر 320D ", "12345678-1111-4111-8111-111111111111"))
      .toBe("حفار-كاتربيلر-320d-12345678");
  });

  it("removes PostgREST filter punctuation from public search terms", () => {
    expect(sanitizeSearchTerm("حفار),status.eq.approved%_ 320D"))
      .toBe("حفار status eq approved 320D");
  });
});
