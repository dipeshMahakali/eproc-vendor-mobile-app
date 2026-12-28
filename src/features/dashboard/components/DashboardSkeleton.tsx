import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

export function DashboardSkeleton() {
  return (
    <View style={styles.container}>
      <View style={styles.headerBlock} />
      <View style={styles.heroCard} />
      <View style={styles.row}>
        <View style={styles.smallCard} />
        <View style={styles.smallCard} />
        <View style={styles.smallCard} />
      </View>
      <View style={styles.chartCard} />
      <View style={styles.listCard} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  headerBlock: {
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSubtle,
  },
  heroCard: {
    height: 108,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceSubtle,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  smallCard: {
    flex: 1,
    height: 80,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSubtle,
  },
  chartCard: {
    height: 260,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceSubtle,
  },
  listCard: {
    height: 180,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceSubtle,
  },
});
