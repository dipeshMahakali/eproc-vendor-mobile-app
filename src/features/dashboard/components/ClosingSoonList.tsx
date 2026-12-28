import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type { ClosingSoonItem } from '../types/dashboard.types';

export interface ClosingSoonListProps {
  items: ClosingSoonItem[];
}

function formatHoursLeft(hoursLeft: number): string {
  if (hoursLeft <= 0) return 'Closing today';
  if (hoursLeft < 24) return `${hoursLeft}h left`;
  const days = Math.floor(hoursLeft / 24);
  const remHours = hoursLeft % 24;
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d left`;
}

export function ClosingSoonList({ items }: ClosingSoonListProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText style={styles.title}>Closing soon</AppText>
        <AppText style={styles.meta}>Next 7 days</AppText>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <AppIcon name="calendar-outline" size={18} color="textMuted" />
          <AppText style={styles.emptyText}>
            No RFQs or tenders closing in the next 7 days
          </AppText>
        </View>
      ) : (
        <View style={styles.list}>
          {items.map((item, index) => {
            const urgent = item.is_urgent || item.hours_left <= 24;
            return (
              <View
                key={`${item.type}-${item.id}`}
                style={[
                  styles.row,
                  index < items.length - 1 && styles.rowBorder,
                ]}
              >
                <View style={styles.leftCol}>
                  <View style={styles.tagRow}>
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor: urgent
                            ? colors.primary
                            : colors.textMuted,
                        },
                      ]}
                    />
                    <AppText style={styles.typeTag}>{item.type}</AppText>
                    <AppText style={styles.refNumber}>{item.ref_number}</AppText>
                  </View>
                  <AppText style={styles.itemTitle} numberOfLines={2}>
                    {item.title}
                  </AppText>
                </View>

                <View
                  style={[
                    styles.countdownBadge,
                    urgent && styles.countdownBadgeUrgent,
                  ]}
                >
                  <AppText
                    style={[
                      styles.countdownText,
                      urgent && styles.countdownTextUrgent,
                    ]}
                  >
                    {formatHoursLeft(item.hours_left)}
                  </AppText>
                </View>
              </View>
            );
          })}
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
    gap: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  leftCol: {
    flex: 1,
    gap: 4,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  typeTag: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  refNumber: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  itemTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  countdownBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
  },
  countdownBadgeUrgent: {
    backgroundColor: colors.primaryLight,
  },
  countdownText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  countdownTextUrgent: {
    color: colors.primary,
    fontWeight: '600',
  },
});
