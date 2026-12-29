import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { AppToast, type ToastState } from '@/components/feedback';
import { AppScreen, KeyboardWrapper } from '@/components/layout';
import { AppButton, AppCard, AppIcon, AppText } from '@/components/ui';
import { useLogoutMutation, useSession } from '@/features/auth/hooks/useAuth';
import { getVendorValidityInfo } from '@/features/auth/utils/gate';
import type { ApiError } from '@/services/api/api.types';
import { colors, spacing } from '@/theme';

import {
  type CheckoutSession,
  PaymentCheckoutModal,
} from '../components/PaymentCheckoutModal';
import {
  PaymentResultModal,
  type PaymentModalState,
} from '../components/PaymentResultModal';
import { Step1Organization } from '../components/Step1Organization';
import { Step2KeyPerson } from '../components/Step2KeyPerson';
import { Step3Banking } from '../components/Step3Banking';
import { Step4Documents } from '../components/Step4Documents';
import { Step5Payment } from '../components/Step5Payment';
import { WizardStepper } from '../components/WizardStepper';
import {
  useInitiatePaymentMutation,
  usePaymentStatusMutation,
  useProfileLookupsQuery,
  useSubmitVendorProfileMutation,
  useVendorProfileQuery,
} from '../hooks/useVendorProfile';
import {
  mapServerFieldToFormPath,
  mapServerFieldToStep,
  validateStep,
  type WizardStepNumber,
} from '../schemas/vendor-profile.schema';
import type {
  OnlinePaymentUiState,
  VendorProfileFormValues,
} from '../types/vendor-profile.types';
import {
  buildVendorProfileFormData,
  DEFAULT_VENDOR_PROFILE_VALUES,
  mapProfileResponseToFormValues,
} from '../utils/form-data';

export function VendorProfileScreen() {
  const { user, refreshUser } = useSession();
  const logoutMutation = useLogoutMutation();

  const profileQuery = useVendorProfileQuery();
  const lookupsQuery = useProfileLookupsQuery();
  const submitProfile = useSubmitVendorProfileMutation();
  const initiatePayment = useInitiatePaymentMutation();
  const paymentStatusMutation = usePaymentStatusMutation();

  const [currentStep, setCurrentStep] = useState<WizardStepNumber>(1);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [errorSteps, setErrorSteps] = useState<Set<WizardStepNumber>>(new Set());

  const [paymentModal, setPaymentModal] = useState<PaymentModalState | null>(null);
  const [checkoutSession, setCheckoutSession] =
    useState<CheckoutSession | null>(null);
  const [onlinePaymentState, setOnlinePaymentState] =
    useState<OnlinePaymentUiState>({ status: 'idle' });
  const [isDraftSaving, setIsDraftSaving] = useState(false);

  const {
    control,
    reset,
    getValues,
    setValue,
    setError,
    clearErrors,
  } = useForm<VendorProfileFormValues>({
    defaultValues: DEFAULT_VENDOR_PROFILE_VALUES,
    mode: 'onBlur',
  });

  const profileData = profileQuery.data;
  const validity = getVendorValidityInfo(user);
  const paymentMode = useWatch({ control, name: 'payment_mode' });

  const paymentDone = useMemo(() => {
    if (validity.isExpired) {
      return false;
    }
    const raw =
      profileData?.payment_done ?? profileData?.vendor_details?.payment_done;
    return raw === true || Number(raw) === 1;
  }, [profileData, validity.isExpired]);

  const isProfileUpdated = useMemo(() => {
    const raw =
      profileData?.is_profile_update ??
      profileData?.vendor_details?.is_profile_update;
    return raw === true || Number(raw) === 1;
  }, [profileData]);

  const maxStep: WizardStepNumber = paymentDone ? 4 : 5;
  const existingDocs = useMemo(
    () => profileData?.documents ?? {},
    [profileData?.documents]
  );

  useEffect(() => {
    if (profileData) {
      reset(mapProfileResponseToFormValues(profileData));
      const latestTx = profileData.latest_transaction;
      if (
        latestTx &&
        latestTx.payment_method_type === 'online' &&
        latestTx.status === 'success' &&
        latestTx.orderid
      ) {
        setOnlinePaymentState({
          status: 'success',
          orderId: latestTx.orderid,
          amount: profileData.registration_fee,
          transactionDate: latestTx.transaction_date,
        });
      }
    }
  }, [profileData, reset]);

  useEffect(() => {
    // Mirrors Laravel CheckProfileUpdate: once profile is updated and payment is valid
    // (and 3-year validity has not expired), redirect to Dashboard.
    if (profileData && isProfileUpdated && paymentDone && !validity.isExpired) {
      router.replace('/(app)');
    }
  }, [profileData, isProfileUpdated, paymentDone, validity.isExpired]);

  useEffect(() => {
    if (paymentDone && currentStep === 5) {
      setCurrentStep(4);
    }
  }, [paymentDone, currentStep]);

  const showToast = (message: string, type: ToastState['type'] = 'info') => {
    setToast({ message, type });
  };

  const applyStepErrors = (
    step: WizardStepNumber,
    errorsMap: Record<string, string>
  ): boolean => {
    const entries = Object.entries(errorsMap);
    if (entries.length === 0) {
      setErrorSteps((prev) => {
        if (!prev.has(step)) return prev;
        const next = new Set(prev);
        next.delete(step);
        return next;
      });
      return true;
    }

    for (const [field, message] of entries) {
      setError(field as keyof VendorProfileFormValues, {
        type: 'manual',
        message,
      });
    }
    setErrorSteps((prev) => new Set(prev).add(step));
    return false;
  };

  const handleSelectStep = (targetStep: WizardStepNumber) => {
    if (targetStep === currentStep) return;
    if (targetStep > maxStep) return;

    if (targetStep > currentStep) {
      clearErrors();
      const errorsMap = validateStep(
        currentStep,
        getValues(),
        existingDocs,
        paymentDone
      );
      if (!applyStepErrors(currentStep, errorsMap)) {
        showToast('Please fix the highlighted errors before continuing.', 'warning');
        return;
      }
    }
    setCurrentStep(targetStep);
  };

  const handleNext = () => {
    clearErrors();
    const errorsMap = validateStep(
      currentStep,
      getValues(),
      existingDocs,
      paymentDone
    );
    if (!applyStepErrors(currentStep, errorsMap)) {
      showToast('Please fix the highlighted errors before continuing.', 'warning');
      return;
    }
    if (currentStep < maxStep) {
      setCurrentStep((prev) => (prev + 1) as WizardStepNumber);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as WizardStepNumber);
    }
  };

  const handleServerValidationErrors = (apiErr: ApiError) => {
    const serverErrors = apiErr.errors;
    if (!serverErrors || typeof serverErrors !== 'object') {
      showToast(apiErr.message || 'Submission failed. Please try again.', 'error');
      return;
    }

    clearErrors();
    const stepsWithErrors = new Set<WizardStepNumber>();
    let firstErrorStep: WizardStepNumber | null = null;

    for (const [rawField, messages] of Object.entries(serverErrors)) {
      const msg = Array.isArray(messages)
        ? String(messages[0] ?? 'Invalid value')
        : String(messages ?? 'Invalid value');
      const formPath = mapServerFieldToFormPath(rawField);
      const step = mapServerFieldToStep(rawField);
      stepsWithErrors.add(step);
      if (firstErrorStep === null || step < firstErrorStep) {
        firstErrorStep = step;
      }
      setError(formPath as keyof VendorProfileFormValues, {
        type: 'server',
        message: msg,
      });
    }

    setErrorSteps(stepsWithErrors);
    if (firstErrorStep !== null) {
      setCurrentStep(firstErrorStep);
    }
    showToast(
      apiErr.message || 'Please fix the validation errors highlighted below.',
      'error'
    );
  };

  const handleCheckPaymentStatus = async (orderId: string | number) => {
    try {
      const statusRes = await paymentStatusMutation.mutateAsync(orderId);
      if (statusRes.status === 'success') {
        setOnlinePaymentState({
          status: 'success',
          orderId: statusRes.order_id ?? orderId,
          amount: profileData?.registration_fee,
          transactionDate: statusRes.transaction_date,
          invoiceUrl: statusRes.invoice_url,
          message: statusRes.message,
        });
        setCurrentStep(5);
        showToast(
          'Payment completed successfully. Click Submit Profile to finish.',
          'success'
        );
      } else if (
        statusRes.status === 'pending' ||
        statusRes.status === 'authorized'
      ) {
        setOnlinePaymentState({
          status: 'pending',
          orderId: statusRes.order_id ?? orderId,
          message:
            statusRes.message ||
            'Your payment is currently pending confirmation. Please refresh in a moment.',
        });
        setCurrentStep(5);
        showToast('Payment is pending confirmation.', 'warning');
      } else {
        setOnlinePaymentState({
          status: 'failed',
          orderId: statusRes.order_id ?? orderId,
          message:
            statusRes.message ||
            'Payment was not completed. Please retry payment.',
        });
        setCurrentStep(5);
        showToast('Payment was not completed. You can retry.', 'error');
      }
    } catch (err) {
      const apiErr = err as ApiError;
      showToast(apiErr.message || 'Unable to verify payment status.', 'error');
    }
  };

  const handleDownloadInvoice = async (
    invoiceUrl: string | null | undefined,
    orderId: string | number
  ) => {
    if (!invoiceUrl) {
      showToast(`Invoice for ${orderId} is not ready yet.`, 'warning');
      return;
    }
    try {
      await WebBrowser.openBrowserAsync(invoiceUrl);
    } catch {
      await Linking.openURL(invoiceUrl);
    }
  };

  const launchPaymentBrowser = async (
    paymentUrl: string,
    orderId: string | number,
    redirectUrl: string
  ) => {
    if (Platform.OS !== 'web') {
      setCheckoutSession({ paymentUrl, orderId });
      return;
    }

    try {
      await WebBrowser.openAuthSessionAsync(paymentUrl, redirectUrl);
    } catch {
      try {
        await WebBrowser.openBrowserAsync(paymentUrl);
      } catch {
        await Linking.openURL(paymentUrl);
      }
    }
    await handleCheckPaymentStatus(orderId);
  };

  const handleSaveDraft = async () => {
    setIsDraftSaving(true);
    try {
      const formData = buildVendorProfileFormData(getValues(), true, paymentDone);
      await submitProfile.mutateAsync(formData);
      showToast('Draft saved successfully.', 'success');
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 422) {
        handleServerValidationErrors(apiErr);
      } else {
        showToast(apiErr.message || 'Failed to save draft.', 'error');
      }
    } finally {
      setIsDraftSaving(false);
    }
  };

  const handleFinalSubmit = async () => {
    clearErrors();

    const values = getValues();
    const effectivePaymentDone =
      paymentDone || onlinePaymentState.status === 'success';
    const stepsToValidate: WizardStepNumber[] = effectivePaymentDone
      ? [1, 2, 3, 4]
      : [1, 2, 3, 4, 5];

    const invalidSteps = new Set<WizardStepNumber>();
    let firstInvalid: WizardStepNumber | null = null;

    for (const s of stepsToValidate) {
      const errs = validateStep(s, values, existingDocs, effectivePaymentDone);
      if (Object.keys(errs).length > 0) {
        applyStepErrors(s, errs);
        invalidSteps.add(s);
        if (firstInvalid === null) firstInvalid = s;
      }
    }

    if (firstInvalid !== null) {
      setErrorSteps(invalidSteps);
      setCurrentStep(firstInvalid);
      showToast('Please complete all required fields.', 'warning');
      return;
    }

    setErrorSteps(new Set());
    setIsDraftSaving(false);

    // Step 5 Online Payment: initiate HDFC checkout first, return to Step 5, then submit
    if (paymentMode === 'online' && !effectivePaymentDone) {
      try {
        const redirectUrl = Linking.createURL('/paymentResponse');
        const initRes = await initiatePayment.mutateAsync(redirectUrl);
        if (initRes.status === 'already_paid') {
          setOnlinePaymentState({
            status: 'success',
            orderId: initRes.order_id ?? 'PAID',
            amount: initRes.amount ?? profileData?.registration_fee,
          });
          showToast(
            'Payment already completed. Click Submit Profile to finish.',
            'success'
          );
          return;
        }
        if (
          initRes.status === 'payment_initiated' &&
          initRes.payment_url &&
          initRes.order_id
        ) {
          await launchPaymentBrowser(
            initRes.payment_url,
            initRes.order_id,
            redirectUrl
          );
          return;
        }
        showToast(initRes.message || 'Unable to start payment.', 'error');
      } catch (err) {
        const apiErr = err as ApiError;
        showToast(apiErr.message || 'Unable to initiate payment.', 'error');
      }
      return;
    }

    try {
      const formData = buildVendorProfileFormData(
        values,
        false,
        effectivePaymentDone
      );
      const res = await submitProfile.mutateAsync(formData);

      if (res.status === 'payment_initiated' && res.payment_url && res.order_id) {
        const redirectUrl = Linking.createURL('/paymentResponse');
        await launchPaymentBrowser(res.payment_url, res.order_id, redirectUrl);
        return;
      }

      if (res.status === 'profile_updated') {
        await refreshUser();
        router.replace('/(app)');
        return;
      }

      if (res.status === 'offline_submitted') {
        setPaymentModal({
          kind: 'success',
          title: 'Profile & Payment Submitted',
          message:
            res.message ||
            'Your vendor profile and payment details have been submitted for admin review and activation.',
          orderId: res.order_id,
          invoiceUrl: res.invoice_url,
        });
        return;
      }

      showToast(res.message || 'Profile submitted.', 'success');
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 422) {
        handleServerValidationErrors(apiErr);
      } else {
        showToast(apiErr.message || 'Unable to submit profile.', 'error');
      }
    }
  };

  const handleGoToDashboard = async () => {
    setPaymentModal(null);
    await refreshUser();
    router.replace('/(app)');
  };

  if (profileQuery.isLoading || lookupsQuery.isLoading) {
    return (
      <AppScreen contentStyle={styles.centerBox}>
        <ActivityIndicator size="large" color={colors.primary} />
        <AppText variant="body" color="textSecondary" style={styles.loadingText}>
          Loading vendor profile...
        </AppText>
      </AppScreen>
    );
  }

  if (profileQuery.isError) {
    return (
      <AppScreen contentStyle={styles.centerBox}>
        <AppCard style={styles.errorCard}>
          <AppText variant="h3" color="error">
            Unable to load profile
          </AppText>
          <AppText variant="body" color="textSecondary" style={styles.errorDesc}>
            {(profileQuery.error as unknown as ApiError | undefined)?.message ||
              'Please check your connection and try again.'}
          </AppText>
          <AppButton
            title="Retry"
            onPress={() => {
              void profileQuery.refetch();
              void lookupsQuery.refetch();
            }}
          />
        </AppCard>
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <AppToast toast={toast} onDismiss={() => setToast(null)} />

      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <AppText variant="h3" color="primary">
            Vendor Registration
          </AppText>
          <AppText variant="caption" color="textMuted">
            Step {currentStep} of {maxStep}
          </AppText>
        </View>

        <AppButton
          title="Sign Out"
          variant="outline"
          fullWidth={false}
          loading={logoutMutation.isPending}
          onPress={() => logoutMutation.mutate()}
          style={styles.signOutBtn}
        />
      </View>

      {validity.isExpired ? (
        <View style={styles.expiredBanner}>
          <AppIcon name="warning-outline" size={18} color="error" />
          <AppText variant="caption" color="error" style={styles.bannerText}>
            Your 3-year vendor registration validity has expired. Please review
            your profile and complete the renewal payment to continue using the
            portal.
          </AppText>
        </View>
      ) : !paymentDone ? (
        <View style={styles.noticeBanner}>
          <AppIcon name="information-circle-outline" size={18} color="accent" />
          <AppText variant="caption" color="accent" style={styles.bannerText}>
            Complete your profile and registration payment to unlock portal
            access.
          </AppText>
        </View>
      ) : null}

      <View style={styles.stepperWrap}>
        <WizardStepper
          currentStep={currentStep}
          hidePaymentStep={paymentDone}
          errorSteps={errorSteps}
          onSelectStep={handleSelectStep}
        />
      </View>

      <KeyboardWrapper contentContainerStyle={styles.scrollContent}>
        {currentStep === 1 ? (
          <Step1Organization
            control={control}
            setValue={setValue}
            lookups={lookupsQuery.data}
            existingDocs={existingDocs}
            readOnly={false}
          />
        ) : null}

        {currentStep === 2 ? (
          <Step2KeyPerson
            control={control}
            readOnly={false}
            onMaxRowsWarning={() =>
              showToast('Maximum 5 department email rows allowed.', 'warning')
            }
          />
        ) : null}

        {currentStep === 3 ? (
          <Step3Banking
            control={control}
            existingDocs={existingDocs}
            readOnly={false}
          />
        ) : null}

        {currentStep === 4 ? (
          <Step4Documents
            control={control}
            lookups={lookupsQuery.data}
            existingDocs={existingDocs}
            readOnly={false}
          />
        ) : null}

        {currentStep === 5 && !paymentDone ? (
          <Step5Payment
            control={control}
            registrationFee={profileData?.registration_fee ?? '0'}
            existingDocs={existingDocs}
            readOnly={false}
            onlinePaymentState={onlinePaymentState}
            checkingPaymentStatus={paymentStatusMutation.isPending}
            onRefreshPaymentStatus={(orderId) =>
              void handleCheckPaymentStatus(orderId)
            }
            onDownloadInvoice={(url, orderId) =>
              void handleDownloadInvoice(url, orderId)
            }
          />
        ) : null}

        <View style={styles.footerActions}>
          <View style={styles.navRow}>
            {currentStep > 1 ? (
              <AppButton
                title="Previous"
                variant="outline"
                fullWidth={false}
                onPress={handlePrevious}
                style={styles.flexBtn}
              />
            ) : (
              <AppButton
                title="Save Draft"
                variant="secondary"
                fullWidth={false}
                loading={submitProfile.isPending && isDraftSaving}
                onPress={handleSaveDraft}
                style={styles.flexBtn}
              />
            )}

            {currentStep < maxStep ? (
              <AppButton
                title="Next"
                fullWidth={false}
                onPress={handleNext}
                style={styles.flexBtn}
              />
            ) : (
              <AppButton
                title={
                  paymentDone || onlinePaymentState.status === 'success'
                    ? 'Submit Profile'
                    : paymentMode === 'online'
                      ? onlinePaymentState.status === 'failed'
                        ? 'Retry Payment'
                        : 'Pay Registration Fee'
                      : 'Submit'
                }
                fullWidth={false}
                loading={
                  (submitProfile.isPending && !isDraftSaving) ||
                  initiatePayment.isPending ||
                  paymentStatusMutation.isPending
                }
                onPress={handleFinalSubmit}
                style={styles.flexBtn}
              />
            )}
          </View>

          {currentStep > 1 ? (
            <AppButton
              title="Save Draft"
              variant="secondary"
              loading={submitProfile.isPending && isDraftSaving}
              onPress={handleSaveDraft}
            />
          ) : null}
        </View>
      </KeyboardWrapper>

      <PaymentCheckoutModal
        session={checkoutSession}
        onComplete={(orderId) => {
          setCheckoutSession(null);
          void handleCheckPaymentStatus(orderId);
        }}
        onCancel={(orderId) => {
          setCheckoutSession(null);
          void handleCheckPaymentStatus(orderId);
        }}
      />

      <PaymentResultModal
        state={paymentModal}
        refreshing={paymentStatusMutation.isPending}
        onRefreshStatus={handleCheckPaymentStatus}
        onRetryPayment={() => {
          setPaymentModal(null);
          void handleFinalSubmit();
        }}
        onGoToDashboard={handleGoToDashboard}
        onClose={() => setPaymentModal(null)}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  loadingText: {
    marginTop: spacing.md,
  },
  errorCard: {
    maxWidth: 400,
    width: '100%',
    gap: spacing.md,
  },
  errorDesc: {
    marginBottom: spacing.xs,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  topBarLeft: {
    flex: 1,
  },
  signOutBtn: {
    height: 36,
    paddingHorizontal: spacing.md,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    backgroundColor: colors.accentSurface,
    borderBottomWidth: 1,
    borderBottomColor: colors.accentBorder,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  expiredBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    backgroundColor: colors.errorLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.error,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  bannerText: {
    flex: 1,
    fontWeight: '500',
  },
  stepperWrap: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    paddingHorizontal: spacing.sm,
  },
  scrollContent: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  footerActions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  navRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexBtn: {
    flex: 1,
  },
});
