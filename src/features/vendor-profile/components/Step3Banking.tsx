import React from 'react';
import { Control, Controller, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormField } from '@/components/forms';
import { AppCard, AppFilePicker, AppText } from '@/components/ui';
import { spacing } from '@/theme';

import type {
  VendorDocumentsMap,
  VendorProfileFormValues,
} from '../types/vendor-profile.types';

export interface Step3BankingProps {
  control: Control<VendorProfileFormValues>;
  existingDocs: VendorDocumentsMap;
  readOnly: boolean;
}

export function Step3Banking({
  control,
  existingDocs,
  readOnly,
}: Step3BankingProps) {
  const accountNumber = useWatch({ control, name: 'account_number' });
  const confirmAccountNumber = useWatch({
    control,
    name: 'confirm_account_number',
  });
  const liveMismatchError =
    confirmAccountNumber.length > 0 &&
    accountNumber.trim() !== confirmAccountNumber.trim()
      ? 'Account numbers do not match.'
      : undefined;

  return (
    <AppCard style={styles.card}>
      <AppText variant="h3" color="textPrimary">
        Organization Banking Details
      </AppText>
      <AppText variant="caption" color="textMuted" style={styles.subtitle}>
        Provide bank account details for vendor payments and settlements.
      </AppText>

      <View style={styles.fields}>
        <FormField
          control={control}
          name="account_number"
          label="Account Number"
          placeholder="9 to 18 digits"
          keyboardType="number-pad"
          maxLength={18}
          transformText={(text) => text.replace(/\D/g, '')}
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="confirm_account_number"
          label="Confirm Account Number"
          placeholder="Re-enter account number"
          keyboardType="number-pad"
          maxLength={18}
          transformText={(text) => text.replace(/\D/g, '')}
          helperText={liveMismatchError}
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="beneficiary_name"
          label="Beneficiary Name"
          placeholder="Name as per bank records"
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="bank_name"
          label="Bank Name"
          placeholder="Enter bank name"
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="ifsc_code"
          label="IFSC Code"
          placeholder="SBIN0001234"
          autoCapitalize="characters"
          maxLength={11}
          transformText={(text) => text.toUpperCase()}
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="branch_name"
          label="Branch Name"
          placeholder="Optional branch name"
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="bank_address"
          label="Bank Address"
          placeholder="Optional bank address"
          multiline
          numberOfLines={2}
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="bank_city"
          label="Bank City"
          placeholder="Optional bank city"
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="branch_code"
          label="Branch Code"
          placeholder="Optional branch code"
          readOnly={readOnly}
        />

        <Controller
          control={control}
          name="cheque_passbook"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <AppFilePicker
              label="Cancelled Cheque / Passbook"
              required={!existingDocs.cheque_passbook}
              value={value}
              existingUrl={existingDocs.cheque_passbook}
              onChange={onChange}
              error={error?.message}
              readOnly={readOnly}
            />
          )}
        />
      </View>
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
  fields: {
    gap: spacing.md,
  },
});
