import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { useLiveTimeLeft } from '@/utils/helpers';

import { THEME } from '../theme';
import type { ClosingSoonItem } from '../types/dashboard.types';

export interface BannerProps {
  item: ClosingSoonItem;
  extraCount?: number;
  onPressReview?: (item: ClosingSoonItem) => void;
}

function formatHoursLeft(hoursLeft: number): string {
  if (hoursLeft <= 0) return 'Closing today';
  if (hoursLeft < 24) return `${hoursLeft}h left`;
  const days = Math.floor(hoursLeft / 24);
  const rem = hoursLeft % 24;
  return rem > 0 ? `${days}d ${rem}h` : `${days}d left`;
}

function formatClosingDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  const day = dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
  const time = dt.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${day} ${time}`;
}

export function Banner({ item, extraCount = 0, onPressReview }: BannerProps) {
  const closingStr = formatClosingDateTime(item.deadline_at);
  const liveLeft = useLiveTimeLeft(item.deadline_at, {
    granularity: 'second',
  });
  const badgeLabel = liveLeft?.text ?? formatHoursLeft(item.hours_left);

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.labelGroup}>
          <AppText style={styles.label}>Closing soon</AppText>
          {extraCount > 0 ? (
            <AppText style={styles.extraMeta}>+{extraCount} more</AppText>
          ) : null}
        </View>

        <View style={styles.badge}>
          <AppText style={styles.badgeText}>{badgeLabel}</AppText>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.contentCol}>
          <AppText style={styles.title} numberOfLines={2}>
            {item.title}
          </AppText>
          <AppText style={styles.subtext} numberOfLines={1}>
            {item.type} {item.ref_number}
            {closingStr ? ` • Closing ${closingStr}` : ''}
          </AppText>
        </View>

        <Pressable
          onPress={() => onPressReview?.(item)}
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.ctaPressed,
          ]}
          accessibilityRole="button"
        >
          <AppText style={styles.ctaText}>Review & Apply</AppText>
          <AppIcon
            name="arrow-forward"
            size={14}
            rawColor={THEME.colors.primary}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.colors.primaryLight,
    borderRadius: THEME.radius.card,
    borderWidth: 1,
    borderColor: THEME.colors.primaryBorder,
    padding: THEME.padding.card,
    gap: THEME.padding.sm + 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: THEME.padding.sm,
  },
  labelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.padding.sm,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: THEME.colors.primary,
  },
  extraMeta: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  badge: {
    backgroundColor: THEME.colors.primaryBadgeBg,
    paddingHorizontal: THEME.padding.sm + 2,
    paddingVertical: 3,
    borderRadius: THEME.radius.pill,
  },
  badgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    color: THEME.colors.primary,
    fontVariant: ['tabular-nums'],
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: THEME.padding.md,
    flexWrap: 'wrap',
  },
  contentCol: {
    flex: 1,
    minWidth: 180,
    gap: 3,
  },
  title: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700',
    color: THEME.colors.textDark,
  },
  subtext: {
    fontSize: 12,
    lineHeight: 16,
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: THEME.padding.md,
    paddingVertical: THEME.padding.sm,
    borderRadius: THEME.radius.pill,
    backgroundColor: THEME.colors.cardBackground,
    borderWidth: 1,
    borderColor: THEME.colors.primaryBorder,
  },
  ctaText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: THEME.colors.primary,
  },
  ctaPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
});
