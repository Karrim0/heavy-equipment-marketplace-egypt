import { notFound } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getEquipmentFormOptions } from "@/features/equipment/data";
import { requireUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import type {
  RequestMedia,
  RequestResponseData,
  WantedRequestCardData,
  WantedRequestDetailsData,
  WantedRequestFormOptions,
  WantedRequestFormValues,
} from "./types";
import { getRequestPublicMediaUrl, sanitizeRequestSearch } from "./utils";
import { isDemoModeEnabled } from "@/lib/config/demo";

const cardSelect = `
  id,slug,title_ar,request_type,equipment_model,part_name,urgency,governorate_id,delivery_location,
  status,response_count,published_at,created_at,required_delivery_date,owner_verification_status,
  category:categories!wanted_requests_category_id_fkey(id,name_ar,slug),
  brand:brands(id,name,name_ar,slug),
  governorate:governorates(id,name_ar),
  media:wanted_request_media(id,storage_path,bucket_name,media_kind,visibility,file_name,mime_type,file_size_bytes,sort_order)
`;

const detailSelect = `
  ${cardSelect},owner_id,manufacturing_year,part_number,alternative_part_number,required_condition,
  quantity,description_ar,budget_min,budget_max,currency,installation_required,delivery_required,
  owner_display_name,view_count,expires_at,updated_at
`;

const responseSelect = `
  id,request_id,responder_id,responder_display_name,responder_verification_status,message,
  availability_status,proposed_price,currency,delivery_time,item_condition,warranty_information,
  installation_available,delivery_available,status,created_at,updated_at,
  attachments:response_attachments(id,storage_path,bucket_name,media_kind,visibility,file_name,mime_type,file_size_bytes,sort_order)
`;

function sortMedia(media: RequestMedia[] | null | undefined) {
  return [...(media ?? [])].sort((a, b) => a.sort_order - b.sort_order);
}

async function hydrateMediaUrls(supabase: SupabaseClient, media: RequestMedia[] | null | undefined) {
  const sorted = sortMedia(media);
  return Promise.all(sorted.map(async (item) => {
    if (item.bucket_name === "wanted-request-images") {
      return { ...item, publicUrl: getRequestPublicMediaUrl(item.storage_path, item.bucket_name) };
    }
    const { data } = await supabase.storage.from(item.bucket_name).createSignedUrl(item.storage_path, 3600);
    return { ...item, signedUrl: data?.signedUrl ?? null };
  }));
}

async function normalizeCard<T extends WantedRequestCardData>(supabase: SupabaseClient, item: T): Promise<T> {
  return { ...item, media: await hydrateMediaUrls(supabase, item.media) } as T;
}

export type WantedRequestsQuery = {
  q?: string;
  type?: string;
  category?: string;
  brand?: string;
  governorate?: string;
  urgency?: string;
  status?: string;
  withImages?: string;
  sort?: string;
  page?: string;
};

export async function getWantedRequestFormOptions(): Promise<WantedRequestFormOptions> {
  return getEquipmentFormOptions();
}

export async function getWantedRequestsData(params: WantedRequestsQuery) {
  const supabase = await createClient();
  const page = Math.min(10000, Math.max(1, Number(params.page) || 1));
  const pageSize = 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let query = supabase
    .from("wanted_requests")
    .select(cardSelect, { count: "exact" })
    .in("status", ["published", "receiving_responses"]);

  if (!isDemoModeEnabled) query = query.eq("is_demo", false);

  const q = sanitizeRequestSearch(params.q ?? "");
  if (q) query = query.or(`title_ar.ilike.%${q}%,description_ar.ilike.%${q}%,part_name.ilike.%${q}%,part_number.ilike.%${q}%,equipment_model.ilike.%${q}%`);
  if (params.type) query = query.eq("request_type", params.type);
  if (params.brand) {
    const { data: brand } = await supabase.from("brands").select("id").eq("slug", params.brand).maybeSingle();
    if (brand?.id) query = query.eq("brand_id", brand.id);
  }
  if (params.category) {
    const { data: category } = await supabase.from("categories").select("id").eq("slug", params.category).maybeSingle();
    if (category?.id) query = query.eq("category_id", category.id);
  }
  if (params.governorate) query = query.eq("governorate_id", params.governorate);
  if (params.urgency) query = query.eq("urgency", params.urgency);
  if (params.withImages === "1") query = query.eq("has_public_media", true);

  if (params.sort === "urgent") {
    query = query.order("urgency_rank", { ascending: false }).order("published_at", { ascending: false });
  } else if (params.sort === "responses") {
    query = query.order("response_count", { ascending: false }).order("published_at", { ascending: false });
  } else {
    query = query.order("published_at", { ascending: false }).order("created_at", { ascending: false });
  }

  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error("تعذر تحميل طلبات السوق");
  const normalized = await Promise.all(((data ?? []) as unknown as WantedRequestCardData[]).map((item) => normalizeCard(supabase, item)));
  return { requests: normalized, count: count ?? 0, page, pageSize, pages: Math.max(1, Math.ceil((count ?? 0) / pageSize)) };
}

export async function getWantedRequestBySlug(slug: string) {
  const supabase = await createClient();
  let query = supabase
    .from("wanted_requests")
    .select(detailSelect)
    .eq("slug", slug)
    .in("status", ["published", "receiving_responses", "matched", "fulfilled"]);

  if (!isDemoModeEnabled) query = query.eq("is_demo", false);

  const { data, error } = await query.maybeSingle();
  if (error || !data) notFound();
  const request = data as unknown as WantedRequestDetailsData;
  return { ...request, media: await hydrateMediaUrls(supabase, request.media) };
}

export async function getRelatedWantedRequests(request: WantedRequestDetailsData) {
  const supabase = await createClient();
  let query = supabase
    .from("wanted_requests")
    .select(cardSelect)
    .in("status", ["published", "receiving_responses"])
    .eq("category_id", request.category?.id ?? "00000000-0000-0000-0000-000000000000")
    .neq("id", request.id);

  if (!isDemoModeEnabled) query = query.eq("is_demo", false);

  const { data } = await query
    .order("published_at", { ascending: false })
    .limit(4);
  return Promise.all(((data ?? []) as unknown as WantedRequestCardData[]).map((item) => normalizeCard(supabase, item)));
}

export async function getOwnerWantedRequests() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wanted_requests")
    .select(`${cardSelect},updated_at,view_count`)
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });
  if (error) throw new Error("تعذر تحميل طلباتك");
  return Promise.all(((data ?? []) as unknown as Array<WantedRequestCardData & { updated_at: string; view_count: number }>).map((item) => normalizeCard(supabase, item)));
}

export async function getOwnerWantedRequest(id: string) {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data, error }, { data: privateData }, { data: reviews }, { data: responses }] = await Promise.all([
    supabase.from("wanted_requests").select(detailSelect).eq("id", id).eq("owner_id", user.id).maybeSingle(),
    supabase.from("wanted_request_private").select("serial_number,internal_owner_note").eq("request_id", id).maybeSingle(),
    supabase.from("wanted_request_reviews").select("decision,reason,created_at").eq("request_id", id).order("created_at", { ascending: false }).limit(10),
    supabase.from("request_responses").select(responseSelect).eq("request_id", id).order("created_at", { ascending: false }),
  ]);
  if (error || !data) notFound();
  const request = data as unknown as WantedRequestDetailsData;
  const normalizedResponses = await Promise.all(((responses ?? []) as unknown as RequestResponseData[]).map(async (response) => ({
    ...response,
    attachments: await hydrateMediaUrls(supabase, response.attachments),
  })));
  return {
    ...request,
    media: await hydrateMediaUrls(supabase, request.media),
    serialNumber: privateData?.serial_number ?? "",
    reviews: reviews ?? [],
    responses: normalizedResponses,
  };
}

export async function getWantedRequestFormValues(id: string): Promise<{
  values: WantedRequestFormValues;
  media: RequestMedia[];
  status: string;
}> {
  const request = await getOwnerWantedRequest(id);
  return {
    status: request.status,
    media: request.media,
    values: {
      titleAr: request.title_ar,
      requestType: request.request_type,
      categoryId: request.category?.id ?? "",
      brandId: request.brand?.id ?? "",
      equipmentModel: request.equipment_model ?? "",
      manufacturingYear: request.manufacturing_year?.toString() ?? "",
      serialNumber: request.serialNumber,
      partName: request.part_name ?? "",
      partNumber: request.part_number ?? "",
      alternativePartNumber: request.alternative_part_number ?? "",
      requiredCondition: request.required_condition,
      quantity: request.quantity.toString(),
      descriptionAr: request.description_ar,
      urgency: request.urgency,
      requiredDeliveryDate: request.required_delivery_date ?? "",
      budgetMin: request.budget_min?.toString() ?? "",
      budgetMax: request.budget_max?.toString() ?? "",
      currency: request.currency,
      governorateId: request.governorate?.id ?? "",
      deliveryLocation: request.delivery_location,
      installationRequired: request.installation_required,
      deliveryRequired: request.delivery_required,
    },
  };
}

export async function getSubmittedResponses() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("request_responses")
    .select(`${responseSelect},request:wanted_requests!request_responses_request_id_fkey(id,slug,title_ar,owner_id)`)
    .eq("responder_id", user.id)
    .order("updated_at", { ascending: false });
  if (error) throw new Error("تعذر تحميل العروض المرسلة");
  return Promise.all(((data ?? []) as unknown as RequestResponseData[]).map(async (response) => ({
    ...response,
    attachments: await hydrateMediaUrls(supabase, response.attachments),
  })));
}

export async function getAdminWantedRequestQueue(status = "pending_review") {
  const allowedStatuses = new Set(["draft", "pending_review", "published", "receiving_responses", "matched", "fulfilled", "expired", "rejected", "cancelled", "archived"]);
  const safeStatus = allowedStatuses.has(status) ? status : "pending_review";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wanted_requests")
    .select(`${cardSelect},updated_at,owner_display_name,view_count`)
    .eq("status", safeStatus)
    .order("updated_at", { ascending: true });
  if (error) throw new Error("تعذر تحميل قائمة مراجعة الطلبات");
  return Promise.all(((data ?? []) as unknown as Array<WantedRequestCardData & { updated_at: string; owner_display_name: string; view_count: number }>).map((item) => normalizeCard(supabase, item)));
}

export async function getAdminWantedRequest(id: string) {
  const supabase = await createClient();
  const [{ data, error }, { data: privateData }, { data: reviews }, { data: responses }] = await Promise.all([
    supabase.from("wanted_requests").select(detailSelect).eq("id", id).maybeSingle(),
    supabase.from("wanted_request_private").select("serial_number,internal_owner_note").eq("request_id", id).maybeSingle(),
    supabase.from("wanted_request_reviews").select("decision,reason,created_at,reviewer_id").eq("request_id", id).order("created_at", { ascending: false }),
    supabase.from("request_responses").select(responseSelect).eq("request_id", id).order("created_at", { ascending: false }),
  ]);
  if (error || !data) notFound();
  const request = data as unknown as WantedRequestDetailsData;
  return {
    ...request,
    media: await hydrateMediaUrls(supabase, request.media),
    serialNumber: privateData?.serial_number ?? "",
    reviews: reviews ?? [],
    responses: await Promise.all(((responses ?? []) as unknown as RequestResponseData[]).map(async (response) => ({
      ...response,
      attachments: await hydrateMediaUrls(supabase, response.attachments),
    }))),
  };
}
