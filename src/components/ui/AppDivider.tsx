import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { colors, spacing } from '@/theme';

export interface AppDividerProps {
  verticalSpacing?: number;
  style?: StyleProp<ViewStyle>;
}

export function AppDivider({
  verticalSpacing = spacing.md,
  style,
}: AppDividerProps) {
  return (
    <View
      style={[
        styles.divider,
        { marginVertical: verticalSpacing },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: colors.borderSubtle,
  },
});
