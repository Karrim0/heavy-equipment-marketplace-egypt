import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { sanitizeSearchTerm } from "./utils";
import { isDemoModeEnabled } from "@/lib/config/demo";
import type {
  EquipmentBrand,
  EquipmentCardData,
  EquipmentCategory,
  EquipmentDetailsData,
  EquipmentFormOptions,
  EquipmentFormValues,
  EquipmentImage,
} from "./types";

const cardSelect = `
  id,slug,title_ar,condition,transaction_type,price,currency,price_visibility,is_negotiable,
  manufacturing_year,operating_hours,city_or_area,is_featured,seller_verification_status,created_at,
  category:categories!equipment_listings_category_id_fkey(id,name_ar,slug),
  brand:brands(id,name,name_ar,slug),
  governorate:governorates(id,name_ar),
  images:equipment_images(id,storage_path,alt_text,sort_order,is_cover)
`;

const detailSelect = `
  ${cardSelect},seller_id,model,usage_status,country_of_origin,location_description,description_ar,
  engine_type,engine_power,fuel_type,capacity,included_attachments,maintenance_history,
  availability_status,video_url,seller_display_name,view_count,interest_count,status,updated_at,
  subcategory:categories!equipment_listings_subcategory_id_fkey(id,name_ar,slug)
`;

function sortImages(images: EquipmentImage[] | null | undefined) {
  return [...(images ?? [])].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order);
}

function normalizeCard<T extends EquipmentCardData>(item: T): T {
  return { ...item, images: sortImages(item.images) };
}

export type MarketplaceQuery = {
  q?: string;
  category?: string;
  brand?: string;
  condition?: string;
  governorate?: string;
  transaction?: string;
  minPrice?: string;
  maxPrice?: string;
  minYear?: string;
  maxYear?: string;
  minHours?: string;
  maxHours?: string;
  verified?: string;
  featured?: string;
  sort?: string;
  view?: string;
  page?: string;
};

export async function getEquipmentFormOptions(): Promise<EquipmentFormOptions> {
  const supabase = await createClient();
  const [{ data: categories }, { data: brands }, { data: governorates }] = await Promise.all([
    supabase.from("categories").select("id,parent_id,slug,name_ar").eq("is_active", true).order("sort_order"),
    supabase.from("brands").select("id,name,name_ar,slug").eq("is_active", true).order("sort_order"),
    supabase.from("governorates").select("id,name_ar").eq("is_active", true).order("sort_order"),
  ]);
  return {
    categories: (categories ?? []) as EquipmentCategory[],
    brands: (brands ?? []) as EquipmentBrand[],
    governorates: governorates ?? [],
  };
}

export async function getMarketplaceData(params: MarketplaceQuery) {
  const supabase = await createClient();
  const page = Math.min(10000, Math.max(1, Number(params.page) || 1));
  const pageSize = 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("equipment_listings")
    .select(cardSelect, { count: "exact" })
    .eq("status", "approved");

  if (!isDemoModeEnabled) query = query.eq("is_demo", false);

  const q = sanitizeSearchTerm(params.q ?? "");
  if (q) query = query.or(`title_ar.ilike.%${q}%,description_ar.ilike.%${q}%,model.ilike.%${q}%`);

  if (params.category) {
    const { data: category } = await supabase.from("categories").select("id,parent_id").eq("slug", params.category).maybeSingle();
    if (category) {
      query = category.parent_id
        ? query.eq("subcategory_id", category.id)
        : query.or(`category_id.eq.${category.id},subcategory_id.eq.${category.id}`);
    }
  }
  if (params.brand) {
    const { data: brand } = await supabase.from("brands").select("id").eq("slug", params.brand).maybeSingle();
    if (brand) query = query.eq("brand_id", brand.id);
  }
  if (params.condition) query = query.eq("condition", params.condition);
  if (params.governorate) query = query.eq("governorate_id", params.governorate);
  if (params.transaction) query = query.eq("transaction_type", params.transaction);
  if (params.verified === "1") query = query.eq("seller_verification_status", "verified");
  if (params.featured === "1") query = query.eq("is_featured", true);
  const minPrice = Number(params.minPrice);
  const maxPrice = Number(params.maxPrice);
  const minYear = Number(params.minYear);
  const maxYear = Number(params.maxYear);
  const minHours = Number(params.minHours);
  const maxHours = Number(params.maxHours);
  if (params.minPrice && Number.isFinite(minPrice)) query = query.gte("price", minPrice);
  if (params.maxPrice && Number.isFinite(maxPrice)) query = query.lte("price", maxPrice);
  if (params.minYear && Number.isFinite(minYear)) query = query.gte("manufacturing_year", minYear);
  if (params.maxYear && Number.isFinite(maxYear)) query = query.lte("manufacturing_year", maxYear);
  if (params.minHours && Number.isFinite(minHours)) query = query.gte("operating_hours", minHours);
  if (params.maxHours && Number.isFinite(maxHours)) query = query.lte("operating_hours", maxHours);

  switch (params.sort) {
    case "price_asc": query = query.order("price", { ascending: true, nullsFirst: false }); break;
    case "price_desc": query = query.order("price", { ascending: false, nullsFirst: false }); break;
    case "views": query = query.order("view_count", { ascending: false }); break;
    case "oldest": query = query.order("published_at", { ascending: true }); break;
    default: query = query.order("is_featured", { ascending: false }).order("published_at", { ascending: false });
  }

  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error(`تعذر تحميل سوق المعدات: ${error.message}`);
  const listings = ((data ?? []) as unknown as EquipmentCardData[]).map(normalizeCard);
  return { listings, count: count ?? 0, page, pageSize, totalPages: Math.max(1, Math.ceil((count ?? 0) / pageSize)) };
}

export async function getEquipmentBySlug(slug: string) {
  const supabase = await createClient();
  let query = supabase
    .from("equipment_listings")
    .select(detailSelect)
    .eq("slug", slug)
    .eq("status", "approved");

  if (!isDemoModeEnabled) query = query.eq("is_demo", false);

  const { data, error } = await query.maybeSingle();
  if (error || !data) notFound();
  const listing = data as unknown as EquipmentDetailsData;
  return { ...listing, images: sortImages(listing.images) };
}

export async function getRelatedEquipment(listing: EquipmentDetailsData) {
  const supabase = await createClient();
  let query = supabase
    .from("equipment_listings")
    .select(cardSelect)
    .eq("status", "approved")
    .eq("category_id", (listing.category as { id?: string } | null)?.id ?? "00000000-0000-0000-0000-000000000000")
    .neq("id", listing.id);

  if (!isDemoModeEnabled) query = query.eq("is_demo", false);

  const { data } = await query
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(4);
  return ((data ?? []) as unknown as EquipmentCardData[]).map(normalizeCard);
}

export async function getOwnerEquipmentListings() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("equipment_listings")
    .select(`${cardSelect},status,updated_at,view_count,interest_count`)
    .eq("seller_id", user.id)
    .order("updated_at", { ascending: false });
  if (error) throw new Error("تعذر تحميل إعلاناتك");
  return ((data ?? []) as unknown as Array<EquipmentCardData & { status: string; updated_at: string; view_count: number; interest_count: number }>).map(normalizeCard);
}

export async function getOwnerEquipmentListing(id: string) {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data, error }, { data: privateData }, { data: reviews }] = await Promise.all([
    supabase.from("equipment_listings").select(detailSelect).eq("id", id).eq("seller_id", user.id).maybeSingle(),
    supabase.from("equipment_listing_private").select("serial_number,internal_owner_note").eq("listing_id", id).maybeSingle(),
    supabase.from("equipment_listing_reviews").select("decision,reason,created_at").eq("listing_id", id).order("created_at", { ascending: false }).limit(5),
  ]);
  if (error || !data) notFound();
  const listing = data as unknown as EquipmentDetailsData;
  return { ...listing, images: sortImages(listing.images), serialNumber: privateData?.serial_number ?? "", reviews: reviews ?? [] };
}

export async function getEquipmentFormValues(id: string): Promise<{ values: EquipmentFormValues; images: EquipmentImage[]; status: string }> {
  const listing = await getOwnerEquipmentListing(id);
  return {
    status: listing.status,
    images: listing.images,
    values: {
      titleAr: listing.title_ar,
      categoryId: (listing.category as { id?: string } | null)?.id ?? "",
      subcategoryId: (listing.subcategory as { id?: string } | null)?.id ?? "",
      brandId: (listing.brand as { id?: string } | null)?.id ?? "",
      model: listing.model ?? "",
      manufacturingYear: listing.manufacturing_year?.toString() ?? "",
      condition: listing.condition,
      usageStatus: listing.usage_status ?? "",
      operatingHours: listing.operating_hours?.toString() ?? "",
      countryOfOrigin: listing.country_of_origin ?? "",
      serialNumber: listing.serialNumber,
      price: listing.price?.toString() ?? "",
      currency: listing.currency,
      priceVisibility: listing.price_visibility,
      isNegotiable: listing.is_negotiable,
      transactionType: listing.transaction_type,
      governorateId: (listing.governorate as { id?: string } | null)?.id ?? "",
      cityOrArea: listing.city_or_area,
      locationDescription: listing.location_description ?? "",
      descriptionAr: listing.description_ar,
      engineType: listing.engine_type ?? "",
      enginePower: listing.engine_power ?? "",
      fuelType: listing.fuel_type ?? "",
      capacity: listing.capacity ?? "",
      includedAttachments: listing.included_attachments ?? "",
      maintenanceHistory: listing.maintenance_history ?? "",
      availabilityStatus: listing.availability_status,
      videoUrl: listing.video_url ?? "",
    },
  };
}

export async function getAdminEquipmentQueue(status = "pending_review") {
  const allowedStatuses = new Set(["draft", "pending_review", "approved", "rejected", "paused", "sold", "expired", "archived"]);
  const safeStatus = allowedStatuses.has(status) ? status : "pending_review";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("equipment_listings")
    .select(`${cardSelect},status,updated_at,seller_display_name,view_count`)
    .eq("status", safeStatus)
    .order("updated_at", { ascending: true });
  if (error) throw new Error("تعذر تحميل قائمة المراجعة");
  return ((data ?? []) as unknown as Array<EquipmentCardData & { status: string; updated_at: string; seller_display_name: string; view_count: number }>).map(normalizeCard);
}

export async function getAdminEquipmentListing(id: string) {
  const supabase = await createClient();
  const [{ data, error }, { data: privateData }, { data: reviews }] = await Promise.all([
    supabase.from("equipment_listings").select(detailSelect).eq("id", id).maybeSingle(),
    supabase.from("equipment_listing_private").select("serial_number,internal_owner_note").eq("listing_id", id).maybeSingle(),
    supabase.from("equipment_listing_reviews").select("decision,reason,created_at,reviewer_id").eq("listing_id", id).order("created_at", { ascending: false }),
  ]);
  if (error || !data) notFound();
  const listing = data as unknown as EquipmentDetailsData;
  return { ...listing, images: sortImages(listing.images), serialNumber: privateData?.serial_number ?? "", reviews: reviews ?? [] };
}
