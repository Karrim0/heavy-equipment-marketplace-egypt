import { describe, expect, it } from "vitest";
import { canOwnerChangeEquipmentStatus, canOwnerDeleteEquipment, canOwnerEditEquipment } from "./permissions";

describe("equipment owner permissions", () => {
  it("allows editing and deleting drafts or rejected listings only", () => {
    expect(canOwnerEditEquipment("draft")).toBe(true);
    expect(canOwnerDeleteEquipment("rejected")).toBe(true);
    expect(canOwnerEditEquipment("approved")).toBe(false);
    expect(canOwnerDeleteEquipment("pending_review")).toBe(false);
  });

  it("allows only supported owner status transitions", () => {
    expect(canOwnerChangeEquipmentStatus("approved", "paused")).toBe(true);
    expect(canOwnerChangeEquipmentStatus("paused", "approved")).toBe(true);
    expect(canOwnerChangeEquipmentStatus("approved", "sold")).toBe(true);
    expect(canOwnerChangeEquipmentStatus("draft", "approved")).toBe(false);
  });
});
