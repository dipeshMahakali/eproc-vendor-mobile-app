import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type { RecentActivityItem } from '../types/dashboard.types';

export interface RecentActivityListProps {
  items: RecentActivityItem[];
}

function getStatusDisplay(status: RecentActivityItem['status']): {
  label: string;
  color: string;
} {
  switch (status) {
    case 'APPLIED':
      return { label: 'Applied', color: colors.success };
    case 'REGRETTED':
      return { label: 'Regretted', color: colors.error };
    default:
      return { label: 'Pending', color: colors.warning };
  }
}

export function RecentActivityList({ items }: RecentActivityListProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText style={styles.title}>Recent activity</AppText>
        <AppText style={styles.meta}>Latest submissions</AppText>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <AppIcon name="document-text-outline" size={18} color="textMuted" />
          <AppText style={styles.emptyText}>
            No recent RFQ or tender submissions yet
          </AppText>
        </View>
      ) : (
        <View style={styles.list}>
          {items.map((item, index) => {
            const statusCfg = getStatusDisplay(item.status);
            return (
              <View
                key={`${item.ref_number}-${item.timestamp}-${index}`}
                style={[
                  styles.row,
                  index < items.length - 1 && styles.rowBorder,
                ]}
              >
                <View style={styles.leftCol}>
                  <AppText style={styles.refNumber}>{item.ref_number}</AppText>
                  <AppText style={styles.metaLine}>
                    {item.type} · {item.date}
                  </AppText>
                </View>

                <View style={styles.statusCol}>
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: statusCfg.color },
                    ]}
                  />
                  <AppText
                    style={[styles.statusText, { color: statusCfg.color }]}
                  >
                    {statusCfg.label}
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
    gap: 2,
  },
  refNumber: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  metaLine: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  statusCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
});
