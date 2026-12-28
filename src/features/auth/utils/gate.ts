import type { VendorUser } from '../types/auth.types';

/**
 * Determines whether the authenticated vendor must complete
 * profile registration and payment before accessing the Dashboard
 * (mirrors Laravel `CheckProfileUpdate` middleware).
 */
export function needsProfileRegistration(user: VendorUser | null): boolean {
  if (!user) {
    return false;
  }

  const vendorDetails = user.vendor_details ?? user.vendorDetails;
  const rawProfileUpdate =
    user.is_profile_update ?? vendorDetails?.is_profile_update;
  const rawPaymentDone = user.payment_done ?? vendorDetails?.payment_done;

  const profileIncomplete =
    rawProfileUpdate === 0 ||
    rawProfileUpdate === false ||
    Number(rawProfileUpdate) === 0;

  const paymentIncomplete =
    rawPaymentDone === false ||
    rawPaymentDone === 0 ||
    Number(rawPaymentDone) === 0;

  return profileIncomplete || paymentIncomplete;
}

export interface VendorValidityInfo {
  isPendingActivation: boolean;
  activatedDate: Date | null;
  expiryDate: Date | null;
  daysUntilExpiry: number | null;
  isExpired: boolean;
  showWarning: boolean;
}

/**
 * Computes admin activation status and 3-year vendor validity
 * (mirrors Laravel `VendorController::index` and `EnsureVendorApiAccess`).
 */
export function getVendorValidityInfo(
  user: VendorUser | null
): VendorValidityInfo {
  if (!user) {
    return {
      isPendingActivation: false,
      activatedDate: null,
      expiryDate: null,
      daysUntilExpiry: null,
      isExpired: false,
      showWarning: false,
    };
  }

  const vendorDetails = user.vendor_details ?? user.vendorDetails;
  const activatedRaw = vendorDetails?.activated_date;
  const isActive =
    user.is_active === undefined || user.is_active === null
      ? Boolean(activatedRaw)
      : user.is_active === true || Number(user.is_active) === 1;

  const isPendingActivation = !isActive || !activatedRaw;

  if (!activatedRaw) {
    return {
      isPendingActivation,
      activatedDate: null,
      expiryDate: null,
      daysUntilExpiry: null,
      isExpired: false,
      showWarning: false,
    };
  }

  const activatedDate = new Date(activatedRaw);
  if (Number.isNaN(activatedDate.getTime())) {
    return {
      isPendingActivation,
      activatedDate: null,
      expiryDate: null,
      daysUntilExpiry: null,
      isExpired: false,
      showWarning: false,
    };
  }

  const expiryDate = new Date(activatedDate.getTime());
  expiryDate.setFullYear(expiryDate.getFullYear() + 3);

  const now = new Date();
  const diffMs = expiryDate.getTime() - now.getTime();
  const daysUntilExpiry = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const isExpired = now.getTime() > expiryDate.getTime();
  const showWarning =
    (daysUntilExpiry <= 15 && daysUntilExpiry >= 0) || isExpired;

  return {
    isPendingActivation,
    activatedDate,
    expiryDate,
    daysUntilExpiry,
    isExpired,
    showWarning,
  };
}
