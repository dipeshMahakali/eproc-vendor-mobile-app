import React, { useMemo } from 'react';
import { Control, Controller, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormField } from '@/components/forms';
import {
  AppCard,
  AppDatePicker,
  AppFilePicker,
  AppSelect,
  AppText,
  AppYesNoToggle,
  PickedFile,
} from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import {
  CERTIFICATE_CONFIGS,
  type CertificateConfig,
} from '../schemas/vendor-profile.schema';
import type {
  ProfileLookupsResponse,
  VendorDocumentsMap,
  VendorProfileFormValues,
} from '../types/vendor-profile.types';
import { normalizeLookupOptions } from '../types/vendor-profile.types';

export interface Step4DocumentsProps {
  control: Control<VendorProfileFormValues>;
  lookups?: ProfileLookupsResponse;
  existingDocs: VendorDocumentsMap;
  readOnly: boolean;
}

function CertificateCard({
  cfg,
  control,
  existingDocs,
  readOnly,
}: {
  cfg: CertificateConfig;
  control: Control<VendorProfileFormValues>;
  existingDocs: VendorDocumentsMap;
  readOnly: boolean;
}) {
  const toggleValue = useWatch({ control, name: cfg.toggleField });
  const isYes = String(toggleValue ?? '') === cfg.yesValue;
  const existingUrl = existingDocs[cfg.docKey] ?? null;

  return (
    <View style={styles.certCard}>
      <Controller
        control={control}
        name={cfg.toggleField}
        render={({ field: { value, onChange } }) => (
          <AppYesNoToggle
            label={cfg.title}
            value={String(value ?? '') === cfg.yesValue}
            onChange={(yes) => onChange(yes ? cfg.yesValue : cfg.noValue)}
            readOnly={readOnly}
          />
        )}
      />

      {isYes ? (
        <View style={styles.certFields}>
          <Controller
            control={control}
            name={cfg.expDateField}
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppDatePicker
                label="Expiry Date"
                required={cfg.expDateRequired}
                value={typeof value === 'string' ? value : ''}
                onChange={onChange}
                error={error?.message}
                readOnly={readOnly}
              />
            )}
          />

          <FormField
            control={control}
            name={cfg.certNoField}
            label="Certificate Number"
            placeholder="Enter certificate number"
            required
            readOnly={readOnly}
          />

          <Controller
            control={control}
            name={cfg.docField}
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppFilePicker
                label={`${cfg.title} Document`}
                required={!existingUrl}
                value={(value as PickedFile | null) ?? null}
                existingUrl={existingUrl}
                onChange={onChange}
                error={error?.message}
                readOnly={readOnly}
              />
            )}
          />
        </View>
      ) : null}
    </View>
  );
}

export function Step4Documents({
  control,
  lookups,
  existingDocs,
  readOnly,
}: Step4DocumentsProps) {
  const enterpriseOptions = useMemo(
    () => normalizeLookupOptions(lookups?.enterprise_types),
    [lookups?.enterprise_types]
  );

  return (
    <AppCard style={styles.card}>
      <AppText variant="h3" color="textPrimary">
        Enterprise & Other Documents
      </AppText>
      <AppText variant="caption" color="textMuted" style={styles.subtitle}>
        Select your enterprise category and attach applicable compliance certificates.
      </AppText>

      <View style={styles.fields}>
        <Controller
          control={control}
          name="enterprise"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <AppSelect
              label="Enterprise Type"
              placeholder="Select enterprise type"
              required
              value={value}
              options={enterpriseOptions}
              onChange={onChange}
              error={error?.message}
              readOnly={readOnly}
            />
          )}
        />

        {CERTIFICATE_CONFIGS.map((cfg) => (
          <CertificateCard
            key={cfg.id}
            cfg={cfg}
            control={control}
            existingDocs={existingDocs}
            readOnly={readOnly}
          />
        ))}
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
  certCard: {
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceSubtle,
    gap: spacing.md,
  },
  certFields: {
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
});
