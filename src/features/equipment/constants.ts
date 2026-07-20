export const equipmentConditions = [
  { value: "new", label: "جديد" },
  { value: "like_new", label: "كسر زيرو" },
  { value: "used_excellent", label: "مستعمل بحالة ممتازة" },
  { value: "used_good", label: "مستعمل بحالة جيدة" },
  { value: "needs_maintenance", label: "يحتاج صيانة" },
  { value: "parts", label: "قطع غيار أو تشليح" },
] as const;

export const usageStatuses = [
  { value: "unused", label: "لم تُستخدم" },
  { value: "light", label: "استخدام خفيف" },
  { value: "normal", label: "استخدام عادي" },
  { value: "heavy", label: "استخدام شاق" },
  { value: "stopped", label: "متوقفة حاليًا" },
] as const;

export const transactionTypes = [
  { value: "sale", label: "للبيع" },
  { value: "rent", label: "للإيجار" },
  { value: "sale_or_rent", label: "للبيع أو الإيجار" },
] as const;

export const fuelTypes = [
  { value: "diesel", label: "ديزل" },
  { value: "gasoline", label: "بنزين" },
  { value: "electric", label: "كهرباء" },
  { value: "hybrid", label: "هجين" },
  { value: "other", label: "أخرى" },
] as const;

export const listingStatusLabels: Record<string, string> = {
  draft: "مسودة",
  pending_review: "تحت المراجعة",
  approved: "منشور",
  rejected: "مرفوض",
  paused: "متوقف مؤقتًا",
  sold: "تم البيع",
  expired: "منتهي",
  archived: "مؤرشف",
};

export const conditionLabels = Object.fromEntries(equipmentConditions.map((item) => [item.value, item.label]));
export const transactionLabels = Object.fromEntries(transactionTypes.map((item) => [item.value, item.label]));
export const fuelLabels = Object.fromEntries(fuelTypes.map((item) => [item.value, item.label]));
