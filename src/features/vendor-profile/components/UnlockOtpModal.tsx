import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppButton, AppIcon, AppText } from '@/components/ui';
import { OtpInput } from '@/features/auth/components/OtpInput';
import { colors, radius, spacing } from '@/theme';

export interface UnlockOtpModalProps {
  visible: boolean;
  maskedEmail?: string;
  loading: boolean;
  error?: string;
  onSubmit: (otp: string) => void;
  onResend: () => void;
  onClose: () => void;
}

export function UnlockOtpModal({
  visible,
  maskedEmail,
  loading,
  error,
  onSubmit,
  onResend,
  onClose,
}: UnlockOtpModalProps) {
  const [otp, setOtp] = useState('');

  useEffect(() => {
    if (visible) {
      setOtp('');
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => undefined}>
          <View style={styles.header}>
            <AppText variant="h3" color="textPrimary">
              Unlock Profile Edit
            </AppText>
            <Pressable onPress={onClose} hitSlop={8}>
              <AppIcon name="close" size={22} color="textSecondary" />
            </Pressable>
          </View>

          <AppText variant="body" color="textSecondary" style={styles.desc}>
            Enter the 4-digit OTP sent to{' '}
            {maskedEmail || 'your registered email address'} to unlock your
            profile for editing.
          </AppText>

          <View style={styles.otpWrap}>
            <OtpInput
              value={otp}
              onChange={setOtp}
              length={4}
              error={error}
              disabled={loading}
              autoFocusTrigger={visible}
            />
          </View>

          <View style={styles.actions}>
            <AppButton
              title="Verify & Unlock"
              loading={loading}
              disabled={otp.length !== 4}
              onPress={() => onSubmit(otp)}
            />
            <AppButton
              title="Resend OTP"
              variant="outline"
              disabled={loading}
              onPress={onResend}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  desc: {
    marginBottom: spacing.lg,
  },
  otpWrap: {
    marginBottom: spacing.lg,
  },
  actions: {
    gap: spacing.sm,
  },
});
