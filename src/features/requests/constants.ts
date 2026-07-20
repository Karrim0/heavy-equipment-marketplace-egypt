export const requestTypes = [
  { value: "spare_part", label: "مطلوب قطعة غيار" },
  { value: "equipment_purchase", label: "مطلوب معدة للشراء" },
  { value: "equipment_rental", label: "مطلوب معدة للإيجار" },
  { value: "maintenance", label: "مطلوب صيانة أو إصلاح" },
  { value: "technician", label: "مطلوب فني أو مهندس" },
  { value: "generator", label: "مطلوب مولد كهرباء" },
  { value: "engine", label: "مطلوب محرك" },
  { value: "hydraulic", label: "مطلوب نظام هيدروليك" },
  { value: "other", label: "طلب آخر" },
] as const;

export const urgencyLevels = [
  { value: "normal", label: "عادي" },
  { value: "within_week", label: "خلال أسبوع" },
  { value: "urgent", label: "عاجل" },
  { value: "machine_stopped", label: "المعدة متوقفة" },
] as const;

export const requiredConditions = [
  { value: "new", label: "جديد" },
  { value: "original", label: "أصلي" },
  { value: "aftermarket", label: "بديل تجاري" },
  { value: "used", label: "مستعمل" },
  { value: "any", label: "أي حالة مناسبة" },
] as const;

export const availabilityStatuses = [
  { value: "available_now", label: "متوفر حاليًا" },
  { value: "available_to_order", label: "متاح بالطلب" },
  { value: "alternative_available", label: "يوجد بديل مناسب" },
  { value: "service_available", label: "الخدمة متاحة" },
] as const;

export const responseItemConditions = [
  { value: "new", label: "جديد" },
  { value: "original", label: "أصلي" },
  { value: "aftermarket", label: "بديل تجاري" },
  { value: "used", label: "مستعمل" },
  { value: "service", label: "خدمة" },
] as const;

export const requestTypeLabels = Object.fromEntries(requestTypes.map((item) => [item.value, item.label])) as Record<string, string>;
export const urgencyLabels = Object.fromEntries(urgencyLevels.map((item) => [item.value, item.label])) as Record<string, string>;
export const requiredConditionLabels = Object.fromEntries(requiredConditions.map((item) => [item.value, item.label])) as Record<string, string>;
export const availabilityStatusLabels = Object.fromEntries(availabilityStatuses.map((item) => [item.value, item.label])) as Record<string, string>;
export const responseItemConditionLabels = Object.fromEntries(responseItemConditions.map((item) => [item.value, item.label])) as Record<string, string>;

export const requestStatusLabels: Record<string, string> = {
  draft: "مسودة",
  pending_review: "تحت المراجعة",
  published: "منشور",
  receiving_responses: "يستقبل عروضًا",
  matched: "تم اختيار عرض",
  fulfilled: "تم التنفيذ",
  expired: "منتهي",
  rejected: "مرفوض",
  cancelled: "ملغي",
  archived: "مؤرشف",
};

export const responseStatusLabels: Record<string, string> = {
  submitted: "تم الإرسال",
  viewed: "تمت المشاهدة",
  shortlisted: "في القائمة المختصرة",
  accepted: "مقبول مبدئيًا",
  rejected: "مرفوض",
  withdrawn: "تم سحبه",
};
