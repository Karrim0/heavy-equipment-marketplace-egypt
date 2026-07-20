export function createWantedRequestSlug(title: string, id: string) {
  const clean = title
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);
  return `${clean || "request"}-${id.slice(0, 8)}`;
}

export function getRequestPublicMediaUrl(path?: string | null, bucket = "wanted-request-images") {
  if (!path) return null;
  if (path.startsWith("/") || /^https?:\/\//i.test(path)) return path;
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `${baseUrl}/storage/v1/object/public/${bucket}/${encodedPath}`;
}

export function formatRequestBudget(min: number | null, max: number | null, currency: string) {
  if (min === null && max === null) return "الميزانية غير محددة";
  const formatter = new Intl.NumberFormat("ar-EG", { style: "currency", currency, maximumFractionDigits: 0 });
  if (min !== null && max !== null) return `${formatter.format(min)} – ${formatter.format(max)}`;
  if (min !== null) return `من ${formatter.format(min)}`;
  return `حتى ${formatter.format(max as number)}`;
}

export function formatRequestDate(value: string | null) {
  if (!value) return "غير محدد";
  return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(value));
}

export function sanitizeRequestSearch(value: string) {
  return value.replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

export function containsContactDetails(value: string) {
  const email = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
  const phone = /(?:\+?\d[\s().-]*){10,14}/;
  const whatsapp = /\b(?:whats?app|واتس(?:اب)?|واتساب)\b/i;
  return email.test(value) || phone.test(value) || whatsapp.test(value);
}
