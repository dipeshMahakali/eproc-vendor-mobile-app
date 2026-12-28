import {
  getTodayYmd,
  isValidAccountNumber,
  isValidEmail,
  isValidGstin,
  isValidPan,
  isValidPhone10,
  isValidYmdDate
} from '@/utils/helpers';

import type {
  VendorDocumentsMap,
  VendorProfileFormValues,
} from '../types/vendor-profile.types';

export { getTodayYmd };

export type WizardStepNumber = 1 | 2 | 3 | 4 | 5;

export interface CertificateConfig {
  id: 'halal' | 'fssai' | 'dealer' | 'iosdoc' | 'msme' | 'other';
  title: string;
  toggleField: keyof VendorProfileFormValues;
  yesValue: string;
  noValue: string;
  docField: keyof VendorProfileFormValues;
  docKey: keyof VendorDocumentsMap;
  expDateField: keyof VendorProfileFormValues;
  expDateRequired: boolean;
  certNoField: keyof VendorProfileFormValues;
}

export const CERTIFICATE_CONFIGS: CertificateConfig[] = [
  {
    id: 'halal',
    title: 'Halal Certificate',
    toggleField: 'halal',
    yesValue: 'halal_yes',
    noValue: 'halal_no',
    docField: 'halal_exp_doc',
    docKey: 'halal_exp_doc',
    expDateField: 'halal_exp_date',
    expDateRequired: true,
    certNoField: 'halal_ceretificate_number',
  },
  {
    id: 'fssai',
    title: 'FSSAI Certificate',
    toggleField: 'fssai',
    yesValue: 'fssai_yes',
    noValue: 'fssai_no',
    docField: 'fssai_exp_doc',
    docKey: 'fssai_exp_doc',
    expDateField: 'fssai_exp_date',
    expDateRequired: true,
    certNoField: 'fssai_ceretificate_number',
  },
  {
    id: 'dealer',
    title: 'Dealer Certificate',
    toggleField: 'dealer',
    yesValue: 'dealer_yes',
    noValue: 'dealer_no',
    docField: 'dealer_exp_doc',
    docKey: 'dealer_exp_doc',
    expDateField: 'dealer_exp_date',
    expDateRequired: true,
    certNoField: 'dealer_ceretificate_number',
  },
  {
    id: 'iosdoc',
    title: 'ISO Certificate',
    toggleField: 'iosdoc',
    yesValue: 'iosdoc_yes',
    noValue: 'iosdoc_no',
    docField: 'iosdoc_exp_doc',
    docKey: 'iosdoc_exp_doc',
    expDateField: 'iosdoc_exp_date',
    expDateRequired: true,
    certNoField: 'iosdoc_ceretificate_number',
  },
  {
    id: 'msme',
    title: 'MSME Certificate',
    toggleField: 'msme',
    yesValue: 'yes',
    noValue: 'no',
    docField: 'msme_exp_doc',
    docKey: 'msme_exp_doc',
    expDateField: 'msme_exp_date',
    expDateRequired: false,
    certNoField: 'msme_ceretificate_number',
  },
  {
    id: 'other',
    title: 'Other Document',
    toggleField: 'other_doc_status',
    yesValue: '1',
    noValue: '0',
    docField: 'other_doc_file',
    docKey: 'other_doc_file',
    expDateField: 'other_doc_exp_date',
    expDateRequired: true,
    certNoField: 'other_doc_certificate_number',
  },
];

export function validateStep(
  step: WizardStepNumber,
  values: VendorProfileFormValues,
  existingDocs: VendorDocumentsMap = {},
  paymentDone = false
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (step === 1) {
    if (!values.name.trim()) errors.name = 'Vendor / Company name is required.';
    if (!values.vendorcode.trim()) errors.vendorcode = 'Vendor code is required.';
    if (!isValidPhone10(values.mobile)) {
      errors.mobile = 'Enter a valid 10-digit mobile number.';
    }
    if (!isValidEmail(values.email)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!values.establishment_year.trim()) {
      errors.establishment_year = 'Establishment year is required.';
    }
    if (!values.type_of_organization.trim()) {
      errors.type_of_organization = 'Organization type is required.';
    }
    if (!isValidPan(values.pan_number)) {
      errors.pan_number = 'Enter a valid PAN (e.g. ABCDE1234F).';
    }
    const gst = values.gst_number.trim().toUpperCase();
    if (gst && !isValidGstin(gst)) {
      errors.gst_number = 'Enter a valid 15-character GSTIN.';
    }
    if (!values.product_details.trim()) {
      errors.product_details = 'Product details are required.';
    }
    if (!values.material_supplier_id.trim()) {
      errors.material_supplier_id = 'Material supplier / services is required.';
    }
    if (!values.address.trim()) {
      errors.address = 'Office address is required.';
    }
    if (!values.country_id.trim()) {
      errors.country_id = 'Country is required.';
    }
    if (!values.state_id.trim()) {
      errors.state_id = 'State is required.';
    }
    if (!values.district.trim()) {
      errors.district = 'District is required.';
    }
    if (!values.city.trim()) {
      errors.city = 'City is required.';
    }
    const postal = values.postal_code.trim();
    if (!postal) {
      errors.postal_code = 'Postal code is required.';
    } else if (postal.length > 10) {
      errors.postal_code = 'Postal code cannot exceed 10 characters.';
    }
  }

  if (step === 2) {
    if (!values.keypersonname.trim()) {
      errors.keypersonname = 'Key person name is required.';
    }
    if (!isValidPhone10(values.keypersoncontact)) {
      errors.keypersoncontact = 'Enter a valid 10-digit contact number.';
    }
    if (!isValidEmail(values.keypersonemail)) {
      errors.keypersonemail = 'Enter a valid key person email.';
    }

    values.department_emails.forEach((row, index) => {
      const deptName = row.department_name.trim();
      const deptEmail = row.department_email.trim();
      if (deptName || deptEmail) {
        if (!deptName) {
          errors[`department_emails.${index}.department_name`] =
            'Department name is required.';
        }
        if (!isValidEmail(deptEmail)) {
          errors[`department_emails.${index}.department_email`] =
            'Enter a valid department email.';
        }
      }
    });
  }

  if (step === 3) {
    const acc = values.account_number.trim();
    if (!isValidAccountNumber(acc)) {
      errors.account_number = 'Account number must be 9 to 18 digits.';
    }
    if (values.confirm_account_number.trim() !== acc) {
      errors.confirm_account_number = 'Account numbers do not match.';
    }
    if (!values.beneficiary_name.trim()) {
      errors.beneficiary_name = 'Beneficiary name is required.';
    }
    if (!values.bank_name.trim()) {
      errors.bank_name = 'Bank name is required.';
    }
    if (!values.ifsc_code.trim()) {
      errors.ifsc_code = 'IFSC code is required.';
    }
    // if (!isValidIfsc(values.ifsc_code)) {
    //   errors.ifsc_code = 'Enter a valid IFSC code (e.g. SBIN0001234).';
    // }
    if (!values.cheque_passbook && !existingDocs.cheque_passbook) {
      errors.cheque_passbook = 'Cheque or passbook document is required.';
    }
  }

  if (step === 4) {
    if (!values.enterprise.trim()) {
      errors.enterprise = 'Enterprise type is required.';
    }

    for (const cfg of CERTIFICATE_CONFIGS) {
      const toggleVal = String(values[cfg.toggleField] ?? '');
      if (toggleVal === cfg.yesValue) {
        const expDate = String(values[cfg.expDateField] ?? '').trim();
        const certNo = String(values[cfg.certNoField] ?? '').trim();
        const fileVal = values[cfg.docField];
        const hasExisting = Boolean(existingDocs[cfg.docKey]);

        if (cfg.expDateRequired && (!expDate || !isValidYmdDate(expDate))) {
          errors[String(cfg.expDateField)] = 'Expiry date (YYYY-MM-DD) is required.';
        } else if (expDate && !isValidYmdDate(expDate)) {
          errors[String(cfg.expDateField)] = 'Enter a valid date (YYYY-MM-DD).';
        }
        if (!certNo) {
          errors[String(cfg.certNoField)] = 'Certificate number is required.';
        }
        if (!fileVal && !hasExisting) {
          errors[String(cfg.docField)] = `${cfg.title} document is required.`;
        }
      }
    }
  }

  if (step === 5 && !paymentDone) {
    if (!values.payment_mode) {
      errors.payment_mode = 'Please select a payment mode.';
    } else if (values.payment_mode === 'offline') {
      const utrNo = values.utr_rf_no.trim();
      if (!utrNo) {
        errors.utr_rf_no = 'DD Number / UTR Ref No. is required.';
      } else if (utrNo.length > 20) {
        errors.utr_rf_no = 'Cannot exceed 20 characters.';
      }

      const utrDate = values.utr_date.trim();
      if (!utrDate || !isValidYmdDate(utrDate)) {
        errors.utr_date = 'UTR / DD date (YYYY-MM-DD) is required.';
      } else if (utrDate > getTodayYmd()) {
        errors.utr_date = 'UTR / DD date cannot be in the future.';
      }

      if (!values.utr_bankname.trim()) {
        errors.utr_bankname = 'Bank name is required.';
      }

      if (!values.utr_attachment && !existingDocs.utr_attachment) {
        errors.utr_attachment = 'UTR / DD attachment is required.';
      }
    }
  }

  return errors;
}

const STEP_1_FIELDS = new Set([
  'name',
  'vendorcode',
  'vendor_code',
  'mobile',
  'email',
  'establishment_year',
  'type_of_organization',
  'pan_number',
  'pan_card',
  'gst_number',
  'gst_certificate',
  'product_details',
  'material_supplier_id',
  'cin_number',
  'deed',
  'partner_address',
  'address',
  'country_id',
  'state_id',
  'district',
  'city',
  'postal_code',
]);

const STEP_2_FIELDS = new Set([
  'keypersonname',
  'keypersoncontact',
  'keypersonemail',
  'department_name',
  'department_email',
]);

const STEP_3_FIELDS = new Set([
  'account_number',
  'confirm_account_number',
  'beneficiary_name',
  'bank_name',
  'ifsc_code',
  'branch_name',
  'bank_address',
  'bank_city',
  'branch_code',
  'cheque_passbook',
]);

const STEP_4_FIELDS = new Set([
  'enterprise',
  'halal',
  'halal_exp_doc',
  'halal_exp_date',
  'halal_ceretificate_number',
  'fssai',
  'fssai_exp_doc',
  'fssai_exp_date',
  'fssai_ceretificate_number',
  'dealer',
  'dealer_exp_doc',
  'dealer_exp_date',
  'dealer_ceretificate_number',
  'iosdoc',
  'iosdoc_exp_doc',
  'iosdoc_exp_date',
  'iosdoc_ceretificate_number',
  'msme',
  'msme_exp_doc',
  'msme_exp_date',
  'msme_ceretificate_number',
  'other_doc_status',
  'other_doc_file',
  'other_doc_exp_date',
  'other_doc_certificate_number',
]);

const STEP_5_FIELDS = new Set([
  'payment_mode',
  'utr_rf_no',
  'utr_date',
  'utr_bankname',
  'utr_attachment',
]);

export function mapServerFieldToStep(field: string): WizardStepNumber {
  const base = field.split('.')[0];
  if (STEP_1_FIELDS.has(base)) return 1;
  if (STEP_2_FIELDS.has(base)) return 2;
  if (STEP_3_FIELDS.has(base)) return 3;
  if (STEP_4_FIELDS.has(base)) return 4;
  if (STEP_5_FIELDS.has(base)) return 5;
  return 1;
}

export function mapServerFieldToFormPath(field: string): string {
  if (field === 'vendor_code') return 'vendorcode';
  const deptNameMatch = /^department_name\.(\d+)$/.exec(field);
  if (deptNameMatch) {
    return `department_emails.${deptNameMatch[1]}.department_name`;
  }
  const deptEmailMatch = /^department_email\.(\d+)$/.exec(field);
  if (deptEmailMatch) {
    return `department_emails.${deptEmailMatch[1]}.department_email`;
  }
  return field;
}
