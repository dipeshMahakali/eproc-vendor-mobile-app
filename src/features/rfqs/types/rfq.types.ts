import type { PaginationMeta } from '@/services/api/api.types';

export type RfqFilterTab =
  | 'allRfq'
  | 'openRFQ'
  | 'appliedRFQ'
  | 'closeRFQ'
  | 'stoppedRFQ';

export type RfqSortBy =
  | 'id'
  | 'collective_rfq_number'
  | 'rfq_date'
  | 'quotation_deadline_date';

export type RfqSortDir = 'asc' | 'desc';

export type RfqStatusCode =
  | 'paused'
  | 'stopped'
  | 'applied'
  | 'closed'
  | 'late_entry_live'
  | 'live';

export interface RfqQuotationDeadline {
  date: string;
  formatted: string;
  is_nego_deadline: boolean;
  is_expired: boolean;
}

export interface RfqLateEntryDeadline {
  date: string;
  formatted: string;
  added_by: string | null;
  is_expired: boolean;
}

export interface RfqStatus {
  code: RfqStatusCode;
  label: string;
  sub_label: string | null;
  has_applied: boolean;
}

export interface RfqActions {
  can_view: boolean;
  can_apply: boolean;
  can_edit: boolean;
  can_negotiate: boolean;
  submission_id: number | null;
  nego_requisitioner_id: number | null;
}

export interface RfqItem {
  id: number;
  collective_rfq_number: string;
  rfq_type: string | null;
  rfq_title: string | null;
  rfq_date: string | null;
  quotation_deadline: RfqQuotationDeadline | null;
  late_entry_deadline: RfqLateEntryDeadline | null;
  status: RfqStatus;
  actions: RfqActions;
}

export interface RfqListPayload {
  items: RfqItem[];
  pagination: PaginationMeta;
}

export interface RfqListParams {
  filter?: RfqFilterTab;
  search?: string;
  sort_by?: RfqSortBy;
  sort_dir?: RfqSortDir;
  per_page?: number;
  page?: number;
}

export type RfqDetailsMode = 'view' | 'apply' | 'edit';

export interface RfqDetailsRequest {
  collective_rfq_number: string;
  mode?: RfqDetailsMode;
}

export interface RfqDetailsDeadline {
  date: string;
  formatted: string;
  is_expired: boolean;
}

export interface RfqPaymentTerm {
  id: number;
  code: string;
  description: string;
}

export interface RfqDeliveryTerm {
  id: number;
  name: string;
}

export interface RfqPlant {
  id: number;
  plant_name: string;
  plant_code: string | null;
  city: string | null;
  state: string | null;
}

export interface RfqContact {
  name: string;
  mobile: string;
  extension_number: string;
  email: string;
}

export interface RfqSubmissionSummary {
  id: number;
  status: number;
  currency?: string | null;
  name?: string | null;
  contact_number?: string | number | null;
  email?: string | null;
  unit_wise_discount?: string | null;
  unit_wise_pack?: string | null;
  unit_wise_insurance?: string | null;
  unit_wise_transportation?: string | null;
  payment_term?: string | number | null;
  custom_payment_terms?: string | null;
  delivery_term?: string | number | null;
  custom_delivery_terms?: string | null;
}

export interface RfqAdminAttachment {
  file_name: string;
  description: string | null;
  url: string;
}

export interface RfqVendorAttachment {
  id: number;
  material_id: number | null;
  rfq_vendor_material_detail_id: number | null;
  file_name: string;
  original_path: string | null;
  url: string | null;
}

export interface RfqGstOption {
  id: number;
  gst_taxation: number;
}

export interface RfqCurrencyOption {
  id: number;
  code: string;
  name: string;
  symbol: string;
}

export interface RfqSubmittedData {
  id: number;
  is_quoted: boolean;
  unit_price: number | string | null;
  unit_discount: number | string | null;
  unit_pack: number | string | null;
  unit_insurance: number | string | null;
  unit_transportation: number | string | null;
  gst_id: number | null;
  gst_rate: number | string | null;
  landed_unit_price: number | string | null;
  total_price: number | string | null;
  base_price: number | string | null;
  discounted_price: number | string | null;
  pack_forward_price_total: number | string | null;
  insurance_price_total: number | string | null;
  transportation_price_total: number | string | null;
  gst_price_total: number | string | null;
  quotation_specs: string | null;
  make_details: string | null;
}

export interface RfqMaterialItem {
  id: number;
  parent_id: number | null;
  row_type: 'material' | 'service' | string;
  is_disabled: boolean;
  disabled_remark: string | null;
  material_id: number | null;
  material_name: string;
  material_code: string;
  description: string | null;
  service_activity_id: number | null;
  service_activity_name: string | null;
  item_text: string | null;
  short_text: string | null;
  quantity: number;
  service_quantity: number;
  unit_id: number | null;
  unit_name: string;
  display_index: string;
  is_sub_service: boolean;
  has_sub_services?: boolean;
  submitted_data: RfqSubmittedData | null;
}

export interface RfqDetailsPayload {
  id: number;
  collective_rfq_number: string;
  rfq_title: string | null;
  rfq_type: string | null;
  rfq_date: string | null;
  rfq_date_formatted: string | null;
  quotation_deadline: RfqDetailsDeadline | null;
  payment_term: RfqPaymentTerm | null;
  delivery_term: RfqDeliveryTerm | null;
  instruction: string | null;
  plant: RfqPlant | null;
  commercial_contact: RfqContact;
  technical_contact: RfqContact;
  submission: RfqSubmissionSummary | null;
  admin_attachments: RfqAdminAttachment[];
  vendor_attachments: RfqVendorAttachment[];
  materials: RfqMaterialItem[];
  gsts: RfqGstOption[];
  currencies: RfqCurrencyOption[];
}
