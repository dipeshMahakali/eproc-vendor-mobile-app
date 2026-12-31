import type {
  RfqMaterialItem,
  RfqSubmissionSummary,
} from '../types/rfq.types';

export type ChargeMode = 'value' | 'percent';

export interface LocalPickedAttachment {
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
}

export interface MaterialQuoteDraft {
  materialDetailId: number;
  notQuoted: boolean;
  currency: string;
  unitPrice: string;
  discount: string;
  discountMode: ChargeMode;
  pack: string;
  packMode: ChargeMode;
  insurance: string;
  insuranceMode: ChargeMode;
  transport: string;
  transportMode: ChargeMode;
  gstId: number | null;
  gstRate: number;
  makeDetails: string;
  quotationSpecs: string;
  newAttachments: LocalPickedAttachment[];
}

export interface LinePricingResult {
  unitPrice: number;
  discountAmount: number;
  packAmount: number;
  insuranceAmount: number;
  transportAmount: number;
  taxableUnitPrice: number;
  gstUnitAmount: number;
  landedUnitPrice: number;
  totalPrice: number;
}

function toNum(val: string | number | null | undefined): number {
  if (val === null || val === undefined || val === '') return 0;
  const parsed = typeof val === 'number' ? val : Number.parseFloat(String(val));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function toFixed2Num(value: number): number {
  return Number.parseFloat(value.toFixed(2));
}

export function getEffectiveQuantity(item: RfqMaterialItem): number {
  if (item.service_quantity > 0) return item.service_quantity;
  return item.quantity > 0 ? item.quantity : 0;
}

/**
 * Compute landed unit price and line total matching web `vendor_rfq.js -> calculateLandedPrice()`.
 */
export function calculateLinePricing(
  quantity: number,
  draft: MaterialQuoteDraft
): LinePricingResult {
  if (draft.notQuoted) {
    return {
      unitPrice: 0,
      discountAmount: 0,
      packAmount: 0,
      insuranceAmount: 0,
      transportAmount: 0,
      taxableUnitPrice: 0,
      gstUnitAmount: 0,
      landedUnitPrice: 0,
      totalPrice: 0,
    };
  }

  const qty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  const unitPrice = round2(toNum(draft.unitPrice));

  // Discount validation matching web calculateLandedPrice
  const rawDiscount = toNum(draft.discount);
  const clampedDiscount =
    draft.discountMode === 'percent'
      ? Math.min(100, rawDiscount)
      : Math.min(unitPrice, rawDiscount);

  const discountAmount = round2(
    draft.discountMode === 'percent'
      ? (unitPrice * clampedDiscount) / 100
      : clampedDiscount
  );

  let runningBase = round2(unitPrice - discountAmount);
  const discountedBase = runningBase;

  const rawPack = toNum(draft.pack);
  const packAmount = round2(
    draft.packMode === 'percent' ? (runningBase * rawPack) / 100 : rawPack
  );
  runningBase = round2(runningBase + packAmount);

  const rawInsurance = toNum(draft.insurance);
  const insuranceAmount = round2(
    draft.insuranceMode === 'percent'
      ? (runningBase * rawInsurance) / 100
      : rawInsurance
  );
  runningBase = round2(runningBase + insuranceAmount);

  const rawTransport = toNum(draft.transport);
  const transportAmount = round2(
    draft.transportMode === 'percent'
      ? (runningBase * rawTransport) / 100
      : rawTransport
  );
  runningBase = round2(runningBase + transportAmount);

  const gstRate = toNum(draft.gstRate);
  const gstUnitAmount = gstRate > 0 ? (runningBase * gstRate) / 100 : 0;
  const gstTotal = toFixed2Num(gstUnitAmount * qty);

  const landedUnitPrice = round2(runningBase + gstUnitAmount);

  const discountedPriceTotal = toFixed2Num(discountedBase * qty);
  const packTotal = toFixed2Num(packAmount * qty);
  const insTotal = toFixed2Num(insuranceAmount * qty);
  const transTotal = toFixed2Num(transportAmount * qty);

  const totalPrice = toFixed2Num(
    discountedPriceTotal + packTotal + insTotal + transTotal + gstTotal
  );

  return {
    unitPrice,
    discountAmount,
    packAmount,
    insuranceAmount,
    transportAmount,
    taxableUnitPrice: runningBase,
    gstUnitAmount,
    landedUnitPrice,
    totalPrice,
  };
}

function resolveChargeMode(val: string | null | undefined): ChargeMode {
  return String(val ?? '').toLowerCase() === 'percentage' ? 'percent' : 'value';
}

export function createInitialDraft(
  item: RfqMaterialItem,
  submission?: RfqSubmissionSummary | null
): MaterialQuoteDraft {
  const sub = item.submitted_data;
  const hasSubmitted = Boolean(sub);
  const isQuoted = sub ? sub.is_quoted : true;

  return {
    materialDetailId: item.id,
    notQuoted: item.is_disabled || (hasSubmitted && !isQuoted),
    currency: submission?.currency?.toUpperCase() || 'INR',
    unitPrice: sub?.unit_price !== null && sub?.unit_price !== undefined ? String(sub.unit_price) : '',
    discount: sub?.unit_discount !== null && sub?.unit_discount !== undefined ? String(sub.unit_discount) : '0',
    discountMode: resolveChargeMode(submission?.unit_wise_discount),
    pack: sub?.unit_pack !== null && sub?.unit_pack !== undefined ? String(sub.unit_pack) : '0',
    packMode: resolveChargeMode(submission?.unit_wise_pack),
    insurance: sub?.unit_insurance !== null && sub?.unit_insurance !== undefined ? String(sub.unit_insurance) : '0',
    insuranceMode: resolveChargeMode(submission?.unit_wise_insurance),
    transport: sub?.unit_transportation !== null && sub?.unit_transportation !== undefined ? String(sub.unit_transportation) : '0',
    transportMode: resolveChargeMode(submission?.unit_wise_transportation),
    gstId: sub?.gst_id ?? null,
    gstRate: sub?.gst_rate !== null && sub?.gst_rate !== undefined ? toNum(sub.gst_rate) : 0,
    makeDetails: sub?.make_details ?? '',
    quotationSpecs: sub?.quotation_specs ?? '',
    newAttachments: [],
  };
}

export function formatCurrency(
  value: number | string | null | undefined,
  symbol = '₹'
): string {
  const num = toNum(value);
  return `${symbol}${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
