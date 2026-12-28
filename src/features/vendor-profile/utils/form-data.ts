import { Platform } from 'react-native';

import { normalizeString as str } from '@/utils/helpers';

import type { PickedFile } from '@/components/ui';

import type {
  VendorProfileFormValues,
  VendorProfileResponse,
} from '../types/vendor-profile.types';

export const DEFAULT_VENDOR_PROFILE_VALUES: VendorProfileFormValues = {
  name: '',
  vendorcode: '',
  mobile: '',
  email: '',
  establishment_year: '',
  type_of_organization: '',
  pan_number: '',
  pan_card: null,
  gst_number: '',
  gst_certificate: null,
  product_details: '',
  material_supplier_id: '',
  cin_number: '',
  deed: null,
  partner_address: '',
  address: '',
  country_id: '',
  state_id: '',
  state_name: '',
  district: '',
  city: '',
  postal_code: '',

  keypersonname: '',
  keypersoncontact: '',
  keypersonemail: '',
  department_emails: [],

  account_number: '',
  confirm_account_number: '',
  beneficiary_name: '',
  bank_name: '',
  ifsc_code: '',
  branch_name: '',
  bank_address: '',
  bank_city: '',
  branch_code: '',
  cheque_passbook: null,

  enterprise: '',

  halal: 'halal_no',
  halal_exp_date: '',
  halal_ceretificate_number: '',
  halal_exp_doc: null,

  fssai: 'fssai_no',
  fssai_exp_date: '',
  fssai_ceretificate_number: '',
  fssai_exp_doc: null,

  dealer: 'dealer_no',
  dealer_exp_date: '',
  dealer_ceretificate_number: '',
  dealer_exp_doc: null,

  iosdoc: 'iosdoc_no',
  iosdoc_exp_date: '',
  iosdoc_ceretificate_number: '',
  iosdoc_exp_doc: null,

  msme: 'no',
  msme_exp_date: '',
  msme_ceretificate_number: '',
  msme_exp_doc: null,

  other_doc_status: '0',
  other_doc_exp_date: '',
  other_doc_certificate_number: '',
  other_doc_file: null,

  payment_mode: 'online',
  utr_rf_no: '',
  utr_date: '',
  utr_bankname: '',
  utr_attachment: null,
};

export function mapProfileResponseToFormValues(
  data: VendorProfileResponse
): VendorProfileFormValues {
  const user = data.user;
  const details = data.vendor_details;

  const userFullName =
    user?.name ||
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    '';

  const otherDocStatus =
    details?.other_doc_status === 1 ||
    details?.other_doc_status === '1' ||
    details?.other_doc_status === true
      ? '1'
      : '0';

  const paymentMode =
    details?.payment_mode === 'offline' || details?.payment_mode === 'online'
      ? details.payment_mode
      : 'online';

  return {
    ...DEFAULT_VENDOR_PROFILE_VALUES,
    name: str(details?.name || userFullName),
    vendorcode: str(details?.vendor_code || data.generated_vendor_code),
    mobile: str(details?.mobile || user?.phone || user?.mobile),
    email: str(details?.email || user?.email),
    establishment_year: str(details?.establishment_year),
    type_of_organization: str(details?.type_of_organization),
    pan_number: str(details?.pan_number).toUpperCase(),
    gst_number: str(details?.gst_number).toUpperCase(),
    product_details: str(details?.product_details),
    material_supplier_id: str(details?.material_supplier_id),
    cin_number: str(details?.cin_number),
    partner_address: str(details?.partner_address),
    address: str(details?.address || user?.address),
    country_id: str(details?.country_id || user?.country_id),
    state_id: str(details?.state_id || user?.state_id),
    state_name: str(details?.state_name || details?.state?.name),
    district: str(details?.district || user?.district),
    city: str(details?.city || user?.city),
    postal_code: str(details?.postal_code || user?.postal_code),

    keypersonname: str(details?.keypersonname),
    keypersoncontact: str(details?.keypersoncontact),
    keypersonemail: str(details?.keypersonemail),
    department_emails: (data.department_emails ?? []).slice(0, 5).map((row) => ({
      department_name: str(row.department_name),
      department_email: str(row.department_email ?? row.email),
    })),

    account_number: str(details?.account_number),
    confirm_account_number: str(details?.account_number),
    beneficiary_name: str(details?.beneficiary_name),
    bank_name: str(details?.bank_name),
    ifsc_code: str(details?.ifsc_code).toUpperCase(),
    branch_name: str(details?.branch_name),
    bank_address: str(details?.bank_address),
    bank_city: str(details?.bank_city),
    branch_code: str(details?.branch_code),

    enterprise: str(details?.enterprise),

    halal: details?.halal === 'halal_yes' ? 'halal_yes' : 'halal_no',
    halal_exp_date: str(details?.halal_exp_date),
    halal_ceretificate_number: str(details?.halal_ceretificate_number),

    fssai: details?.fssai === 'fssai_yes' ? 'fssai_yes' : 'fssai_no',
    fssai_exp_date: str(details?.fssai_exp_date),
    fssai_ceretificate_number: str(details?.fssai_ceretificate_number),

    dealer: details?.dealer === 'dealer_yes' ? 'dealer_yes' : 'dealer_no',
    dealer_exp_date: str(details?.dealer_exp_date),
    dealer_ceretificate_number: str(details?.dealer_ceretificate_number),

    iosdoc: details?.iosdoc === 'iosdoc_yes' ? 'iosdoc_yes' : 'iosdoc_no',
    iosdoc_exp_date: str(details?.iosdoc_exp_date),
    iosdoc_ceretificate_number: str(details?.iosdoc_ceretificate_number),

    msme: details?.msme === 'yes' ? 'yes' : 'no',
    msme_exp_date: str(details?.msme_exp_date),
    msme_ceretificate_number: str(details?.msme_ceretificate_number),

    other_doc_status: otherDocStatus,
    other_doc_exp_date: str(details?.other_doc_exp_date),
    other_doc_certificate_number: str(details?.other_doc_certificate_number),

    payment_mode: paymentMode,
    utr_rf_no: str(details?.utr_rf_no),
    utr_date: str(details?.utr_date),
    utr_bankname: str(details?.utr_bankname),
  };
}

function appendFile(formData: FormData, key: string, file: PickedFile | null) {
  if (!file) return;
  if (Platform.OS === 'web' && file.file) {
    formData.append(key, file.file, file.name);
    return;
  }
  formData.append(key, {
    uri: file.uri,
    name: file.name,
    type: file.mimeType || 'application/octet-stream',
  } as unknown as Blob);
}

export function buildVendorProfileFormData(
  values: VendorProfileFormValues,
  saveDraft: boolean,
  paymentDone: boolean
): FormData {
  const formData = new FormData();
  formData.append('save_draft', saveDraft ? '1' : '0');

  const textFields: [string, string][] = [
    ['name', values.name.trim()],
    ['vendorcode', values.vendorcode.trim()],
    ['mobile', values.mobile.trim()],
    ['email', values.email.trim()],
    ['establishment_year', values.establishment_year.trim()],
    ['type_of_organization', values.type_of_organization.trim()],
    ['pan_number', values.pan_number.trim().toUpperCase()],
    ['gst_number', values.gst_number.trim().toUpperCase()],
    ['product_details', values.product_details.trim()],
    ['material_supplier_id', values.material_supplier_id.trim()],
    ['cin_number', values.cin_number.trim()],
    ['partner_address', values.partner_address.trim()],
    ['address', values.address.trim()],
    ['country_id', values.country_id.trim()],
    ['state_id', values.state_id.trim()],
    ['district', values.district.trim()],
    ['city', values.city.trim()],
    ['postal_code', values.postal_code.trim()],

    ['keypersonname', values.keypersonname.trim()],
    ['keypersoncontact', values.keypersoncontact.trim()],
    ['keypersonemail', values.keypersonemail.trim()],

    ['account_number', values.account_number.trim()],
    ['confirm_account_number', values.confirm_account_number.trim()],
    ['beneficiary_name', values.beneficiary_name.trim()],
    ['bank_name', values.bank_name.trim()],
    ['ifsc_code', values.ifsc_code.trim().toUpperCase()],
    ['branch_name', values.branch_name.trim()],
    ['bank_address', values.bank_address.trim()],
    ['bank_city', values.bank_city.trim()],
    ['branch_code', values.branch_code.trim()],

    ['enterprise', values.enterprise.trim()],

    ['halal', values.halal],
    ['halal_exp_date', values.halal === 'halal_yes' ? values.halal_exp_date.trim() : ''],
    ['halal_ceretificate_number', values.halal === 'halal_yes' ? values.halal_ceretificate_number.trim() : ''],

    ['fssai', values.fssai],
    ['fssai_exp_date', values.fssai === 'fssai_yes' ? values.fssai_exp_date.trim() : ''],
    ['fssai_ceretificate_number', values.fssai === 'fssai_yes' ? values.fssai_ceretificate_number.trim() : ''],

    ['dealer', values.dealer],
    ['dealer_exp_date', values.dealer === 'dealer_yes' ? values.dealer_exp_date.trim() : ''],
    ['dealer_ceretificate_number', values.dealer === 'dealer_yes' ? values.dealer_ceretificate_number.trim() : ''],

    ['iosdoc', values.iosdoc],
    ['iosdoc_exp_date', values.iosdoc === 'iosdoc_yes' ? values.iosdoc_exp_date.trim() : ''],
    ['iosdoc_ceretificate_number', values.iosdoc === 'iosdoc_yes' ? values.iosdoc_ceretificate_number.trim() : ''],

    ['msme', values.msme],
    ['msme_exp_date', values.msme === 'yes' ? values.msme_exp_date.trim() : ''],
    ['msme_ceretificate_number', values.msme === 'yes' ? values.msme_ceretificate_number.trim() : ''],

    ['other_doc_status', values.other_doc_status],
    ['other_doc_exp_date', values.other_doc_status === '1' ? values.other_doc_exp_date.trim() : ''],
    ['other_doc_certificate_number', values.other_doc_status === '1' ? values.other_doc_certificate_number.trim() : ''],
  ];

  for (const [key, val] of textFields) {
    formData.append(key, val);
  }

  values.department_emails.forEach((row) => {
    const name = row.department_name.trim();
    const email = row.department_email.trim();
    if (name || email) {
      formData.append('department_name[]', name);
      formData.append('department_email[]', email);
    }
  });

  appendFile(formData, 'pan_card', values.pan_card);
  appendFile(formData, 'gst_certificate', values.gst_certificate);
  appendFile(formData, 'deed', values.deed);
  appendFile(formData, 'cheque_passbook', values.cheque_passbook);

  if (values.halal === 'halal_yes') {
    appendFile(formData, 'halal_exp_doc', values.halal_exp_doc);
  }
  if (values.fssai === 'fssai_yes') {
    appendFile(formData, 'fssai_exp_doc', values.fssai_exp_doc);
  }
  if (values.dealer === 'dealer_yes') {
    appendFile(formData, 'dealer_exp_doc', values.dealer_exp_doc);
  }
  if (values.iosdoc === 'iosdoc_yes') {
    appendFile(formData, 'iosdoc_exp_doc', values.iosdoc_exp_doc);
  }
  if (values.msme === 'yes') {
    appendFile(formData, 'msme_exp_doc', values.msme_exp_doc);
  }
  if (values.other_doc_status === '1') {
    appendFile(formData, 'other_doc_file', values.other_doc_file);
  }

  if (!paymentDone) {
    formData.append('payment_mode', values.payment_mode || 'online');
    if (values.payment_mode === 'offline') {
      formData.append('utr_rf_no', values.utr_rf_no.trim());
      formData.append('utr_date', values.utr_date.trim());
      formData.append('utr_bankname', values.utr_bankname.trim());
      appendFile(formData, 'utr_attachment', values.utr_attachment);
    }
  }

  return formData;
}
