import React from 'react';
import { Control, Controller, useWatch } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import { FormField } from '@/components/forms';
import {
  AppButton,
  AppCard,
  AppDatePicker,
  AppFilePicker,
  AppIcon,
  AppText,
} from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import { getTodayYmd } from '../schemas/vendor-profile.schema';
import type {
  OnlinePaymentUiState,
  VendorDocumentsMap,
  VendorProfileFormValues,
} from '../types/vendor-profile.types';

export interface Step5PaymentProps {
  control: Control<VendorProfileFormValues>;
  registrationFee: string | number;
  existingDocs: VendorDocumentsMap;
  readOnly: boolean;
  onlinePaymentState: OnlinePaymentUiState;
  checkingPaymentStatus?: boolean;
  onRefreshPaymentStatus?: (orderId: string | number) => void;
  onDownloadInvoice?: (
    invoiceUrl: string | null | undefined,
    orderId: string | number
  ) => void;
}

export function Step5Payment({
  control,
  registrationFee,
  existingDocs,
  readOnly,
  onlinePaymentState,
  checkingPaymentStatus = false,
  onRefreshPaymentStatus,
  onDownloadInvoice,
}: Step5PaymentProps) {
  const paymentMode = useWatch({ control, name: 'payment_mode' });
  const todayYmd = getTodayYmd();
  const isOnlinePaid = onlinePaymentState.status === 'success';
  const modeLocked = readOnly || isOnlinePaid;

  return (
    <AppCard style={styles.card}>
      <AppText variant="h3" color="textPrimary">
        Registration Payment Details
      </AppText>
      <AppText variant="caption" color="textMuted" style={styles.subtitle}>
        Choose your payment method to complete vendor registration.
      </AppText>

      <Controller
        control={control}
        name="payment_mode"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <View style={styles.modeSection}>
            <AppText
              variant="caption"
              color="textSecondary"
              style={styles.modeLabel}
            >
              Payment Mode{' '}
              <AppText variant="caption" color="error">
                *
              </AppText>
            </AppText>

            <View style={styles.radioGroup}>
              <Pressable
                disabled={modeLocked}
                onPress={() => onChange('online')}
                style={[
                  styles.radioCard,
                  value === 'online' && styles.radioCardSelected,
                ]}
              >
                <AppIcon
                  name={
                    value === 'online' ? 'radio-button-on' : 'radio-button-off'
                  }
                  size={20}
                  color={value === 'online' ? 'primary' : 'textMuted'}
                />
                <View style={styles.radioText}>
                  <AppText variant="bodyMedium" color="textPrimary">
                    Online Payment (HDFC Gateway)
                  </AppText>
                  <AppText variant="caption" color="textMuted">
                    Pay via UPI, NetBanking, or Card
                  </AppText>
                </View>
              </Pressable>

              <Pressable
                disabled={modeLocked}
                onPress={() => onChange('offline')}
                style={[
                  styles.radioCard,
                  value === 'offline' && styles.radioCardSelected,
                  isOnlinePaid && styles.radioCardDisabled,
                ]}
              >
                <AppIcon
                  name={
                    value === 'offline' ? 'radio-button-on' : 'radio-button-off'
                  }
                  size={20}
                  color={value === 'offline' ? 'primary' : 'textMuted'}
                />
                <View style={styles.radioText}>
                  <AppText variant="bodyMedium" color="textPrimary">
                    Offline Payment (DD / UTR)
                  </AppText>
                  <AppText variant="caption" color="textMuted">
                    Submit Demand Draft or UTR reference details
                  </AppText>
                </View>
              </Pressable>
            </View>

            {error?.message ? (
              <AppText variant="caption" color="error" style={styles.errorText}>
                {error.message}
              </AppText>
            ) : null}
          </View>
        )}
      />

      {paymentMode === 'online' ? (
        <View style={styles.onlineSection}>
          {onlinePaymentState.status === 'success' ? (
            <View style={styles.successBox}>
              <View style={styles.statusHeader}>
                <AppIcon
                  name="checkmark-circle"
                  size={20}
                  color="success"
                />
                <AppText variant="bodyMedium" color="success">
                  Payment Completed
                </AppText>
              </View>
              <AppText variant="caption" color="textSecondary">
                Order ID: {String(onlinePaymentState.orderId)}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                Amount Paid: ₹{' '}
                {onlinePaymentState.amount ?? registrationFee ?? '0'}
              </AppText>
              {onlinePaymentState.transactionDate ? (
                <AppText variant="caption" color="textSecondary">
                  Date: {onlinePaymentState.transactionDate}
                </AppText>
              ) : null}
              <AppText variant="caption" color="textMuted" style={styles.hint}>
                Click &ldquo;Submit Profile&rdquo; below to finalize your
                vendor registration.
              </AppText>
              {onDownloadInvoice ? (
                <AppButton
                  title="Download Invoice"
                  variant="outline"
                  leftIcon={
                    <AppIcon
                      name="download-outline"
                      size={16}
                      color="primary"
                    />
                  }
                  onPress={() =>
                    onDownloadInvoice(
                      onlinePaymentState.invoiceUrl,
                      onlinePaymentState.orderId
                    )
                  }
                  style={styles.inlineBtn}
                />
              ) : null}
            </View>
          ) : null}

          {onlinePaymentState.status === 'pending' ? (
            <View style={styles.pendingBox}>
              <View style={styles.statusHeader}>
                <AppIcon name="time-outline" size={20} color="warning" />
                <AppText variant="bodyMedium" color="warning">
                  Payment Pending Confirmation
                </AppText>
              </View>
              <AppText variant="caption" color="textSecondary">
                {onlinePaymentState.message ||
                  'Your payment is awaiting confirmation from the gateway.'}
              </AppText>
              {onRefreshPaymentStatus ? (
                <AppButton
                  title="Refresh Payment Status"
                  variant="outline"
                  loading={checkingPaymentStatus}
                  onPress={() =>
                    onRefreshPaymentStatus(onlinePaymentState.orderId)
                  }
                  style={styles.inlineBtn}
                />
              ) : null}
            </View>
          ) : null}

          {onlinePaymentState.status === 'failed' ? (
            <View style={styles.failedBox}>
              <View style={styles.statusHeader}>
                <AppIcon name="close-circle" size={20} color="error" />
                <AppText variant="bodyMedium" color="error">
                  Payment Failed
                </AppText>
              </View>
              <AppText variant="caption" color="textSecondary">
                {onlinePaymentState.message ||
                  'Payment was not completed. Tap "Retry Payment" below to try again.'}
              </AppText>
            </View>
          ) : null}

          {onlinePaymentState.status !== 'success' ? (
            <View style={styles.feeBox}>
              <AppText variant="caption" color="textSecondary">
                Registration Fee
              </AppText>
              <AppText variant="h2" color="primary" style={styles.feeAmount}>
                ₹ {registrationFee || '0'}
              </AppText>
              <AppText variant="caption" color="textMuted">
                You will be redirected to the secure HDFC payment page and
                returned here upon completion.
              </AppText>
            </View>
          ) : null}
        </View>
      ) : null}

      {paymentMode === 'offline' ? (
        <View style={styles.offlineFields}>
          <FormField
            control={control}
            name="utr_rf_no"
            label="DD Number / UTR Ref No."
            placeholder="Enter DD or UTR number (max 20 chars)"
            maxLength={20}
            required
            readOnly={readOnly}
          />

          <Controller
            control={control}
            name="utr_date"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppDatePicker
                label="DD / UTR Date"
                required
                value={value}
                onChange={onChange}
                maxDate={todayYmd}
                error={error?.message}
                readOnly={readOnly}
              />
            )}
          />

          <FormField
            control={control}
            name="utr_bankname"
            label="Bank Name"
            placeholder="Enter issuing bank name"
            required
            readOnly={readOnly}
          />

          <Controller
            control={control}
            name="utr_attachment"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppFilePicker
                label="DD / UTR Receipt Attachment"
                required={!existingDocs.utr_attachment}
                value={value}
                existingUrl={existingDocs.utr_attachment}
                onChange={onChange}
                error={error?.message}
                readOnly={readOnly}
              />
            )}
          />
        </View>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  modeSection: {
    marginBottom: spacing.lg,
  },
  modeLabel: {
    fontWeight: '500',
    marginBottom: spacing.sm,
  },
  radioGroup: {
    gap: spacing.sm,
  },
  radioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  radioCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  radioCardDisabled: {
    opacity: 0.5,
  },
  radioText: {
    flex: 1,
  },
  errorText: {
    marginTop: spacing.xs,
  },
  onlineSection: {
    gap: spacing.md,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xxs,
  },
  successBox: {
    backgroundColor: colors.successLight,
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  pendingBox: {
    backgroundColor: colors.warningLight,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  failedBox: {
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  hint: {
    marginTop: spacing.xs,
  },
  inlineBtn: {
    marginTop: spacing.sm,
    height: 40,
  },
  feeBox: {
    backgroundColor: colors.accentSurface,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  feeAmount: {
    marginVertical: spacing.xxs,
  },
  offlineFields: {
    gap: spacing.md,
  },
});
