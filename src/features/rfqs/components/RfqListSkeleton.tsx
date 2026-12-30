import React from 'react';
import { StyleSheet, View } from 'react-native';

import { THEME } from '@/features/dashboard/theme';

export function RfqListSkeleton() {
  return (
    <View style={styles.container}>
      {[0, 1, 2, 3].map((idx) => (
        <View key={idx} style={styles.card}>
          <View style={styles.topRow}>
            <View style={[styles.block, styles.pill]} />
            <View style={[styles.block, styles.badge]} />
          </View>
          <View style={[styles.block, styles.title]} />
          <View style={[styles.block, styles.meta]} />
          <View style={styles.actionsRow}>
            <View style={[styles.block, styles.btn]} />
            <View style={[styles.block, styles.btn]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: THEME.padding.screen,
    gap: 10,
  },
  card: {
    backgroundColor: THEME.colors.cardBackground,
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    padding: 14,
    gap: 10,
  },
  block: {
    backgroundColor: THEME.colors.subtleBackground,
    borderRadius: THEME.radius.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pill: {
    width: 110,
    height: 20,
    borderRadius: THEME.radius.pill,
  },
  badge: {
    width: 56,
    height: 20,
    borderRadius: THEME.radius.pill,
  },
  title: {
    width: '78%',
    height: 18,
  },
  meta: {
    width: '90%',
    height: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 2,
  },
  btn: {
    width: 78,
    height: 32,
    borderRadius: THEME.radius.md,
  },
});
