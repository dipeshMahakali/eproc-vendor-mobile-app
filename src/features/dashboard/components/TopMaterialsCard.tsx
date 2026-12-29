import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';

import { THEME } from '../theme';
import type { DashboardCharts } from '../types/dashboard.types';
import { Card } from './Card';
import { ProgressBar } from './ProgressBar';

export interface TopMaterialsCardProps {
  topMaterials: DashboardCharts['top_materials'];
}

export function TopMaterialsCard({ topMaterials }: TopMaterialsCardProps) {
  const categories = topMaterials.categories ?? [];
  const counts = topMaterials.series?.[0]?.data ?? [];
  const maxCount = Math.max(0, ...counts);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText style={styles.title}>Top materials</AppText>
        <AppText style={styles.meta}>Applied count</AppText>
      </View>

      {categories.length === 0 ? (
        <View style={styles.emptyBox}>
          <AppIcon
            name="layers-outline"
            size={18}
            rawColor={THEME.colors.textMuted}
          />
          <AppText style={styles.emptyText}>
            Material breakdown appears once you apply to RFQs or tenders
          </AppText>
        </View>
      ) : (
        <View style={styles.list}>
          {categories.map((name, index) => {
            const count = counts[index] ?? 0;
            const progress = maxCount > 0 ? count / maxCount : 0;
            const barColor =
              index === 0 ? THEME.colors.primary : THEME.colors.secondary;

            return (
              <View key={`${name}-${index}`} style={styles.row}>
                <View style={styles.rowTop}>
                  <AppText style={styles.rankText}>
                    {String(index + 1).padStart(2, '0')}
                  </AppText>
                  <AppText style={styles.materialName} numberOfLines={1}>
                    {name}
                  </AppText>
                  <AppText style={styles.materialCount}>{count}</AppText>
                </View>
                <ProgressBar progress={progress} color={barColor} height={8} />
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: THEME.padding.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: THEME.colors.textDark,
  },
  meta: {
    fontSize: 12,
    lineHeight: 16,
    color: THEME.colors.textMuted,
  },
  emptyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.padding.sm,
    padding: THEME.padding.md,
    backgroundColor: THEME.colors.subtleBackground,
    borderRadius: THEME.radius.lg,
  },
  emptyText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: THEME.colors.textMuted,
  },
  list: {
    gap: THEME.padding.md,
  },
  row: {
    gap: 6,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.padding.sm,
  },
  rankText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: THEME.colors.textMuted,
    fontVariant: ['tabular-nums'],
    width: 20,
  },
  materialName: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: THEME.colors.textDark,
  },
  materialCount: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: THEME.colors.textDark,
    fontVariant: ['tabular-nums'],
  },
});
