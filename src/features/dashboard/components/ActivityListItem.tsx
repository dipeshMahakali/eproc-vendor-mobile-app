import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';

import { THEME } from '../theme';
import type { RecentActivityItem } from '../types/dashboard.types';

export interface ActivityListItemProps {
  item: RecentActivityItem;
  showBorder?: boolean;
  onPress?: (item: RecentActivityItem) => void;
}

function getBadgeStyle(status: RecentActivityItem['status']): {
  label: string;
  textColor: string;
  bgColor: string;
} {
  switch (status) {
    case 'APPLIED':
      return {
        label: 'Applied',
        textColor: THEME.colors.success,
        bgColor: THEME.colors.successBg,
      };
    case 'REGRETTED':
      return {
        label: 'Regretted',
        textColor: THEME.colors.error,
        bgColor: THEME.colors.errorBg,
      };
    default:
      return {
        label: 'Pending',
        textColor: THEME.colors.warning,
        bgColor: THEME.colors.warningBg,
      };
  }
}

export function ActivityListItem({
  item,
  showBorder = true,
  onPress,
}: ActivityListItemProps) {
  const badge = getBadgeStyle(item.status);

  return (
    <Pressable
      onPress={() => onPress?.(item)}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        showBorder && styles.rowBorder,
        pressed && onPress && styles.pressed,
      ]}
    >
      <AppText style={styles.leftText} numberOfLines={1}>
        <AppText style={styles.refNumber}>{item.ref_number}</AppText>
        <AppText style={styles.metaText}>
          {' '}
          • {item.type} • {item.date}
        </AppText>
      </AppText>

      <View style={styles.rightCol}>
        <View style={[styles.badge, { backgroundColor: badge.bgColor }]}>
          <AppText style={[styles.badgeText, { color: badge.textColor }]}>
            {badge.label}
          </AppText>
        </View>
        <AppIcon
          name="chevron-forward"
          size={15}
          rawColor={THEME.colors.textMuted}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: THEME.padding.md,
    gap: THEME.padding.sm,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  leftText: {
    flex: 1,
  },
  refNumber: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: THEME.colors.textDark,
    fontVariant: ['tabular-nums'],
  },
  metaText: {
    fontSize: 12,
    lineHeight: 18,
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.padding.xs + 2,
  },
  badge: {
    paddingHorizontal: THEME.padding.sm + 2,
    paddingVertical: 3,
    borderRadius: THEME.radius.pill,
  },
  badgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.72,
  },
});
