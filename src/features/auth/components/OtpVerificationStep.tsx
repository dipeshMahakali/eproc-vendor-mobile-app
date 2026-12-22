import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton, AppIcon, AppText } from '@/components/ui';
import { OtpInput } from '@/features/auth/components/OtpInput';
import type { OtpPurpose } from '@/features/auth/types/auth.types';
import { colors, radius, spacing } from '@/theme';

export interface OtpVerificationStepProps {
  email: string;
  purpose: OtpPurpose;
  ctaLabel?: string;
  onVerify: (otp: string) => void | Promise<void>;
  onBack: () => void;
  onResend?: () => void | Promise<void>;
  onContactSupport?: () => void;
  isActive?: boolean;
  initialSeconds?: number;
  loading?: boolean;
  externalError?: string;
  otpResetKey?: number;
}

const DEFAULT_CTA_BY_PURPOSE: Record<OtpPurpose, string> = {
  login: 'Verify & Sign In',
  signup: 'Verify & Complete Sign Up',
  reset: 'Verify & Reset Password',
};

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function OtpVerificationStep({
  email,
  purpose,
  ctaLabel,
  onVerify,
  onBack,
  onResend,
  onContactSupport,
  isActive = true,
  initialSeconds = 120,
  loading = false,
  externalError,
  otpResetKey = 0,
}: OtpVerificationStepProps) {
  const [otp, setOtp] = useState('');
  const [localError, setLocalError] = useState<string | undefined>(undefined);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isResending, setIsResending] = useState(false);

  const resolvedCtaLabel = useMemo(
    () => ctaLabel ?? DEFAULT_CTA_BY_PURPOSE[purpose],
    [ctaLabel, purpose]
  );

  // Reset countdown and clear stale error whenever Step 2 becomes active
  useEffect(() => {
    if (isActive) {
      setSecondsLeft(initialSeconds);
      setLocalError(undefined);
    }
  }, [isActive, initialSeconds]);

  useEffect(() => {
    if (otpResetKey > 0) {
      setOtp('');
    }
  }, [otpResetKey]);

  useEffect(() => {
    if (!isActive || secondsLeft <= 0) {
      return undefined;
    }
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isActive, secondsLeft]);

  const canResend = secondsLeft === 0 && !isResending && !loading;
  const displayError = externalError ?? localError;

  const handleOtpChange = (nextValue: string) => {
    setOtp(nextValue);
    if (localError) {
      setLocalError(undefined);
    }
  };

  const handleVerifyPress = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setLocalError('Enter the 6-digit verification code.');
      return;
    }
    setLocalError(undefined);
    await onVerify(otp);
  };

  const handleResendPress = async () => {
    if (!canResend) {
      return;
    }
    setIsResending(true);
    try {
      await onResend?.();
      setOtp('');
      setLocalError(undefined);
      setSecondsLeft(initialSeconds);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topNav}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to previous step"
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <AppIcon name="arrow-back" size={18} color="textSecondary" />
          <AppText variant="label" color="textSecondary" style={styles.backText}>
            Back
          </AppText>
        </Pressable>
      </View>

      <View style={styles.header}>
        <AppText variant="h2" color="textPrimary" align="center">
          Verify OTP
        </AppText>
        <AppText variant="label" color="textSecondary" align="center" style={styles.subtitle}>
          We&apos;ve sent a 6-digit verification code to{'\n'}
          <AppText variant="label" color="textPrimary" style={styles.emailHighlight}>
            {email || 'your email'}
          </AppText>
        </AppText>
      </View>

      <View style={styles.otpWrapper}>
        <OtpInput
          value={otp}
          onChange={handleOtpChange}
          error={displayError}
          disabled={loading}
          autoFocusTrigger={isActive}
        />
      </View>

      <View style={styles.timerRow}>
        <View style={styles.timerGroup}>
          <AppIcon name="time-outline" size={16} color="textMuted" />
          <AppText variant="caption" color="textSecondary">
            Expires in{' '}
            <AppText variant="caption" color="textPrimary" style={styles.timerValue}>
              {formatCountdown(secondsLeft)}
            </AppText>
          </AppText>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Resend verification code"
          accessibilityState={{ disabled: !canResend }}
          disabled={!canResend}
          onPress={handleResendPress}
          style={({ pressed }) => [styles.resendButton, pressed && canResend && styles.pressed]}
        >
          <AppText
            variant="caption"
            color={canResend ? 'primary' : 'disabledText'}
            style={styles.resendText}
          >
            {isResending ? 'Sending...' : 'Resend Code'}
          </AppText>
        </Pressable>
      </View>

      <View style={styles.calloutBox}>
        <AppText variant="caption" color="textSecondary" style={styles.calloutText}>
          Code sent via email. Check your spam folder if not received.
        </AppText>
      </View>

      <AppButton
        title={resolvedCtaLabel}
        loading={loading}
        onPress={() => {
          void handleVerifyPress();
        }}
        style={styles.ctaButton}
        rightIcon={<AppIcon name="arrow-forward" size={18} color="textInverse" />}
      />

      <View style={styles.supportRow}>
        <AppText variant="caption" color="textMuted">
          Trouble receiving code?{' '}
        </AppText>
        <Pressable
          accessibilityRole="button"
          onPress={onContactSupport}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <AppText variant="caption" color="textPrimary" style={styles.supportLink}>
            Contact Support
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 36,
    marginBottom: spacing.xs,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
  },
  backText: {
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  subtitle: {
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  emailHighlight: {
    fontWeight: '700',
  },
  otpWrapper: {
    marginBottom: spacing.md,
  },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  timerGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  timerValue: {
    fontWeight: '700',
  },
  resendButton: {
    paddingVertical: spacing.xs,
    paddingLeft: spacing.sm,
  },
  resendText: {
    fontWeight: '600',
  },
  calloutBox: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.lg,
  },
  calloutText: {
    lineHeight: 17,
  },
  ctaButton: {
    height: 50,
  },
  supportRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  supportLink: {
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
