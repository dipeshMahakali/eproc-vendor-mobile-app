import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/ui';

import { THEME } from '../theme';
import type { DashboardCharts, DashboardRange } from '../types/dashboard.types';
import { Card } from './Card';

export interface SubmissionBreakdownCardProps {
  charts: DashboardCharts;
  range: DashboardRange;
}

const SIZE = 96;
const STROKE_WIDTH = 11;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RANGE_LABELS: Record<DashboardRange, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '6m': 'Last 6 months',
};

export function SubmissionBreakdownCard({
  charts,
  range,
}: SubmissionBreakdownCardProps) {
  const rfqCount = charts.application_breakdown.series[0] ?? 0;
  const tenderCount = charts.application_breakdown.series[1] ?? 0;
  const total = rfqCount + tenderCount;

  const rfqRatio = total > 0 ? rfqCount / total : 0;
  const tenderRatio = total > 0 ? tenderCount / total : 0;

  const rfqProgress = useSharedValue(0);
  const tenderProgress = useSharedValue(0);

  useEffect(() => {
    rfqProgress.value = 0;
    tenderProgress.value = 0;
    rfqProgress.value = withTiming(rfqRatio, {
      duration: 520,
      easing: Easing.out(Easing.cubic),
    });
    tenderProgress.value = withTiming(tenderRatio, {
      duration: 520,
      easing: Easing.out(Easing.cubic),
    });
  }, [rfqRatio, tenderRatio, rfqProgress, tenderProgress]);

  const rfqCircleProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - rfqProgress.value),
  }));

  const tenderCircleProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - tenderProgress.value),
  }));

  const rfqPct = total > 0 ? Math.round(rfqRatio * 100) : 0;
  const tenderPct = total > 0 ? Math.round(tenderRatio * 100) : 0;
  const tenderRotation = -90 + rfqRatio * 360;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText style={styles.title}>Application mix</AppText>
        <AppText style={styles.meta}>{RANGE_LABELS[range]}</AppText>
      </View>

      <View style={styles.body}>
        <View style={styles.ringWrapper}>
          <Svg width={SIZE} height={SIZE}>
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke={THEME.colors.track}
              strokeWidth={STROKE_WIDTH}
              fill="none"
            />
            {rfqCount > 0 ? (
              <AnimatedCircle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke={THEME.colors.primary}
                strokeWidth={STROKE_WIDTH}
                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                animatedProps={rfqCircleProps}
                strokeLinecap="butt"
                fill="none"
                transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
              />
            ) : null}
            {tenderCount > 0 ? (
              <AnimatedCircle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke={THEME.colors.secondary}
                strokeWidth={STROKE_WIDTH}
                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                animatedProps={tenderCircleProps}
                strokeLinecap="butt"
                fill="none"
                transform={`rotate(${tenderRotation} ${SIZE / 2} ${SIZE / 2})`}
              />
            ) : null}
          </Svg>

          <View style={styles.centerOverlay}>
            <AppText style={styles.centerValue}>{total}</AppText>
            <AppText style={styles.centerLabel}>Total</AppText>
          </View>
        </View>

        <View style={styles.statsCol}>
          <View style={styles.statRow}>
            <View style={[styles.dot, { backgroundColor: THEME.colors.primary }]} />
            <AppText style={styles.statText}>
              Applied RFQs:{' '}
              <AppText style={styles.statBold}>
                {rfqCount} ({rfqPct}%)
              </AppText>
            </AppText>
          </View>

          <View style={styles.statRow}>
            <View
              style={[styles.dot, { backgroundColor: THEME.colors.secondary }]}
            />
            <AppText style={styles.statText}>
              Applied Tenders:{' '}
              <AppText style={styles.statBold}>
                {tenderCount} ({tenderPct}%)
              </AppText>
            </AppText>
          </View>
        </View>
      </View>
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
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.padding.lg,
  },
  ringWrapper: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerValue: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '700',
    color: THEME.colors.textDark,
    fontVariant: ['tabular-nums'],
  },
  centerLabel: {
    fontSize: 11,
    lineHeight: 14,
    color: THEME.colors.textMuted,
  },
  statsCol: {
    flex: 1,
    gap: THEME.padding.sm + 2,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.padding.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: THEME.radius.pill,
  },
  statText: {
    fontSize: 13,
    lineHeight: 18,
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  statBold: {
    fontWeight: '700',
    color: THEME.colors.textDark,
    fontVariant: ['tabular-nums'],
  },
});
