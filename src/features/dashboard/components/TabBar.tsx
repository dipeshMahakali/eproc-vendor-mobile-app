import { MaterialIcons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';

import { THEME } from '../theme';

export type DashboardTabKey = 'home' | 'rfqs' | 'tenders' | 'orders' | 'more';
export type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

export interface TabBarItem {
  key: DashboardTabKey;
  label: string;
  icon: MaterialIconName;
  href?: Href;
}

export interface TabBarProps {
  activeTab: DashboardTabKey;
  locked?: boolean;
  onSelectTab: (tab: DashboardTabKey) => void;
}

export const DASHBOARD_TABS: TabBarItem[] = [
  {
    key: 'home',
    label: 'Home',
    icon: 'home',
    href: '/(app)',
  },
  {
    key: 'rfqs',
    label: 'RFQs',
    icon: 'request-quote',
    href: '/(app)/rfqs' as Href,
  },
  {
    key: 'tenders',
    label: 'Tenders',
    icon: 'gavel',
  },
  {
    key: 'orders',
    label: 'Pur-Orders',
    icon: 'receipt-long',
    // icon: 'inventory',
  },
  {
    key: 'more',
    label: 'More',
    icon: 'menu',
  },
];

export function TabBar({
  activeTab,
  locked = false,
  onSelectTab,
}: TabBarProps) {
  return (
    <View style={styles.container}>
      {DASHBOARD_TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        const isTabLocked = locked && tab.key !== 'home' && tab.key !== 'more';
        const tint = isActive ? THEME.colors.primary : THEME.colors.textMuted;

        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelectTab(tab.key)}
            style={({ pressed }) => [
              styles.tabBtn,
              isTabLocked && styles.tabLocked,
              pressed && styles.pressed,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive, disabled: isTabLocked }}
          >
            <MaterialIcons name={tab.icon} size={22} color={tint} />
            <AppText
              style={[
                styles.label,
                { color: tint, fontWeight: isActive ? '600' : '500' },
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
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: THEME.colors.cardBackground,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
    paddingTop: THEME.padding.sm,
    paddingBottom: THEME.padding.sm,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
  },
  pressed: {
    opacity: 0.7,
  },
  tabLocked: {
    opacity: 0.45,
  },
});
