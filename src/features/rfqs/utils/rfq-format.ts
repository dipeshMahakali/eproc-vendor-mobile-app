import { THEME } from '@/features/dashboard/theme';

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
}

export function getStatusBadgeTheme(code: RfqStatusCode): StatusBadgeTheme {
  switch (code) {
    case 'live':
      return { bg: '#E0F2FE', text: '#0369A1' };
    case 'late_entry_live':
      return { bg: THEME.colors.warningBg, text: '#B45309' };
    case 'applied':
      return { bg: THEME.colors.successBg, text: THEME.colors.success };
    case 'closed':
      return { bg: THEME.colors.subtleBackground, text: THEME.colors.textSecondary };
    case 'paused':
      return { bg: THEME.colors.warningBg, text: THEME.colors.warning };
    case 'stopped':
      return { bg: THEME.colors.errorBg, text: THEME.colors.error };
  }
}

export interface DeadlineCountdown {
  label: string;
  isExpired: boolean;
}

export function getDeadlineCountdown(
  quotationDeadline: RfqQuotationDeadline | null,
  lateEntryDeadline: RfqLateEntryDeadline | null,
  nowMs: number = Date.now()
): DeadlineCountdown | null {
  const candidates: number[] = [];

  if (quotationDeadline?.date) {
    const parsed = Date.parse(quotationDeadline.date);
    if (!Number.isNaN(parsed)) candidates.push(parsed);
  }
  if (lateEntryDeadline?.date) {
    const parsed = Date.parse(lateEntryDeadline.date);
    if (!Number.isNaN(parsed)) candidates.push(parsed);
  }

  if (candidates.length === 0) {
    return null;
  }

  const effectiveMs = Math.max(...candidates);
  const diffMs = effectiveMs - nowMs;

  if (diffMs <= 0) {
    return { label: 'Deadline Passed', isExpired: true };
  }

  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return { label: `${Math.max(1, minutes)}m left`, isExpired: false };
  }

  return { label: `${hours}h ${minutes}m left`, isExpired: false };
}
