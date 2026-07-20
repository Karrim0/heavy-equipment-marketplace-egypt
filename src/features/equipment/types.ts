export type EquipmentImage = {
  id: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
  is_cover: boolean;
};

export type EquipmentCategory = {
  id: string;
  parent_id: string | null;
  slug: string;
  name_ar: string;
};

export type EquipmentBrand = {
  id: string;
  name: string;
  name_ar: string | null;
  slug: string;
};

export type EquipmentGovernorate = { id: string; name_ar: string };

export type EquipmentCardData = {
  id: string;
  slug: string;
  title_ar: string;
  condition: string;
  transaction_type: string;
  price: number | null;
  currency: string;
  price_visibility: string;
  is_negotiable: boolean;
  manufacturing_year: number | null;
  operating_hours: number | null;
  city_or_area: string;
  is_featured: boolean;
  seller_verification_status: string;
  created_at: string;
  category: { id: string; name_ar: string; slug: string } | null;
  brand: { id: string; name: string; name_ar: string | null; slug: string } | null;
  governorate: { id: string; name_ar: string } | null;
  images: EquipmentImage[];
};

export type EquipmentDetailsData = EquipmentCardData & {
  seller_id: string;
  model: string | null;
  subcategory: { id: string; name_ar: string; slug: string } | null;
  usage_status: string | null;
  country_of_origin: string | null;
  location_description: string | null;
  description_ar: string;
  engine_type: string | null;
  engine_power: string | null;
  fuel_type: string | null;
  capacity: string | null;
  included_attachments: string | null;
  maintenance_history: string | null;
  availability_status: string;
  video_url: string | null;
  seller_display_name: string;
  view_count: number;
  interest_count: number;
  status: string;
  updated_at: string;
};

export type EquipmentFormOptions = {
  categories: EquipmentCategory[];
  brands: EquipmentBrand[];
  governorates: EquipmentGovernorate[];
};

export type EquipmentFormValues = {
  titleAr: string;
  categoryId: string;
  subcategoryId: string;
  brandId: string;
  model: string;
  manufacturingYear: string;
  condition: string;
  usageStatus: string;
  operatingHours: string;
  countryOfOrigin: string;
  serialNumber: string;
  price: string;
  currency: string;
  priceVisibility: string;
  isNegotiable: boolean;
  transactionType: string;
  governorateId: string;
  cityOrArea: string;
  locationDescription: string;
  descriptionAr: string;
  engineType: string;
  enginePower: string;
  fuelType: string;
  capacity: string;
  includedAttachments: string;
  maintenanceHistory: string;
  availabilityStatus: string;
  videoUrl: string;
};
