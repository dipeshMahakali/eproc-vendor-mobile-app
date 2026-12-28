export type DashboardRange = '7d' | '30d' | '6m';

export interface VendorRegistrationStatus {
  registration_date: string | null;
  expiry_date: string | null;
  days_until_expiry: number | null;
  is_expired: boolean;
  show_expiry_warning: boolean;
}

export interface VendorSummary {
  id: number;
  name: string;
  company_name: string;
  vendor_code: string | null;
  email: string;
  avatar_url: string | null;
  is_profile_updated: boolean;
  registration_status: VendorRegistrationStatus;
}

export interface DashboardMetrics {
  opportunities: {
    open_rfq: number;
    open_tender: number;
    total_open: number;
  };
  submissions: {
    applied_rfq: number;
    applied_tender: number;
    total_applied: number;
    regretted_rfq: number;
    regretted_tender: number;
    closed_rfq: number;
    closed_tender: number;
  };
  orders: {
    total_pos: number;
    pending_invoice_pos: number;
    uploaded_invoices: number;
  };
  notifications: {
    unread_count: number;
  };
}

export interface ClosingSoonItem {
  id: number;
  ref_number: string;
  title: string;
  type: 'RFQ' | 'Tender';
  is_urgent: boolean;
  deadline_at: string;
  hours_left: number;
}

export interface RecentActivityItem {
  ref_number: string;
  type: 'RFQ' | 'Tender';
  status: 'APPLIED' | 'REGRETTED' | 'PENDING';
  status_code: number;
  date: string;
  timestamp: string;
}

export interface ChartDataset {
  name: string;
  data: number[];
}

export interface DashboardCharts {
  range: DashboardRange;
  activity_trend: {
    labels: string[];
    datasets: ChartDataset[];
  };
  application_breakdown: {
    labels: string[];
    series: number[];
  };
  top_materials: {
    categories: string[];
    series: ChartDataset[];
  };
}

export interface DashboardPayload {
  vendor_summary: VendorSummary;
  metrics: DashboardMetrics;
  closing_soon: ClosingSoonItem[];
  recent_activity: RecentActivityItem[];
  charts: DashboardCharts;
}

export interface DashboardMetricsBundle {
  vendor_summary: VendorSummary;
  metrics: DashboardMetrics;
  closing_soon: ClosingSoonItem[];
  recent_activity: RecentActivityItem[];
}
