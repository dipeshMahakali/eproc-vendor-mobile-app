import { Image } from 'expo-image';
import React, { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type { VendorSummary } from '../types/dashboard.types';

export interface AnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DashboardHeaderProps {
  vendor: VendorSummary;
  unreadNotifications: number;
  onOpenAccountMenu: (anchor: AnchorRect) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function DashboardHeader({
  vendor,
  unreadNotifications,
  onOpenAccountMenu,
}: DashboardHeaderProps) {
  const menuBtnRef = useRef<React.ComponentRef<typeof View>>(null);
  const displayTitle = vendor.company_name || vendor.name || 'Sabar Dairy';
  const initials = getInitials(displayTitle);

  const handleMenuPress = () => {
    if (menuBtnRef.current) {
      menuBtnRef.current.measureInWindow((x, y, width, height) => {
        onOpenAccountMenu({ x, y, width, height });
      });
    } else {
      onOpenAccountMenu({ x: 0, y: 56, width: 36, height: 36 });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.identity}>
        {vendor.avatar_url ? (
          <Image
            source={{ uri: vendor.avatar_url }}
            style={styles.avatarImage}
            contentFit="cover"
          />
        ) : (
          <View style={styles.avatarFallback}>
            <AppText style={styles.avatarText}>{initials}</AppText>
          </View>
        )}

        <View style={styles.titleBlock}>
          <AppText
            style={styles.companyName}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {displayTitle}
          </AppText>
          <View style={styles.metaRow}>
            <View style={styles.liveDot} />
            <AppText style={styles.metaText} numberOfLines={1}>
              {vendor.vendor_code
                ? `Vendor ${vendor.vendor_code}`
                : 'Sabar Dairy Portal'}
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <View style={styles.notifBox}>
          <AppIcon name="notifications-outline" size={18} color="textSecondary" />
          {unreadNotifications > 0 ? (
            <View style={styles.notifBadge}>
              <AppText style={styles.notifCount}>
                {unreadNotifications > 99 ? '99+' : unreadNotifications}
              </AppText>
            </View>
          ) : null}
        </View>

        <View ref={menuBtnRef} collapsable={false}>
          <Pressable
            onPress={handleMenuPress}
            style={({ pressed }) => [
              styles.menuButton,
              pressed && styles.pressed,
            ]}
            accessibilityLabel="Account options"
            accessibilityRole="button"
          >
            <AppIcon name="ellipsis-horizontal" size={18} color="textPrimary" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.md,
    gap: spacing.md,
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  companyName: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  metaText: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  notifBox: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  notifCount: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '600',
    color: colors.textInverse,
    fontVariant: ['tabular-nums'],
  },
  menuButton: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
});
