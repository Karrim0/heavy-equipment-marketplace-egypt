import { describe, expect, it } from "vitest";
import {
  canOwnerCancelWantedRequest,
  canOwnerEditWantedRequest,
  canOwnerManageResponse,
  canRespondToWantedRequest,
  canResponderWithdraw,
} from "./permissions";

describe("wanted request permissions", () => {
  it("allows editing only drafts and rejected requests", () => {
    expect(canOwnerEditWantedRequest("draft")).toBe(true);
    expect(canOwnerEditWantedRequest("rejected")).toBe(true);
    expect(canOwnerEditWantedRequest("published")).toBe(false);
  });

  it("limits response workflow to active requests", () => {
    expect(canRespondToWantedRequest("published")).toBe(true);
    expect(canRespondToWantedRequest("receiving_responses")).toBe(true);
    expect(canRespondToWantedRequest("fulfilled")).toBe(false);
  });

  it("supports safe owner and responder transitions", () => {
    expect(canOwnerCancelWantedRequest("matched")).toBe(true);
    expect(canOwnerManageResponse("shortlisted")).toBe(true);
    expect(canOwnerManageResponse("accepted")).toBe(false);
    expect(canResponderWithdraw("submitted")).toBe(true);
    expect(canResponderWithdraw("accepted")).toBe(false);
  });
});
