import { describe, expect, it } from "vitest";
import { canAdminModerateLead, canCancelLead, canSubmitVerification } from "./permissions";

describe("trust permissions", () => {
  it("allows cancelling only active leads", () => {
    expect(canCancelLead("submitted")).toBe(true);
    expect(canCancelLead("contact_released")).toBe(false);
  });

  it("locks completed lead moderation", () => {
    expect(canAdminModerateLead("approved")).toBe(true);
    expect(canAdminModerateLead("closed")).toBe(false);
  });

  it("prevents duplicate pending verification", () => {
    expect(canSubmitVerification("pending")).toBe(false);
    expect(canSubmitVerification("rejected")).toBe(true);
  });
});
