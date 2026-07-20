export function canOwnerEditWantedRequest(status: string) {
  return status === "draft" || status === "rejected";
}

export function canOwnerCancelWantedRequest(status: string) {
  return ["pending_review", "published", "receiving_responses", "matched"].includes(status);
}

export function canRespondToWantedRequest(status: string) {
  return status === "published" || status === "receiving_responses";
}

export function canOwnerManageResponse(status: string) {
  return ["submitted", "viewed", "shortlisted"].includes(status);
}

export function canResponderWithdraw(status: string) {
  return ["submitted", "viewed", "shortlisted"].includes(status);
}
