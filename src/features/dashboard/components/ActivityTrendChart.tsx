import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

import { AppText } from '@/components/ui';

import { THEME } from '../theme';
import type { DashboardCharts, DashboardRange } from '../types/dashboard.types';
import { Card } from './Card';

export interface ActivityTrendChartProps {
  charts: DashboardCharts;
  range: DashboardRange;
  isFetching: boolean;
  onChangeRange: (range: DashboardRange) => void;
}

const RANGE_OPTIONS: { key: DashboardRange; label: string }[] = [
  { key: '7d', label: '7d' },
  { key: '30d', label: '30d' },
  { key: '6m', label: '6m' },
];

const CHART_HEIGHT = 148;
const PAD_TOP = 12;
const PAD_BOTTOM = 12;
const DRAW_HEIGHT = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
const PILL_WIDTH = 42;
const PILL_GAP = 2;

const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface Point {
  x: number;
  y: number;
}

function buildSmoothLinePath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(2)} ${p0.y.toFixed(2)}, ${midX.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

function buildSmoothAreaPath(points: Point[], baselineY: number): string {
  if (points.length === 0) return '';
  const line = buildSmoothLinePath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`;
}

export function ActivityTrendChart({
  charts,
  range,
  isFetching,
  onChangeRange,
}: ActivityTrendChartProps) {
  const { labels, datasets } = charts.activity_trend;
  const rfqData = useMemo(() => datasets[0]?.data ?? [], [datasets]);
  const tenderData = useMemo(() => datasets[1]?.data ?? [], [datasets]);

  const [chartWidth, setChartWidth] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const revealProgress = useSharedValue(0);
  const pillIndex = useSharedValue(
    RANGE_OPTIONS.findIndex((o) => o.key === range)
  );

  useEffect(() => {
    const idx = RANGE_OPTIONS.findIndex((o) => o.key === range);
    pillIndex.value = withTiming(Math.max(0, idx), {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [range, pillIndex]);

  useEffect(() => {
    setSelectedIndex(null);
    revealProgress.value = 0;
    revealProgress.value = withTiming(1, {
      duration: 540,
      easing: Easing.out(Easing.cubic),
    });
  }, [range, labels.length, rfqData, tenderData, revealProgress]);

  const pillAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillIndex.value * (PILL_WIDTH + PILL_GAP) }],
  }));

  const clipAnimatedProps = useAnimatedProps(() => ({
    width: chartWidth * revealProgress.value,
  }));

  const maxValue = useMemo(() => {
    const peak = Math.max(0, ...rfqData, ...tenderData);
    if (peak <= 2) return 2;
    return Math.ceil(peak / 2) * 2;
  }, [rfqData, tenderData]);

  const baselineY = CHART_HEIGHT - PAD_BOTTOM;

  const { rfqPoints, tenderPoints } = useMemo(() => {
    if (chartWidth <= 0 || labels.length === 0) {
      return { rfqPoints: [] as Point[], tenderPoints: [] as Point[] };
    }
    const count = labels.length;
    const horizPad = 6;
    const usableW = Math.max(1, chartWidth - horizPad * 2);

    const toPoint = (val: number, idx: number): Point => {
      const x =
        count === 1
          ? chartWidth / 2
          : horizPad + (idx / (count - 1)) * usableW;
      const clamped = Math.max(0, Math.min(maxValue, val));
      const y = baselineY - (clamped / maxValue) * DRAW_HEIGHT;
      return { x, y };
    };

    return {
      rfqPoints: labels.map((_, i) => toPoint(rfqData[i] ?? 0, i)),
      tenderPoints: labels.map((_, i) => toPoint(tenderData[i] ?? 0, i)),
    };
  }, [chartWidth, labels, rfqData, tenderData, maxValue, baselineY]);

  const rfqLinePath = useMemo(
    () => buildSmoothLinePath(rfqPoints),
    [rfqPoints]
  );
  const rfqAreaPath = useMemo(
    () => buildSmoothAreaPath(rfqPoints, baselineY),
    [rfqPoints, baselineY]
  );
  const tenderLinePath = useMemo(
    () => buildSmoothLinePath(tenderPoints),
    [tenderPoints]
  );

  const visibleXLabels = useMemo(() => {
    if (labels.length <= 7) return labels;
    const indices = [
      0,
      Math.floor((labels.length - 1) * 0.25),
      Math.floor((labels.length - 1) * 0.5),
      Math.floor((labels.length - 1) * 0.75),
      labels.length - 1,
    ];
    return indices.map((i) => labels[i]);
  }, [labels]);

  const totalRfqs = charts.application_breakdown.series[0] ?? 0;
  const totalTenders = charts.application_breakdown.series[1] ?? 0;

  const activeIdx =
    selectedIndex !== null && selectedIndex < labels.length
      ? selectedIndex
      : null;

  const activePointRfq =
    activeIdx !== null
      ? rfqPoints[activeIdx]
      : rfqPoints[Math.floor(rfqPoints.length * 0.65)];
  const activePointTender =
    activeIdx !== null ? tenderPoints[activeIdx] : undefined;

  const dateRangeLabel =
    labels.length >= 2
      ? `${labels[0]} – ${labels[labels.length - 1]}`
      : (labels[0] ?? '');

  const subtitleText =
    activeIdx !== null && labels[activeIdx]
      ? `${labels[activeIdx]} • ${rfqData[activeIdx] ?? 0} RFQs • ${tenderData[activeIdx] ?? 0} Tenders`
      : `${dateRangeLabel} • ${totalRfqs} RFQs • ${totalTenders} Tenders`;

  const handleChartLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && w !== chartWidth) {
      setChartWidth(w);
    }
  };

  const handleTouch = (locationX: number) => {
    if (chartWidth <= 0 || labels.length === 0) return;
    const horizPad = 6;
    const usableW = Math.max(1, chartWidth - horizPad * 2);
    const ratio = Math.max(0, Math.min(1, (locationX - horizPad) / usableW));
    const idx = Math.round(ratio * (labels.length - 1));
    setSelectedIndex(idx);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleCol}>
          <AppText style={styles.title}>Submission trend</AppText>
          <AppText style={styles.subtitle} numberOfLines={1}>
            {subtitleText}
          </AppText>
        </View>

        <View style={styles.segmentedControl}>
          <Animated.View style={[styles.segmentPill, pillAnimStyle]} />
          {RANGE_OPTIONS.map((option) => {
            const isActive = option.key === range;
            return (
              <Pressable
                key={option.key}
                onPress={() => onChangeRange(option.key)}
                style={styles.segmentBtn}
              >
                <AppText
                  style={[
                    styles.segmentText,
                    isActive && styles.segmentTextActive,
                  ]}
                >
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.chartWrapper, isFetching && styles.chartFetching]}>
        <View style={styles.yAxisCol}>
          <AppText style={styles.yLabel}>{maxValue}</AppText>
          <AppText style={styles.yLabel}>{maxValue / 2}</AppText>
          <AppText style={styles.yLabel}>0</AppText>
        </View>

        <View style={styles.svgColumn}>
          <View
            style={styles.svgTouchArea}
            onLayout={handleChartLayout}
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderGrant={(e) => handleTouch(e.nativeEvent.locationX)}
            onResponderMove={(e) => handleTouch(e.nativeEvent.locationX)}
          >
            {chartWidth > 0 ? (
              <Svg width={chartWidth} height={CHART_HEIGHT}>
                <Defs>
                  <LinearGradient id="rfqAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <Stop
                      offset="0"
                      stopColor={THEME.colors.primary}
                      stopOpacity="0.16"
                    />
                    <Stop
                      offset="1"
                      stopColor={THEME.colors.primary}
                      stopOpacity="0.01"
                    />
                  </LinearGradient>
                  <ClipPath id="revealClip">
                    <AnimatedRect
                      x={0}
                      y={0}
                      height={CHART_HEIGHT}
                      animatedProps={clipAnimatedProps}
                    />
                  </ClipPath>
                </Defs>

                {[PAD_TOP, PAD_TOP + DRAW_HEIGHT / 2, baselineY].map(
                  (yPos, idx) => (
                    <Line
                      key={idx}
                      x1={0}
                      y1={yPos}
                      x2={chartWidth}
                      y2={yPos}
                      stroke={THEME.colors.border}
                      strokeWidth={1}
                      strokeDasharray={idx === 2 ? undefined : '3 3'}
                    />
                  )
                )}

                <Path
                  d={rfqAreaPath}
                  fill="url(#rfqAreaGrad)"
                  clipPath="url(#revealClip)"
                />
                <Path
                  d={tenderLinePath}
                  fill="none"
                  stroke={THEME.colors.secondary}
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  clipPath="url(#revealClip)"
                />
                <Path
                  d={rfqLinePath}
                  fill="none"
                  stroke={THEME.colors.primary}
                  strokeWidth={2.25}
                  strokeLinecap="round"
                  clipPath="url(#revealClip)"
                />

                {activePointRfq ? (
                  <>
                    {activeIdx !== null ? (
                      <Line
                        x1={activePointRfq.x}
                        y1={PAD_TOP}
                        x2={activePointRfq.x}
                        y2={baselineY}
                        stroke={THEME.colors.border}
                        strokeWidth={1}
                        strokeDasharray="2 2"
                      />
                    ) : null}
                    {activePointTender ? (
                      <Circle
                        cx={activePointTender.x}
                        cy={activePointTender.y}
                        r={4}
                        fill={THEME.colors.cardBackground}
                        stroke={THEME.colors.secondary}
                        strokeWidth={2}
                      />
                    ) : null}
                    <Circle
                      cx={activePointRfq.x}
                      cy={activePointRfq.y}
                      r={4.5}
                      fill={THEME.colors.cardBackground}
                      stroke={
                        activeIdx !== null
                          ? THEME.colors.primary
                          : THEME.colors.textMuted
                      }
                      strokeWidth={2}
                    />
                  </>
                ) : null}
              </Svg>
            ) : null}
          </View>

          <View style={styles.xAxisRow}>
            {visibleXLabels.map((lbl, idx) => (
              <AppText key={`${lbl}-${idx}`} style={styles.xLabel}>
                {lbl}
              </AppText>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { backgroundColor: THEME.colors.primary }]}
          />
          <AppText style={styles.legendText}>
            Applied RFQs ({totalRfqs})
          </AppText>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendDot,
              { backgroundColor: THEME.colors.secondary },
            ]}
          />
          <AppText style={styles.legendText}>
            Applied Tenders ({totalTenders})
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: THEME.padding.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: THEME.padding.md,
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: THEME.colors.textDark,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: THEME.colors.textMuted,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  segmentedControl: {
    position: 'relative',
    flexDirection: 'row',
    backgroundColor: THEME.colors.subtleBackground,
    borderRadius: THEME.radius.md,
    padding: 3,
    gap: PILL_GAP,
  },
  segmentPill: {
    position: 'absolute',
    top: 3,
    left: 3,
    width: PILL_WIDTH,
    height: 26,
    borderRadius: THEME.radius.sm,
    backgroundColor: THEME.colors.primary,
  },
  segmentBtn: {
    width: PILL_WIDTH,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: THEME.radius.sm,
  },
  segmentText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  segmentTextActive: {
    color: THEME.colors.textInverse,
    fontWeight: '600',
  },
  chartWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: THEME.padding.xs,
  },
  chartFetching: {
    opacity: 0.55,
  },
  yAxisCol: {
    width: 22,
    height: CHART_HEIGHT,
    paddingTop: PAD_TOP - 6,
    paddingBottom: PAD_BOTTOM - 6,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  yLabel: {
    fontSize: 10,
    lineHeight: 12,
    color: THEME.colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  svgColumn: {
    flex: 1,
  },
  svgTouchArea: {
    height: CHART_HEIGHT,
    width: '100%',
  },
  xAxisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: 4,
  },
  xLabel: {
    fontSize: 10,
    lineHeight: 14,
    color: THEME.colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.padding.lg,
    paddingTop: THEME.padding.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: THEME.radius.pill,
  },
  legendText: {
    fontSize: 12,
    lineHeight: 16,
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
});
