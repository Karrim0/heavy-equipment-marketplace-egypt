import type { EquipmentCardData } from "@/features/equipment/types";
import type { WantedRequestCardData } from "@/features/requests/types";

export type TrustTargetType = "listing" | "wanted_request" | "request_response";

export type LeadData = {
  id: string;
  requester_id: string;
  target_owner_id: string;
  listing_id: string | null;
  wanted_request_id: string | null;
  request_response_id: string | null;
  message: string;
  status: string;
  admin_note: string | null;
  assigned_to: string | null;
  contact_released_at: string | null;
  created_at: string;
  updated_at: string;
  listing: { id: string; slug: string; title_ar: string } | null;
  wanted_request: { id: string; slug: string; title_ar: string } | null;
  response: { id: string; request_id: string; responder_display_name: string; request: { id: string; title_ar: string } | null } | null;
  requester: { full_name: string } | null;
  target_owner: { full_name: string } | null;
  contact?: LeadContact | null;
};

export type LeadContact = {
  full_name: string;
  phone: string | null;
  whatsapp_number: string | null;
  email: string | null;
  party_role: string;
};

export type NotificationData = {
  id: string;
  notification_type: string;
  title: string;
  body: string;
  href: string | null;
  read_at: string | null;
  created_at: string;
};

export type ReportData = {
  id: string;
  reporter_id: string;
  listing_id: string | null;
  wanted_request_id: string | null;
  request_response_id: string | null;
  reason: string;
  details: string | null;
  status: string;
  admin_note: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
  listing: { id: string; slug: string; title_ar: string } | null;
  wanted_request: { id: string; slug: string; title_ar: string } | null;
  response: { id: string; responder_display_name: string; request: { id: string; title_ar: string } | null } | null;
  reporter: { full_name: string } | null;
};

export type VerificationRequestData = {
  id: string;
  requester_id: string;
  company_id: string | null;
  request_type: string;
  status: string;
  document_paths: string[];
  user_note: string | null;
  admin_note: string | null;
  rejection_reason: string | null;
  applicant_display_name: string | null;
  reviewed_at: string | null;
  created_at: string;
  requester: { full_name: string; phone: string | null } | null;
  company: { name: string } | null;
  documentUrls?: Array<{ path: string; signedUrl: string | null }>;
};

export type SavedItemsData = {
  listings: EquipmentCardData[];
  requests: WantedRequestCardData[];
};

export type AuditLogData = {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  actor: { full_name: string } | null;
};
