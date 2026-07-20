import type { EquipmentBrand, EquipmentCategory, EquipmentGovernorate } from "@/features/equipment/types";

export type RequestMedia = {
  id: string;
  storage_path: string;
  bucket_name: string;
  media_kind: string;
  visibility: "public" | "private";
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  sort_order: number;
  publicUrl?: string | null;
  signedUrl?: string | null;
};

export type WantedRequestCardData = {
  id: string;
  slug: string;
  title_ar: string;
  request_type: string;
  equipment_model: string | null;
  part_name: string | null;
  urgency: string;
  governorate_id: string;
  delivery_location: string;
  status: string;
  response_count: number;
  published_at: string | null;
  created_at: string;
  required_delivery_date: string | null;
  owner_verification_status: string;
  category: { id: string; name_ar: string; slug: string } | null;
  brand: { id: string; name: string; name_ar: string | null; slug: string } | null;
  governorate: { id: string; name_ar: string } | null;
  media: RequestMedia[];
};

export type WantedRequestDetailsData = WantedRequestCardData & {
  owner_id: string;
  manufacturing_year: number | null;
  part_number: string | null;
  alternative_part_number: string | null;
  required_condition: string;
  quantity: number;
  description_ar: string;
  budget_min: number | null;
  budget_max: number | null;
  currency: string;
  installation_required: boolean;
  delivery_required: boolean;
  owner_display_name: string;
  view_count: number;
  expires_at: string | null;
  updated_at: string;
};

export type RequestResponseData = {
  id: string;
  request_id: string;
  responder_id: string;
  responder_display_name: string;
  responder_verification_status: string;
  message: string;
  availability_status: string;
  proposed_price: number | null;
  currency: string;
  delivery_time: string;
  item_condition: string;
  warranty_information: string | null;
  installation_available: boolean;
  delivery_available: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  attachments: RequestMedia[];
  request?: { id: string; slug: string; title_ar: string; owner_id: string } | null;
};

export type WantedRequestFormOptions = {
  categories: EquipmentCategory[];
  brands: EquipmentBrand[];
  governorates: EquipmentGovernorate[];
};

export type WantedRequestFormValues = {
  titleAr: string;
  requestType: string;
  categoryId: string;
  brandId: string;
  equipmentModel: string;
  manufacturingYear: string;
  serialNumber: string;
  partName: string;
  partNumber: string;
  alternativePartNumber: string;
  requiredCondition: string;
  quantity: string;
  descriptionAr: string;
  urgency: string;
  requiredDeliveryDate: string;
  budgetMin: string;
  budgetMax: string;
  currency: string;
  governorateId: string;
  deliveryLocation: string;
  installationRequired: boolean;
  deliveryRequired: boolean;
};
