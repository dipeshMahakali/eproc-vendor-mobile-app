import React from 'react';
import { Control, useFieldArray } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import { FormField } from '@/components/forms';
import { AppButton, AppCard, AppDivider, AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type { VendorProfileFormValues } from '../types/vendor-profile.types';

const MAX_DEPARTMENT_ROWS = 5;

export interface Step2KeyPersonProps {
  control: Control<VendorProfileFormValues>;
  readOnly: boolean;
  onMaxRowsWarning: () => void;
}

export function Step2KeyPerson({
  control,
  readOnly,
  onMaxRowsWarning,
}: Step2KeyPersonProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'department_emails',
  });

  const handleAddRow = () => {
    if (readOnly) return;
    if (fields.length >= MAX_DEPARTMENT_ROWS) {
      onMaxRowsWarning();
      return;
    }
    append({ department_name: '', department_email: '' });
  };

  return (
    <AppCard style={styles.card}>
      <AppText variant="h3" color="textPrimary">
        Key Person Contact Details
      </AppText>
      <AppText variant="caption" color="textMuted" style={styles.subtitle}>
        Primary contact person and optional department email contacts (up to 5).
      </AppText>

      <View style={styles.fields}>
        <FormField
          control={control}
          name="keypersonname"
          label="Key Person Name"
          placeholder="Enter full name"
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="keypersoncontact"
          label="Key Person Contact Number"
          placeholder="10-digit mobile number"
          keyboardType="phone-pad"
          maxLength={10}
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="keypersonemail"
          label="Key Person Email"
          placeholder="keyperson@company.com"
          keyboardType="email-address"
          autoCapitalize="none"
          required
          readOnly={readOnly}
        />
      </View>

      <AppDivider style={styles.divider} />

      <View style={styles.deptHeader}>
        <View style={styles.deptTitleWrap}>
          <AppText variant="subtitle" color="textPrimary">
            Department Emails
          </AppText>
          <AppText variant="caption" color="textMuted">
            {fields.length} / {MAX_DEPARTMENT_ROWS} added
          </AppText>
        </View>

        {!readOnly ? (
          <AppButton
            title="Add Row"
            variant="outline"
            fullWidth={false}
            leftIcon={<AppIcon name="add" size={16} color="primary" />}
            onPress={handleAddRow}
            style={styles.addBtn}
          />
        ) : null}
      </View>

      {fields.length === 0 ? (
        <AppText variant="caption" color="textMuted" style={styles.emptyText}>
          No department emails added. Tap &quot;Add Row&quot; to add one.
        </AppText>
      ) : (
        <View style={styles.deptList}>
          {fields.map((field, index) => (
            <View key={field.id} style={styles.deptRowCard}>
              <View style={styles.deptRowTop}>
                <AppText variant="label" color="textSecondary">
                  Department #{index + 1}
                </AppText>
                {!readOnly ? (
                  <Pressable
                    onPress={() => remove(index)}
                    hitSlop={8}
                    style={styles.removeBtn}
                  >
                    <AppIcon name="trash-outline" size={16} color="error" />
                    <AppText variant="caption" color="error">
                      Remove
                    </AppText>
                  </Pressable>
                ) : null}
              </View>

              <FormField
                control={control}
                name={`department_emails.${index}.department_name`}
                label="Department Name"
                placeholder="e.g. Accounts, Sales, Quality"
                readOnly={readOnly}
              />

              <FormField
                control={control}
                name={`department_emails.${index}.department_email`}
                label="Department Email"
                placeholder="department@company.com"
                keyboardType="email-address"
                autoCapitalize="none"
                readOnly={readOnly}
              />
            </View>
          ))}
        </View>
      )}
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
  divider: {
    marginVertical: spacing.lg,
  },
  deptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  deptTitleWrap: {
    flex: 1,
  },
  addBtn: {
    height: 38,
    paddingHorizontal: spacing.md,
  },
  emptyText: {
    fontStyle: 'italic',
  },
  deptList: {
    gap: spacing.md,
  },
  deptRowCard: {
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceSubtle,
    gap: spacing.sm,
  },
  deptRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
