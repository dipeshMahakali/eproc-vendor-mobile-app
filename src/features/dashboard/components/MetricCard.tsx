import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';

import { THEME } from '../theme';
import { Card } from './Card';

export interface MetricCardProps {
  label: string;
  value: number | string;
  subtitle: string;
  size?: 'large' | 'compact';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function MetricCard({
  label,
  value,
  subtitle,
  size = 'large',
  onPress,
  style,
}: MetricCardProps) {
  const isCompact = size === 'compact';

  const content = (
    <Card
      style={[
        isCompact ? styles.compactCard : styles.largeCard,
        style,
      ]}
      padded={false}
    >
      <View style={styles.mainRow}>
        <View style={styles.textCol}>
          <AppText
            style={isCompact ? styles.compactLabel : styles.largeLabel}
            numberOfLines={1}
          >
            {label}
          </AppText>
          <AppText style={isCompact ? styles.compactValue : styles.largeValue}>
            {value}
          </AppText>
          <AppText
            style={isCompact ? styles.compactSub : styles.largeSub}
            numberOfLines={1}
          >
            {subtitle}
          </AppText>
        </View>

        {onPress ? (
          <AppIcon
            name="chevron-forward"
            size={18}
            rawColor={THEME.colors.secondary}
          />
        ) : null}
      </View>
    </Card>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.flexOne, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        {content}
      </Pressable>
    );
  }

  return <View style={styles.flexOne}>{content}</View>;
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  largeCard: {
    padding: THEME.padding.card,
  },
  compactCard: {
    padding: THEME.padding.md,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: THEME.padding.xs,
  },
  textCol: {
    flex: 1,
    gap: 4,
  },
  largeLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: THEME.colors.textDark,
  },
  largeValue: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
    color: THEME.colors.textDark,
    fontVariant: ['tabular-nums'],
  },
  largeSub: {
    fontSize: 12,
    lineHeight: 16,
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  compactLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: THEME.colors.textDark,
  },
  compactValue: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: THEME.colors.textDark,
    fontVariant: ['tabular-nums'],
  },
  compactSub: {
    fontSize: 11,
    lineHeight: 14,
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
