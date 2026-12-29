import { Image } from 'expo-image';
import React, { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';

import { THEME } from '../theme';
import type { VendorSummary } from '../types/dashboard.types';

export interface AnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface NavbarProps {
  vendor: VendorSummary;
  unreadNotifications: number;
  loginTimestamp: string;
  onPressNotifications?: () => void;
  onOpenAccountMenu: (anchor: AnchorRect) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function Navbar({
  vendor,
  unreadNotifications,
  loginTimestamp,
  onPressNotifications,
  onOpenAccountMenu,
}: NavbarProps) {
  const profileBtnRef = useRef<React.ComponentRef<typeof View>>(null);
  const displayTitle = (
    vendor.company_name ||
    vendor.name ||
    'SABAR DAIRY VENDOR'
  ).toUpperCase();
  const initials = getInitials(vendor.company_name || vendor.name || 'SD');

  const handleProfilePress = () => {
    if (profileBtnRef.current) {
      profileBtnRef.current.measureInWindow((x, y, width, height) => {
        onOpenAccountMenu({ x, y, width, height });
      });
    } else {
      onOpenAccountMenu({ x: 0, y: 56, width: 36, height: 36 });
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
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
              <View style={styles.activeDot} />
              <AppText style={styles.metaText} numberOfLines={1}>
                {vendor.vendor_code
                  ? `Vendor ${vendor.vendor_code}`
                  : 'Sabar Dairy Vendor'}
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={onPressNotifications}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.pressed,
            ]}
            accessibilityLabel="Notifications"
            accessibilityRole="button"
          >
            <AppIcon
              name="notifications-outline"
              size={20}
              rawColor={THEME.colors.textDark}
            />
            {unreadNotifications > 0 ? (
              <View style={styles.notifBadge}>
                <AppText style={styles.notifCount}>
                  {unreadNotifications > 99 ? '99+' : unreadNotifications}
                </AppText>
              </View>
            ) : null}
          </Pressable>

          <View ref={profileBtnRef} collapsable={false}>
            <Pressable
              onPress={handleProfilePress}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="User profile menu"
              accessibilityRole="button"
            >
              <AppIcon
                name="person-circle-outline"
                size={22}
                rawColor={THEME.colors.textDark}
              />
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.subBar}>
        <AppIcon
          name="time-outline"
          size={13}
          rawColor={THEME.colors.textMuted}
        />
        <AppText style={styles.loginText}>Login: {loginTimestamp}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: THEME.colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: THEME.padding.screen,
    paddingVertical: THEME.padding.md,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: THEME.padding.md,
    gap: THEME.padding.md,
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: THEME.radius.pill,
    backgroundColor: THEME.colors.subtleBackground,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: THEME.radius.pill,
    backgroundColor: THEME.colors.primaryLight,
    borderWidth: 1,
    borderColor: THEME.colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.colors.primary,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  companyName: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: THEME.colors.textDark,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: THEME.radius.pill,
    backgroundColor: THEME.colors.activeDot,
  },
  metaText: {
    fontSize: 12,
    lineHeight: 16,
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.padding.sm,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: THEME.radius.pill,
    backgroundColor: THEME.colors.subtleBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: THEME.radius.pill,
    backgroundColor: THEME.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: THEME.colors.cardBackground,
  },
  notifCount: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '600',
    color: THEME.colors.textInverse,
    fontVariant: ['tabular-nums'],
  },
  subBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: THEME.padding.screen,
    paddingVertical: THEME.padding.xs + 2,
    backgroundColor: THEME.colors.background,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
  },
  loginText: {
    fontSize: 11,
    lineHeight: 15,
    color: THEME.colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.95 }],
  },
});
