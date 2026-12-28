import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type { DashboardCharts } from '../types/dashboard.types';

export interface TopMaterialsCardProps {
  topMaterials: DashboardCharts['top_materials'];
}

interface MaterialBarRowProps {
  rank: number;
  name: string;
  count: number;
  maxCount: number;
  isLeader: boolean;
}

function MaterialBarRow({
  rank,
  name,
  count,
  maxCount,
  isLeader,
}: MaterialBarRowProps) {
  const ratio = maxCount > 0 ? count / maxCount : 0;
  const fillWidth = useSharedValue(0);

  useEffect(() => {
    fillWidth.value = withTiming(ratio * 100, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
  }, [ratio, fillWidth]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fillWidth.value}%`,
  }));

  return (
    <View style={styles.row}>
      <View style={styles.rowTop}>
        <AppText style={styles.rankText}>
          {String(rank).padStart(2, '0')}
        </AppText>
        <AppText style={styles.materialName} numberOfLines={1}>
          {name}
        </AppText>
        <AppText style={styles.materialCount}>{count}</AppText>
      </View>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            { backgroundColor: isLeader ? colors.primary : colors.secondary },
            fillStyle,
          ]}
        />
      </View>
    </View>
  );
}

export function TopMaterialsCard({ topMaterials }: TopMaterialsCardProps) {
  const categories = topMaterials.categories ?? [];
  const counts = topMaterials.series?.[0]?.data ?? [];
  const maxCount = Math.max(0, ...counts);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText style={styles.title}>Top materials</AppText>
        <AppText style={styles.meta}>Applied count</AppText>
      </View>

      {categories.length === 0 ? (
        <View style={styles.emptyBox}>
          <AppIcon name="layers-outline" size={18} color="textMuted" />
          <AppText style={styles.emptyText}>
            Material breakdown appears once you apply to RFQs or tenders
          </AppText>
        </View>
      ) : (
        <View style={styles.list}>
          {categories.map((name, index) => (
            <MaterialBarRow
              key={`${name}-${index}`}
              rank={index + 1}
              name={name}
              count={counts[index] ?? 0}
              maxCount={maxCount}
              isLeader={index === 0}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  emptyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.lg,
  },
  emptyText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  list: {
    gap: spacing.md,
  },
  row: {
    gap: 6,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rankText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
    width: 18,
  },
  materialName: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  materialCount: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceSubtle,
    overflow: 'hidden',
    marginLeft: 26,
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});
