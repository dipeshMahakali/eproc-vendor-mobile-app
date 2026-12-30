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
