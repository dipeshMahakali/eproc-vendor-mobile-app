import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type { DashboardMetrics } from '../types/dashboard.types';

export interface KpiOverviewGridProps {
  metrics: DashboardMetrics;
}

export function KpiOverviewGrid({ metrics }: KpiOverviewGridProps) {
  const { opportunities, submissions, orders } = metrics;
  const totalRegretted =
    submissions.regretted_rfq + submissions.regretted_tender;
  const totalClosed = submissions.closed_rfq + submissions.closed_tender;

  const invoicedRatio =
    orders.total_pos > 0 ? orders.uploaded_invoices / orders.total_pos : 0;
  const progressWidth = useSharedValue(0);

  useEffect(() => {
    progressWidth.value = withTiming(Math.min(1, invoicedRatio) * 100, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
  }, [invoicedRatio, progressWidth]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.primaryCard}>
        <View style={styles.primaryTop}>
          <View style={styles.primaryStat}>
            <AppText style={styles.cardLabel}>Open opportunities</AppText>
            <AppText style={styles.heroFigure}>
              {opportunities.total_open}
            </AppText>
            <AppText style={styles.metaLine}>
              {opportunities.open_rfq} RFQs · {opportunities.open_tender} Tenders
            </AppText>
          </View>

          <View style={styles.verticalDivider} />

          <View style={styles.primaryStat}>
            <AppText style={styles.cardLabel}>Purchase orders</AppText>
            <AppText style={styles.heroFigure}>{orders.total_pos}</AppText>
            <AppText style={styles.metaLine}>
              {orders.pending_invoice_pos} pending · {orders.uploaded_invoices}{' '}
              invoiced
            </AppText>
            {orders.total_pos > 0 ? (
              <View style={styles.poTrack}>
                <Animated.View style={[styles.poFill, progressStyle]} />
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <View style={styles.secondaryRow}>
        <View style={styles.compactCard}>
          <AppText style={styles.compactLabel}>Applied</AppText>
          <AppText style={styles.compactFigure}>
            {submissions.total_applied}
          </AppText>
          <AppText style={styles.compactMeta}>
            {submissions.applied_rfq}R / {submissions.applied_tender}T
          </AppText>
        </View>

        <View style={styles.compactCard}>
          <AppText style={styles.compactLabel}>Regretted</AppText>
          <AppText style={styles.compactFigure}>{totalRegretted}</AppText>
          <AppText style={styles.compactMeta}>
            {submissions.regretted_rfq}R / {submissions.regretted_tender}T
          </AppText>
        </View>

        <View style={styles.compactCard}>
          <AppText style={styles.compactLabel}>Closed</AppText>
          <AppText style={styles.compactFigure}>{totalClosed}</AppText>
          <AppText style={styles.compactMeta}>
            {submissions.closed_rfq}R / {submissions.closed_tender}T
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  primaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.lg,
  },
  primaryTop: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  primaryStat: {
    flex: 1,
    gap: spacing.xs,
  },
  verticalDivider: {
    width: 1,
    backgroundColor: colors.borderSubtle,
    marginHorizontal: spacing.lg,
  },
  cardLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  heroFigure: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  metaLine: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  poTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surfaceSubtle,
    overflow: 'hidden',
    marginTop: 2,
  },
  poFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  compactCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.md,
    gap: 2,
  },
  compactLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  compactFigure: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  compactMeta: {
    fontSize: 11,
    lineHeight: 14,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
});
