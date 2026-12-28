import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

export interface ToastState {
  message: string;
  type: ToastType;
}

export interface AppToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
  durationMs?: number;
}

const TOAST_STYLES: Record<
  ToastType,
  {
    bg: string;
    border: string;
    token: 'success' | 'warning' | 'error' | 'info';
    icon: 'checkmark-circle' | 'warning' | 'alert-circle' | 'information-circle';
  }
> = {
  success: {
    bg: colors.successLight,
    border: colors.success,
    token: 'success',
    icon: 'checkmark-circle',
  },
  warning: {
    bg: colors.warningLight,
    border: colors.warning,
    token: 'warning',
    icon: 'warning',
  },
  error: {
    bg: colors.errorLight,
    border: colors.error,
    token: 'error',
    icon: 'alert-circle',
  },
  info: {
    bg: colors.infoLight,
    border: colors.info,
    token: 'info',
    icon: 'information-circle',
  },
};

export function AppToast({
  toast,
  onDismiss,
  durationMs = 3500,
}: AppToastProps) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [toast, durationMs, onDismiss]);

  if (!toast) return null;

  const cfg = TOAST_STYLES[toast.type];

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <Pressable
        onPress={onDismiss}
        style={[
          styles.toast,
          { backgroundColor: cfg.bg, borderColor: cfg.border },
        ]}
      >
        <AppIcon name={cfg.icon} size={20} color={cfg.token} />
        <AppText variant="body" color={cfg.token} style={styles.message}>
          {toast.message}
        </AppText>
        <AppIcon name="close" size={16} color={cfg.token} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: spacing.lg,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 100,
    alignItems: 'center',
  },
  toast: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  message: {
    flex: 1,
  },
});
