import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

export interface AppCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  labelNode?: React.ReactNode;
  error?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AppCheckbox({
  checked,
  onChange,
  label,
  labelNode,
  error,
  disabled = false,
  style,
}: AppCheckboxProps) {
  return (
    <View style={style}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={label ?? 'Checkbox'}
          accessibilityState={{ checked, disabled }}
          disabled={disabled}
          hitSlop={spacing.xs}
          onPress={() => onChange(!checked)}
          style={styles.checkboxHitArea}
        >
          <View
            style={[
              styles.box,
              checked && styles.boxChecked,
              Boolean(error) && styles.boxError,
              disabled && styles.boxDisabled,
            ]}
          >
            {checked ? (
              <AppIcon name="checkmark" size={14} color="textInverse" />
            ) : null}
          </View>
        </Pressable>

        {labelNode ? (
          <View style={styles.labelContainer}>{labelNode}</View>
        ) : label ? (
          <Pressable
            disabled={disabled}
            onPress={() => onChange(!checked)}
            style={styles.labelContainer}
          >
            <AppText variant="label" color="textSecondary" style={styles.labelText}>
              {label}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <AppText variant="caption" color="error" style={styles.errorText}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  checkboxHitArea: {
    minWidth: 32,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: radius.xs,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  boxError: {
    borderColor: colors.error,
  },
  boxDisabled: {
    backgroundColor: colors.disabledBackground,
    borderColor: colors.disabledText,
  },
  labelContainer: {
    flex: 1,
  },
  labelText: {
    flexShrink: 1,
  },
  errorText: {
    marginTop: spacing.xxs,
  },
});
