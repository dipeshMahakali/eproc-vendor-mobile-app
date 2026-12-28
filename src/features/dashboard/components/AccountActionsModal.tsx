import React, { useEffect } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type { VendorSummary } from '../types/dashboard.types';
import type { AnchorRect } from './DashboardHeader';

export interface AccountActionsModalProps {
  visible: boolean;
  anchor: AnchorRect | null;
  vendor?: VendorSummary;
  signingOut: boolean;
  onClose: () => void;
  onOpenProfile: () => void;
  onOpenResetSession: () => void;
  onSignOut: () => void;
}

const POPOVER_WIDTH = 228;

export function AccountActionsModal({
  visible,
  anchor,
  vendor,
  signingOut,
  onClose,
  onOpenProfile,
  onOpenResetSession,
  onSignOut,
}: AccountActionsModalProps) {
  const { width: windowWidth } = useWindowDimensions();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      progress.value = 0;
      progress.value = withTiming(1, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [visible, progress]);

  const popoverAnimStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { translateY: (1 - progress.value) * -6 },
      { scale: 0.96 + progress.value * 0.04 },
    ],
  }));

  const topOffset = anchor ? anchor.y + anchor.height + 8 : 64;
  const rightOffset = anchor
    ? Math.max(spacing.lg, windowWidth - (anchor.x + anchor.width))
    : spacing.lg;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.popover,
                { top: topOffset, right: rightOffset, width: POPOVER_WIDTH },
                popoverAnimStyle,
              ]}
            >
              <View style={styles.accountSummary}>
                <AppText style={styles.accountName} numberOfLines={1}>
                  {vendor?.name || vendor?.company_name || 'Vendor Account'}
                </AppText>
                {vendor?.email ? (
                  <AppText style={styles.accountEmail} numberOfLines={1}>
                    {vendor.email}
                  </AppText>
                ) : null}
              </View>

              <View style={styles.divider} />

              <Pressable
                onPress={() => {
                  onClose();
                  onOpenProfile();
                }}
                style={({ pressed }) => [
                  styles.menuRow,
                  pressed && styles.menuRowPressed,
                ]}
              >
                <AppIcon
                  name="business-outline"
                  size={16}
                  color="textSecondary"
                />
                <AppText style={styles.menuLabel}>Vendor profile</AppText>
              </Pressable>

              <Pressable
                onPress={() => {
                  onClose();
                  onOpenResetSession();
                }}
                style={({ pressed }) => [
                  styles.menuRow,
                  pressed && styles.menuRowPressed,
                ]}
              >
                <AppIcon name="key-outline" size={16} color="textSecondary" />
                <AppText style={styles.menuLabel}>Reset active session</AppText>
              </Pressable>

              <View style={styles.divider} />

              <Pressable
                onPress={onSignOut}
                disabled={signingOut}
                style={({ pressed }) => [
                  styles.menuRow,
                  pressed && styles.menuRowPressed,
                ]}
              >
                <AppIcon name="log-out-outline" size={16} color="error" />
                <AppText style={styles.signOutLabel}>
                  {signingOut ? 'Signing out' : 'Sign out'}
                </AppText>
              </Pressable>
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.14)',
  },
  popover: {
    position: 'absolute',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingVertical: spacing.xs,
    ...Platform.select({
      ios: {
        shadowColor: '#111827',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
      default: {
        shadowColor: '#111827',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
      },
    }),
  },
  accountSummary: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm + 2,
    gap: 2,
  },
  accountName: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  accountEmail: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginVertical: spacing.xs,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm + 2,
  },
  menuRowPressed: {
    backgroundColor: colors.surfaceSubtle,
  },
  menuLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  signOutLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.error,
  },
});
