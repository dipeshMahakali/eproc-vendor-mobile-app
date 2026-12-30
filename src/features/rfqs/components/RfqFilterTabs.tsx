import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { THEME } from '@/features/dashboard/theme';

import type { RfqFilterTab } from '../types/rfq.types';
import { RFQ_FILTER_TABS } from '../utils/rfq-format';

export interface RfqFilterTabsProps {
  activeFilter: RfqFilterTab;
  onSelectFilter: (filter: RfqFilterTab) => void;
}

export function RfqFilterTabs({
  activeFilter,
  onSelectFilter,
}: RfqFilterTabsProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        {RFQ_FILTER_TABS.map((tab) => {
          const isActive = tab.key === activeFilter;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onSelectFilter(tab.key)}
              style={({ pressed }) => [
                styles.tab,
                isActive ? styles.tabActive : styles.tabInactive,
                pressed && styles.pressed,
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <AppText
                style={[
                  styles.label,
                  isActive ? styles.labelActive : styles.labelInactive,
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: THEME.padding.screen,
    paddingBottom: THEME.padding.sm,
    backgroundColor: THEME.colors.background,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.cardBackground,
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: 2,
  },
  tabActive: {
    borderBottomColor: THEME.colors.primary,
  },
  tabInactive: {
    borderBottomColor: 'transparent',
  },
  label: {
    fontSize: 12.5,
  },
  labelActive: {
    color: THEME.colors.primary,
    fontWeight: '600',
  },
  labelInactive: {
    color: THEME.colors.textMuted,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.75,
  },
});
