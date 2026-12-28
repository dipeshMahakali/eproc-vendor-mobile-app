import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

export interface AppYesNoToggleProps {
  label?: string;
  required?: boolean;
  value: boolean;
  onChange: (value: boolean) => void;
  yesLabel?: string;
  noLabel?: string;
  disabled?: boolean;
  readOnly?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export function AppYesNoToggle({
  label,
  required = false,
  value,
  onChange,
  yesLabel = 'Yes',
  noLabel = 'No',
  disabled = false,
  readOnly = false,
  containerStyle,
}: AppYesNoToggleProps) {
  const isLocked = disabled || readOnly;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <View style={styles.labelRow}>
          <AppText variant="bodyMedium" color="textPrimary" style={styles.labelText}>
            {label}
          </AppText>
          {required ? (
            <AppText variant="caption" color="error" style={styles.requiredMark}>
              *
            </AppText>
          ) : null}
        </View>
      ) : null}

      <View style={styles.segmentRow}>
        <Pressable
          disabled={isLocked}
          onPress={() => onChange(true)}
          style={[
            styles.segmentBtn,
            value && styles.segmentActive,
            isLocked && styles.segmentLocked,
          ]}
        >
          <AppText
            variant="label"
            color={value ? 'textInverse' : 'textSecondary'}
          >
            {yesLabel}
          </AppText>
        </Pressable>

        <Pressable
          disabled={isLocked}
          onPress={() => onChange(false)}
          style={[
            styles.segmentBtn,
            !value && styles.segmentActiveNo,
            isLocked && styles.segmentLocked,
          ]}
        >
          <AppText
            variant="label"
            color={!value ? 'textPrimary' : 'textSecondary'}
          >
            {noLabel}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  labelText: {
    flexShrink: 1,
  },
  requiredMark: {
    marginLeft: 2,
  },
  segmentRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSubtle,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentActiveNo: {
    backgroundColor: colors.surface,
  },
  segmentLocked: {
    opacity: 0.75,
  },
});
