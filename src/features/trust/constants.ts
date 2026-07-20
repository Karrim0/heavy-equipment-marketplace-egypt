export const leadStatusLabels: Record<string, string> = {
  submitted: "جديد",
  under_review: "تحت المراجعة",
  assigned: "تم التعيين",
  approved: "مقبول",
  rejected: "مرفوض",
  contact_released: "تم تبادل التواصل",
  closed: "مغلق",
  cancelled: "ملغي",
};

export const reportReasonLabels: Record<string, string> = {
  incorrect_information: "معلومات غير صحيحة",
  duplicate: "إعلان أو طلب مكرر",
  misleading_price: "سعر مضلل",
  suspicious_content: "محتوى مشبوه",
  fraud_attempt: "محاولة احتيال",
  contact_violation: "بيانات تواصل مخالفة",
  unavailable: "المعدة أو الطلب غير متاح",
  other: "سبب آخر",
};

export const reportStatusLabels: Record<string, string> = {
  open: "مفتوح",
  under_review: "تحت المراجعة",
  resolved: "تم الحل",
  dismissed: "مرفوض",
};

export const verificationStatusLabels: Record<string, string> = {
  unverified: "غير موثق",
  pending: "تحت المراجعة",
  verified: "موثق",
  rejected: "مرفوض",
  suspended: "موقوف",
  approved: "مقبول",
  cancelled: "ملغي",
};

export const verificationTypeLabels: Record<string, string> = {
  individual: "توثيق فرد",
  company: "توثيق شركة",
  supplier: "توثيق مورد",
};
