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
    <View style={styles.container}>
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
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
    backgroundColor: THEME.colors.background,
    paddingHorizontal: THEME.padding.screen,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  tabActive: {
    backgroundColor: THEME.colors.cardBackground,
    borderTopWidth: 2.5,
    borderTopColor: THEME.colors.primary,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderLeftColor: THEME.colors.border,
    borderRightColor: THEME.colors.border,
    borderTopLeftRadius: THEME.radius.md,
    borderTopRightRadius: THEME.radius.md,
    marginBottom: -1,
    paddingBottom: 11,
  },
  tabInactive: {
    borderTopWidth: 2.5,
    borderTopColor: 'transparent',
  },
  label: {
    fontSize: 13,
  },
  labelActive: {
    color: THEME.colors.primary,
    fontWeight: '700',
  },
  labelInactive: {
    color: THEME.colors.textMuted,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.75,
  },
});
