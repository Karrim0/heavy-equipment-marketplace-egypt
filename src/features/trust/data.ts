import type { SupabaseClient } from "@supabase/supabase-js";
import { getCurrentUser, requireUser } from "@/lib/auth/current-user";
import { requireAdmin } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";
import type { EquipmentCardData, EquipmentImage } from "@/features/equipment/types";
import type { RequestMedia, WantedRequestCardData } from "@/features/requests/types";
import { getRequestPublicMediaUrl } from "@/features/requests/utils";
import type {
  AuditLogData,
  LeadContact,
  LeadData,
  NotificationData,
  ReportData,
  SavedItemsData,
  VerificationRequestData,
} from "./types";

const listingCardSelect = `
  id,slug,title_ar,condition,transaction_type,price,currency,price_visibility,is_negotiable,
  manufacturing_year,operating_hours,city_or_area,is_featured,seller_verification_status,created_at,
  category:categories!equipment_listings_category_id_fkey(id,name_ar,slug),
  brand:brands(id,name,name_ar,slug),
  governorate:governorates(id,name_ar),
  images:equipment_images(id,storage_path,alt_text,sort_order,is_cover)
`;

const requestCardSelect = `
  id,slug,title_ar,request_type,equipment_model,part_name,urgency,governorate_id,delivery_location,
  status,response_count,published_at,created_at,required_delivery_date,owner_verification_status,
  category:categories!wanted_requests_category_id_fkey(id,name_ar,slug),
  brand:brands(id,name,name_ar,slug),
  governorate:governorates(id,name_ar),
  media:wanted_request_media(id,storage_path,bucket_name,media_kind,visibility,file_name,mime_type,file_size_bytes,sort_order)
`;

const leadSelect = `
  id,requester_id,target_owner_id,listing_id,wanted_request_id,request_response_id,message,status,
  admin_note,assigned_to,contact_released_at,created_at,updated_at,
  listing:equipment_listings(id,slug,title_ar),
  wanted_request:wanted_requests(id,slug,title_ar),
  response:request_responses(id,request_id,responder_display_name,request:wanted_requests(id,title_ar))
`;

const reportSelect = `
  id,reporter_id,listing_id,wanted_request_id,request_response_id,reason,details,status,
  admin_note,assigned_to,created_at,updated_at,
  listing:equipment_listings(id,slug,title_ar),
  wanted_request:wanted_requests(id,slug,title_ar),
  response:request_responses(id,responder_display_name,request:wanted_requests(id,title_ar))
`;

function sortImages(images: EquipmentImage[] | null | undefined) {
  return [...(images ?? [])].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order);
}

async function hydrateRequestMedia(supabase: SupabaseClient, media: RequestMedia[] | null | undefined) {
  return [...(media ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((item) => ({
      ...item,
      publicUrl: item.visibility === "public" ? getRequestPublicMediaUrl(item.storage_path, item.bucket_name) : null,
    }));
}

async function profileMap(supabase: SupabaseClient, ids: string[]) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return new Map<string, { full_name: string; phone: string | null }>();
  const { data } = await supabase.from("profiles").select("id,full_name,phone").in("id", unique);
  return new Map((data ?? []).map((item) => [item.id, { full_name: item.full_name, phone: item.phone }]));
}

export async function getViewerTrustState(targetType: "listing" | "wanted_request", targetId: string) {
  const user = await getCurrentUser();
  if (!user) return { authenticated: false, saved: false, hasOpenLead: false, hasOpenReport: false };
  const supabase = await createClient();
  const saveQuery = targetType === "listing"
    ? supabase.from("saved_listings").select("listing_id").eq("user_id", user.id).eq("listing_id", targetId).maybeSingle()
    : supabase.from("saved_requests").select("request_id").eq("user_id", user.id).eq("request_id", targetId).maybeSingle();
  const leadQuery = supabase
    .from("interest_requests")
    .select("id")
    .eq("requester_id", user.id)
    .eq(targetType === "listing" ? "listing_id" : "wanted_request_id", targetId)
    .not("status", "in", "(rejected,closed,cancelled)")
    .maybeSingle();
  const reportQuery = supabase
    .from("reports")
    .select("id")
    .eq("reporter_id", user.id)
    .eq(targetType === "listing" ? "listing_id" : "wanted_request_id", targetId)
    .in("status", ["open", "under_review"])
    .maybeSingle();
  const [{ data: saved }, { data: lead }, { data: report }] = await Promise.all([saveQuery, leadQuery, reportQuery]);
  return { authenticated: true, saved: Boolean(saved), hasOpenLead: Boolean(lead), hasOpenReport: Boolean(report) };
}

export async function getUserLeads(): Promise<LeadData[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("interest_requests")
    .select(leadSelect)
    .or(`requester_id.eq.${user.id},target_owner_id.eq.${user.id}`)
    .order("created_at", { ascending: false });
  if (error) throw new Error("تعذر تحميل طلبات التواصل");
  const raw = (data ?? []) as unknown as LeadData[];
  const names = await profileMap(supabase, raw.flatMap((lead) => [lead.requester_id, lead.target_owner_id]));
  return Promise.all(raw.map(async (lead) => {
    let contact: LeadContact | null = null;
    if (lead.contact_released_at && ["contact_released", "closed"].includes(lead.status)) {
      const { data: contactRows } = await supabase.rpc("get_lead_contact", { target_interest_id: lead.id });
      contact = ((contactRows ?? [])[0] as LeadContact | undefined) ?? null;
    }
    return {
      ...lead,
      requester: names.get(lead.requester_id) ?? null,
      target_owner: names.get(lead.target_owner_id) ?? null,
      contact,
    };
  }));
}

export async function getSavedItems(): Promise<SavedItemsData> {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: listingRows, error: listingError }, { data: requestRows, error: requestError }] = await Promise.all([
    supabase.from("saved_listings").select(`created_at,listing:equipment_listings(${listingCardSelect})`).eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("saved_requests").select(`created_at,request:wanted_requests(${requestCardSelect})`).eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);
  if (listingError || requestError) throw new Error("تعذر تحميل العناصر المحفوظة");
  const listings = (listingRows ?? [])
    .map((row) => row.listing as unknown as EquipmentCardData | null)
    .filter((item): item is EquipmentCardData => Boolean(item))
    .map((item) => ({ ...item, images: sortImages(item.images) }));
  const requests = await Promise.all((requestRows ?? [])
    .map((row) => row.request as unknown as WantedRequestCardData | null)
    .filter((item): item is WantedRequestCardData => Boolean(item))
    .map(async (item) => ({ ...item, media: await hydrateRequestMedia(supabase, item.media) })));
  return { listings, requests };
}

export async function getNotifications(limit?: number): Promise<NotificationData[]> {
  const user = await requireUser();
  const supabase = await createClient();
  let query = supabase.from("notifications").select("id,notification_type,title,body,href,read_at,created_at").eq("user_id", user.id).order("created_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw new Error("تعذر تحميل الإشعارات");
  return (data ?? []) as NotificationData[];
}

export async function getNotificationHeaderData() {
  const user = await getCurrentUser();
  if (!user) return { notifications: [] as NotificationData[], unreadCount: 0 };
  const supabase = await createClient();
  const [{ data }, { count }] = await Promise.all([
    supabase.from("notifications").select("id,notification_type,title,body,href,read_at,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).is("read_at", null),
  ]);
  return { notifications: (data ?? []) as NotificationData[], unreadCount: count ?? 0 };
}

export async function getUserReports(): Promise<ReportData[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("reports").select(reportSelect).eq("reporter_id", user.id).order("created_at", { ascending: false });
  if (error) throw new Error("تعذر تحميل البلاغات");
  const rows = (data ?? []) as unknown as ReportData[];
  const names = await profileMap(supabase, [user.id]);
  return rows.map((report) => ({ ...report, reporter: names.get(report.reporter_id) ?? null }));
}

export async function getVerificationOverview() {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: profile }, { data: company }, { data: requests }] = await Promise.all([
    supabase.from("profiles").select("full_name,verification_status,company_id").eq("id", user.id).maybeSingle(),
    supabase.from("companies").select("id,name,verification_status").eq("owner_id", user.id).maybeSingle(),
    supabase.from("verification_requests").select("id,requester_id,company_id,request_type,status,document_paths,user_note,admin_note,rejection_reason,applicant_display_name,reviewed_at,created_at").eq("requester_id", user.id).order("created_at", { ascending: false }),
  ]);
  return { profile, company, requests: (requests ?? []) as VerificationRequestData[] };
}

export async function getAdminLeads(): Promise<LeadData[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("interest_requests").select(leadSelect).order("created_at", { ascending: false }).limit(250);
  if (error) throw new Error("تعذر تحميل العملاء المحتملين");
  const rows = (data ?? []) as unknown as LeadData[];
  const names = await profileMap(supabase, rows.flatMap((lead) => [lead.requester_id, lead.target_owner_id]));
  return rows.map((lead) => ({ ...lead, requester: names.get(lead.requester_id) ?? null, target_owner: names.get(lead.target_owner_id) ?? null }));
}

export async function getAdminReports(): Promise<ReportData[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("reports").select(reportSelect).order("created_at", { ascending: false }).limit(250);
  if (error) throw new Error("تعذر تحميل البلاغات");
  const rows = (data ?? []) as unknown as ReportData[];
  const names = await profileMap(supabase, rows.map((report) => report.reporter_id));
  return rows.map((report) => ({ ...report, reporter: names.get(report.reporter_id) ?? null }));
}

export async function getAdminVerificationRequests(): Promise<VerificationRequestData[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("verification_requests")
    .select("id,requester_id,company_id,request_type,status,document_paths,user_note,admin_note,rejection_reason,applicant_display_name,reviewed_at,created_at,company:companies(name)")
    .order("created_at", { ascending: false })
    .limit(250);
  if (error) throw new Error("تعذر تحميل طلبات التوثيق");
  const rows = (data ?? []) as unknown as VerificationRequestData[];
  const names = await profileMap(supabase, rows.map((request) => request.requester_id));
  return Promise.all(rows.map(async (request) => {
    const documentUrls = await Promise.all((request.document_paths ?? []).map(async (path) => {
      const { data: signed } = await supabase.storage.from("verification-documents").createSignedUrl(path, 1800);
      return { path, signedUrl: signed?.signedUrl ?? null };
    }));
    return { ...request, requester: names.get(request.requester_id) ?? null, documentUrls };
  }));
}

export async function getAuditLogs(): Promise<AuditLogData[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("audit_logs").select("id,actor_id,action,entity_type,entity_id,metadata,created_at").order("created_at", { ascending: false }).limit(300);
  if (error) throw new Error("تعذر تحميل سجل التدقيق");
  const rows = (data ?? []) as unknown as AuditLogData[];
  const names = await profileMap(supabase, rows.map((item) => item.actor_id ?? ""));
  return rows.map((item) => ({ ...item, actor: item.actor_id ? names.get(item.actor_id) ?? null : null }));
}

export type AdminUserData = {
  id: string;
  full_name: string;
  account_type: string;
  phone: string | null;
  verification_status: string;
  account_status: string;
  suspension_reason: string | null;
  created_at: string;
  roles: string[];
};

export async function getAdminUsers(): Promise<AdminUserData[]> {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: profiles, error }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,account_type,phone,verification_status,account_status,suspension_reason,created_at").order("created_at", { ascending: false }).limit(500),
    supabase.from("user_roles").select("user_id,role"),
  ]);
  if (error) throw new Error("تعذر تحميل المستخدمين");
  const rolesByUser = new Map<string, string[]>();
  for (const item of roles ?? []) rolesByUser.set(item.user_id, [...(rolesByUser.get(item.user_id) ?? []), item.role]);
  return (profiles ?? []).map((profile) => ({ ...profile, roles: rolesByUser.get(profile.id) ?? [] })) as AdminUserData[];
}
