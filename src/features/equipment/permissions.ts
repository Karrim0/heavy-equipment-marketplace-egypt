const editableStatuses = new Set(["draft", "rejected"]);

export function canOwnerEditEquipment(status: string) {
  return editableStatuses.has(status);
}

export function canOwnerDeleteEquipment(status: string) {
  return editableStatuses.has(status);
}

export function canOwnerChangeEquipmentStatus(current: string, next: string) {
  return (
    (current === "approved" && next === "paused") ||
    (current === "paused" && next === "approved") ||
    (["approved", "paused"].includes(current) && next === "sold")
  );
}
