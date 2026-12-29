import type { PickedFile, SelectOption } from '@/components/ui';

export interface LookupEntry {
  id?: number | string;
  value?: string;
  code?: string;
  name?: string;
  label?: string;
}

export type LookupCollection =
  | LookupEntry[]
  | Record<string, string>
  | undefined;

export interface ProfileLookupsResponse {
  organization_types?: LookupCollection;
  countries?: LookupCollection;
  enterprise_types?: LookupCollection;
}

export interface StateItem {
  id: number | string;
  name: string;
  country_id?: number | string;
}

export interface StatesPaginatedResponse {
  items?: StateItem[];
  data?: StateItem[];
  pagination?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
    has_more?: boolean;
  };
  current_page?: number;
  last_page?: number;
  next_page_url?: string | null;
  total?: number;
  meta?: {
    current_page?: number;
    last_page?: number;
  };
}

export interface DepartmentEmailRow {
  department_name: string;
  department_email?: string;
  email?: string;
}

export interface VendorDocumentsMap {
  pan_card?: string | null;
  gst_certificate?: string | null;
  deed?: string | null;
  cheque_passbook?: string | null;
  halal_exp_doc?: string | null;
  fssai_exp_doc?: string | null;
  dealer_exp_doc?: string | null;
  iosdoc_exp_doc?: string | null;
  msme_exp_doc?: string | null;
  other_doc_file?: string | null;
  utr_attachment?: string | null;
  [key: string]: string | null | undefined;
}

export interface VendorProfileUser {
  id?: number;
  first_name?: string | null;
  last_name?: string | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  address?: string | null;
  country_id?: string | number | null;
  state_id?: string | number | null;
  district?: string | null;
  city?: string | null;
  postal_code?: string | null;
}

export interface VendorProfileDetails {
  vendor_code?: string | null;
  name?: string | null;
  mobile?: string | null;
  email?: string | null;
  establishment_year?: string | number | null;
  type_of_organization?: string | null;
  pan_number?: string | null;
  gst_number?: string | null;
  product_details?: string | null;
  material_supplier_id?: string | null;
  cin_number?: string | null;
  partner_address?: string | null;
  address?: string | null;
  country_id?: string | number | null;
  state_id?: string | number | null;
  state_name?: string | null;
  state?: { id?: number | string; name?: string } | null;
  district?: string | null;
  city?: string | null;
  postal_code?: string | null;

  keypersonname?: string | null;
  keypersoncontact?: string | null;
  keypersonemail?: string | null;

  account_number?: string | null;
  beneficiary_name?: string | null;
  bank_name?: string | null;
  ifsc_code?: string | null;
  branch_name?: string | null;
  bank_address?: string | null;
  bank_city?: string | null;
  branch_code?: string | null;

  enterprise?: string | null;

  halal?: string | null;
  halal_exp_date?: string | null;
  halal_ceretificate_number?: string | null;

  fssai?: string | null;
  fssai_exp_date?: string | null;
  fssai_ceretificate_number?: string | null;

  dealer?: string | null;
  dealer_exp_date?: string | null;
  dealer_ceretificate_number?: string | null;

  iosdoc?: string | null;
  iosdoc_exp_date?: string | null;
  iosdoc_ceretificate_number?: string | null;

  msme?: string | null;
  msme_exp_date?: string | null;
  msme_ceretificate_number?: string | null;

  other_doc_status?: string | number | boolean | null;
  other_doc_exp_date?: string | null;
  other_doc_certificate_number?: string | null;

  payment_mode?: 'offline' | 'online' | string | null;
  utr_rf_no?: string | null;
  utr_date?: string | null;
  utr_bankname?: string | null;

  is_profile_update?: number | boolean | null;
  payment_done?: boolean | number | null;
}

export interface VendorProfileResponse {
  user?: VendorProfileUser | null;
  vendor_details?: VendorProfileDetails | null;
  department_emails?: DepartmentEmailRow[] | null;
  generated_vendor_code?: string | null;
  documents?: VendorDocumentsMap | null;
  is_profile_update?: number | boolean | null;
  payment_done?: boolean | number | null;
  registration_fee?: number | string | null;
  latest_transaction?: {
    id?: number;
    orderid?: string | null;
    payment_method_type?: string | null;
    status?: string | null;
    transaction_date?: string | null;
  } | null;
}

export interface VendorProfileFormValues {
  // Step 1
  name: string;
  vendorcode: string;
  mobile: string;
  email: string;
  establishment_year: string;
  type_of_organization: string;
  pan_number: string;
  pan_card: PickedFile | null;
  gst_number: string;
  gst_certificate: PickedFile | null;
  product_details: string;
  material_supplier_id: string;
  cin_number: string;
  deed: PickedFile | null;
  partner_address: string;
  address: string;
  country_id: string;
  state_id: string;
  state_name: string;
  district: string;
  city: string;
  postal_code: string;

  // Step 2
  keypersonname: string;
  keypersoncontact: string;
  keypersonemail: string;
  department_emails: { department_name: string; department_email: string }[];

  // Step 3
  account_number: string;
  confirm_account_number: string;
  beneficiary_name: string;
  bank_name: string;
  ifsc_code: string;
  branch_name: string;
  bank_address: string;
  bank_city: string;
  branch_code: string;
  cheque_passbook: PickedFile | null;

  // Step 4
  enterprise: string;

  halal: 'halal_yes' | 'halal_no';
  halal_exp_date: string;
  halal_ceretificate_number: string;
  halal_exp_doc: PickedFile | null;

  fssai: 'fssai_yes' | 'fssai_no';
  fssai_exp_date: string;
  fssai_ceretificate_number: string;
  fssai_exp_doc: PickedFile | null;

  dealer: 'dealer_yes' | 'dealer_no';
  dealer_exp_date: string;
  dealer_ceretificate_number: string;
  dealer_exp_doc: PickedFile | null;

  iosdoc: 'iosdoc_yes' | 'iosdoc_no';
  iosdoc_exp_date: string;
  iosdoc_ceretificate_number: string;
  iosdoc_exp_doc: PickedFile | null;

  msme: 'yes' | 'no';
  msme_exp_date: string;
  msme_ceretificate_number: string;
  msme_exp_doc: PickedFile | null;

  other_doc_status: '1' | '0';
  other_doc_exp_date: string;
  other_doc_certificate_number: string;
  other_doc_file: PickedFile | null;

  // Step 5
  payment_mode: 'offline' | 'online' | '';
  utr_rf_no: string;
  utr_date: string;
  utr_bankname: string;
  utr_attachment: PickedFile | null;
}

export interface UnlockOtpRequestResponse {
  masked_email?: string;
  expires_in?: number;
  message?: string;
}

export interface UnlockOtpVerifyResponse {
  unlocked?: boolean;
  is_profile_update?: number | boolean;
  message?: string;
}

export interface ProfileSubmitResponse {
  status: 'profile_updated' | 'offline_submitted' | 'payment_initiated' | string;
  order_id?: string | number | null;
  payment_url?: string | null;
  invoice_url?: string | null;
  message?: string | null;
}

export interface InitiatePaymentResponse {
  status: 'payment_initiated' | 'already_paid' | string;
  order_id?: string | number | null;
  amount?: number | null;
  payment_url?: string | null;
  message?: string | null;
}

export interface PaymentStatusResponse {
  status: 'success' | 'pending' | 'authorized' | 'failed' | 'abandoned' | string;
  order_id?: string | number | null;
  payment_type?: string | null;
  payment_method_type?: string | null;
  transaction_date?: string | null;
  payment_done?: boolean;
  invoice_url?: string | null;
  message?: string | null;
}

export type OnlinePaymentUiState =
  | { status: 'idle' }
  | {
      status: 'success';
      orderId: string | number;
      amount?: number | string | null;
      transactionDate?: string | null;
      invoiceUrl?: string | null;
      message?: string | null;
    }
  | {
      status: 'pending';
      orderId: string | number;
      message?: string | null;
    }
  | {
      status: 'failed';
      orderId?: string | number | null;
      message?: string | null;
    };

export function normalizeLookupOptions(collection: LookupCollection): SelectOption[] {
  if (!collection) return [];

  if (Array.isArray(collection)) {
    return collection
      .map((item) => {
        const value = item.value ?? item.code ?? item.id;
        const label = item.label ?? item.name;
        if (value === undefined || value === null || !label) return null;
        return {
          value: String(value),
          label: String(label),
        };
      })
      .filter((item): item is SelectOption => item !== null);
  }

  return Object.entries(collection).map(([value, label]) => ({
    value: String(value),
    label: String(label),
  }));
}
