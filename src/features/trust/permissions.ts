export function canCancelLead(status: string) {
  return ["submitted", "under_review", "assigned"].includes(status);
}

export function canAdminModerateLead(status: string) {
  return !["closed", "cancelled"].includes(status);
}

export function canSubmitVerification(status: string) {
  return !["pending", "verified"].includes(status);
}
