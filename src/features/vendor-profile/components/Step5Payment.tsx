import React from 'react';
import { Control, Controller, useWatch } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import { FormField } from '@/components/forms';
import {
  AppCard,
  AppDatePicker,
  AppFilePicker,
  AppIcon,
  AppText,
} from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import { getTodayYmd } from '../schemas/vendor-profile.schema';
import type {
  VendorDocumentsMap,
  VendorProfileFormValues,
} from '../types/vendor-profile.types';

export interface Step5PaymentProps {
  control: Control<VendorProfileFormValues>;
  registrationFee: string | number;
  existingDocs: VendorDocumentsMap;
  readOnly: boolean;
}

export function Step5Payment({
  control,
  registrationFee,
  existingDocs,
  readOnly,
}: Step5PaymentProps) {
  const paymentMode = useWatch({ control, name: 'payment_mode' });
  const todayYmd = getTodayYmd();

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
            <AppText variant="caption" color="textSecondary" style={styles.modeLabel}>
              Payment Mode <AppText variant="caption" color="error">*</AppText>
            </AppText>

            <View style={styles.radioGroup}>
              <Pressable
                disabled={readOnly}
                onPress={() => onChange('online')}
                style={[
                  styles.radioCard,
                  value === 'online' && styles.radioCardSelected,
                ]}
              >
                <AppIcon
                  name={value === 'online' ? 'radio-button-on' : 'radio-button-off'}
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
                disabled={readOnly}
                onPress={() => onChange('offline')}
                style={[
                  styles.radioCard,
                  value === 'offline' && styles.radioCardSelected,
                ]}
              >
                <AppIcon
                  name={value === 'offline' ? 'radio-button-on' : 'radio-button-off'}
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
        <View style={styles.feeBox}>
          <AppText variant="caption" color="textSecondary">
            Registration Fee
          </AppText>
          <AppText variant="h2" color="primary" style={styles.feeAmount}>
            ₹ {registrationFee || '0'}
          </AppText>
          <AppText variant="caption" color="textMuted">
            You will be redirected to the secure HDFC payment page upon submission.
          </AppText>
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
  radioText: {
    flex: 1,
  },
  errorText: {
    marginTop: spacing.xs,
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
