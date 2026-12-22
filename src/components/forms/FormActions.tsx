import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { spacing } from '@/theme';

export interface FormActionsProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function FormActions({ children, style }: FormActionsProps) {
  return <View style={[styles.container, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
