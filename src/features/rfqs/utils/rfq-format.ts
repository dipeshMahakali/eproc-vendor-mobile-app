import { THEME } from '@/features/dashboard/theme';
import { getLiveTimeLeft } from '@/utils/helpers';

import type {
  RfqFilterTab,
  RfqLateEntryDeadline,
  RfqQuotationDeadline,
  RfqSortBy,
  RfqStatusCode,
} from '../types/rfq.types';

export interface RfqTabDefinition {
  key: RfqFilterTab;
  label: string;
}

export const RFQ_FILTER_TABS: RfqTabDefinition[] = [
  { key: 'allRfq', label: 'All' },
  { key: 'openRFQ', label: 'Open' },
  { key: 'appliedRFQ', label: 'Applied' },
  { key: 'closeRFQ', label: 'Closed' },
  { key: 'stoppedRFQ', label: 'Stopped' },
];

export interface RfqSortOption {
  key: RfqSortBy;
  label: string;
}

export const RFQ_SORT_OPTIONS: RfqSortOption[] = [
  { key: 'id', label: 'Latest / ID' },
  { key: 'collective_rfq_number', label: 'RFQ Number' },
  { key: 'rfq_date', label: 'RFQ Date' },
  { key: 'quotation_deadline_date', label: 'Quotation Deadline' },
];

export interface StatusBadgeTheme {
  bg: string;
  text: string;
  accent: string;
}

export function getStatusBadgeTheme(code: RfqStatusCode): StatusBadgeTheme {
  switch (code) {
    case 'live':
      return { bg: '#E0F2FE', text: '#0369A1', accent: '#0369A1' };
    case 'late_entry_live':
      return { bg: THEME.colors.warningBg, text: '#B45309', accent: THEME.colors.warning };
    case 'applied':
      return { bg: THEME.colors.successBg, text: THEME.colors.success, accent: THEME.colors.success };
    case 'closed':
      return { bg: THEME.colors.subtleBackground, text: THEME.colors.textSecondary, accent: '#CBD5E1' };
    case 'paused':
      return { bg: THEME.colors.warningBg, text: THEME.colors.warning, accent: THEME.colors.warning };
    case 'stopped':
      return { bg: THEME.colors.errorBg, text: THEME.colors.error, accent: THEME.colors.error };
  }
}

export interface DeadlineCountdown {
  label: string;
  isExpired: boolean;
  isUrgent: boolean;
}

export function formatShortDate(dateStr: string | null): string {
  if (!dateStr) return '-';
  // Extract DD-MM-YYYY from "DD-MM-YYYY hh:mm AM/PM" for compact single-line display
  const match = dateStr.match(/^(\d{2}-\d{2}-\d{4})/);
  return match ? match[1] : dateStr;
}

export function getDeadlineCountdown(
  quotationDeadline: RfqQuotationDeadline | null,
  lateEntryDeadline: RfqLateEntryDeadline | null,
  nowMs: number = Date.now()
): DeadlineCountdown | null {
  const res = getLiveTimeLeft(
    [quotationDeadline?.date, lateEntryDeadline?.date],
    nowMs,
    { showSeconds: false }
  );

  if (!res) return null;

  return {
    label: res.isExpired ? 'Deadline Passed' : res.text,
    isExpired: res.isExpired,
    isUrgent: res.isUrgent,
  };
}
