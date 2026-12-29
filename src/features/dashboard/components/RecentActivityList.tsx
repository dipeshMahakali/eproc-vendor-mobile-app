import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';

import { THEME } from '../theme';
import type { RecentActivityItem } from '../types/dashboard.types';
import { ActivityListItem } from './ActivityListItem';
import { Card } from './Card';

export interface RecentActivityListProps {
  items: RecentActivityItem[];
  onPressItem?: (item: RecentActivityItem) => void;
  onPressViewAll?: () => void;
}

export function RecentActivityList({
  items,
  onPressItem,
  onPressViewAll,
}: RecentActivityListProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText style={styles.title}>Recent activity</AppText>
        <AppText style={styles.meta}>Latest submissions</AppText>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <AppIcon
            name="document-text-outline"
            size={18}
            rawColor={THEME.colors.textMuted}
          />
          <AppText style={styles.emptyText}>
            No recent RFQ or tender submissions yet
          </AppText>
        </View>
      ) : (
        <View>
          {items.map((item, index) => (
            <ActivityListItem
              key={`${item.ref_number}-${item.timestamp}-${index}`}
              item={item}
              showBorder={index < items.length - 1}
              onPress={onPressItem}
            />
          ))}

          <Pressable
            onPress={onPressViewAll}
            style={({ pressed }) => [
              styles.viewAllBtn,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
          >
            <AppText style={styles.viewAllText}>View All Submissions</AppText>
            <AppIcon
              name="arrow-forward"
              size={14}
              rawColor={THEME.colors.secondary}
            />
          </Pressable>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: THEME.padding.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: THEME.padding.xs,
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
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: THEME.padding.sm + 2,
    alignSelf: 'flex-start',
  },
  viewAllText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: THEME.colors.secondary,
  },
  pressed: {
    opacity: 0.7,
  },
});
