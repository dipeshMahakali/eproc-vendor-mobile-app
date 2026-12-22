import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { FormActions, FormField } from '@/components/forms';
import { AppScreen, KeyboardWrapper } from '@/components/layout';
import { AppButton, AppCard, AppIcon, AppText } from '@/components/ui';
import { AuthFooter } from '@/features/auth/components/AuthFooter';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { OtpVerificationStep } from '@/features/auth/components/OtpVerificationStep';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { SupportMenuModal } from '@/features/auth/components/SupportMenuModal';
import {
  useResetPasswordMutation,
  useSendPasswordResetOtpMutation,
  useVerifyPasswordResetOtpMutation,
} from '@/features/auth/hooks/useAuth';
import {
  forgotPasswordStep1Schema,
  getResetPasswordRuleChecks,
  resetPasswordStep3Schema,
} from '@/features/auth/schemas/auth.schema';
import type {
  ForgotPasswordStep1FormValues,
  ResetPasswordStep3FormValues,
} from '@/features/auth/types/auth.types';
import type { ApiError } from '@/services/api/api.types';
import { colors, radius, spacing } from '@/theme';

const DEFAULT_RESEND_COOLDOWN_SECONDS = 60;

export function ForgotPasswordScreen() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [menuVisible, setMenuVisible] = useState(false);

  const [submittedLogin, setSubmittedLogin] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [verifiedOtp, setVerifiedOtp] = useState('');
  const [resendSeconds, setResendSeconds] = useState(DEFAULT_RESEND_COOLDOWN_SECONDS);
  const [otpResetKey, setOtpResetKey] = useState(0);

  const [needsFakeEmailResolution, setNeedsFakeEmailResolution] = useState(false);
  const [step1Error, setStep1Error] = useState<string | undefined>(undefined);
  const [otpError, setOtpError] = useState<string | undefined>(undefined);
  const [step3Error, setStep3Error] = useState<string | undefined>(undefined);
  const [resetSuccessMessage, setResetSuccessMessage] = useState<string | undefined>(
    undefined
  );

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const sendResetOtp = useSendPasswordResetOtpMutation();
  const verifyResetOtp = useVerifyPasswordResetOtpMutation();
  const resetPassword = useResetPasswordMutation();

  const step1Form = useForm<ForgotPasswordStep1FormValues>({
    resolver: zodResolver(forgotPasswordStep1Schema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      login: '',
      vendor_code: '',
      new_email: '',
    },
  });

  const step3Form = useForm<ResetPasswordStep3FormValues>({
    resolver: zodResolver(resetPasswordStep3Schema),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: {
      password: '',
      password_confirmation: '',
    },
  });

  const watchedPassword = step3Form.watch('password');
  const watchedConfirmPassword = step3Form.watch('password_confirmation');
  const passwordRuleChecks = getResetPasswordRuleChecks(watchedPassword || '');
  const passwordsMatch =
    Boolean(watchedPassword) &&
    Boolean(watchedConfirmPassword) &&
    watchedPassword === watchedConfirmPassword;

  const transitionToStep = (targetStep: 1 | 2 | 3) => {
    fadeAnim.setValue(0.35);
    setStep(targetStep);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleSendOtp = async (values: ForgotPasswordStep1FormValues) => {
    setStep1Error(undefined);
    setOtpError(undefined);

    const loginValue = values.login.trim();
    const vendorCodeValue = values.vendor_code.trim();
    const newEmailValue = values.new_email.trim();

    if (needsFakeEmailResolution) {
      let hasLocalError = false;
      if (!vendorCodeValue) {
        step1Form.setError('vendor_code', {
          type: 'manual',
          message: 'Vendor code is required to update your email.',
        });
        hasLocalError = true;
      }
      if (
        !newEmailValue ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmailValue) ||
        newEmailValue.toLowerCase().includes('@noemail.com')
      ) {
        step1Form.setError('new_email', {
          type: 'manual',
          message: 'Enter a valid email address (cannot be @noemail.com).',
        });
        hasLocalError = true;
      }
      if (hasLocalError) {
        return;
      }
    }

    try {
      const result = await sendResetOtp.mutateAsync({
        login: loginValue,
        ...(needsFakeEmailResolution
          ? {
              vendor_code: vendorCodeValue,
              new_email: newEmailValue,
            }
          : {}),
      });

      const nextIdentifier =
        needsFakeEmailResolution && newEmailValue ? newEmailValue : loginValue;

      setSubmittedLogin(nextIdentifier);
      setMaskedEmail(result.masked_email || nextIdentifier);
      setVerifiedOtp('');
      setResendSeconds(DEFAULT_RESEND_COOLDOWN_SECONDS);
      setNeedsFakeEmailResolution(false);
      setOtpResetKey((prev) => prev + 1);
      transitionToStep(2);
    } catch (err) {
      const apiErr = err as ApiError;

      if (apiErr.status === 422 && apiErr.isFakeEmail) {
        setNeedsFakeEmailResolution(true);
        if (!loginValue.includes('@') && !step1Form.getValues('vendor_code')) {
          step1Form.setValue('vendor_code', loginValue);
        }
        setStep1Error(
          apiErr.message ||
            'Your account uses a placeholder email. Enter your Vendor Code and a valid email address to receive the OTP.'
        );
        return;
      }

      if (apiErr.status === 429 && apiErr.retryAfter) {
        setResendSeconds(apiErr.retryAfter);
        setStep1Error(
          apiErr.message ||
            `Please wait ${apiErr.retryAfter} seconds before requesting another OTP.`
        );
        return;
      }

      setStep1Error(apiErr.message || 'Unable to send password reset OTP.');
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    if (!submittedLogin) {
      transitionToStep(1);
      return;
    }

    setOtpError(undefined);
    try {
      await verifyResetOtp.mutateAsync({
        login: submittedLogin,
        otp,
      });

      setVerifiedOtp(otp);
      setStep3Error(undefined);
      step3Form.reset({
        password: '',
        password_confirmation: '',
      });
      transitionToStep(3);
    } catch (err) {
      const apiErr = err as ApiError;
      const msg = apiErr.message || 'Invalid or expired OTP.';

      if (
        apiErr.status === 422 &&
        msg.toLowerCase().includes('too many invalid otp attempts')
      ) {
        setOtpResetKey((prev) => prev + 1);
      }

      setOtpError(msg);
    }
  };

  const handleResendOtp = async () => {
    if (!submittedLogin) {
      return;
    }

    setOtpError(undefined);
    try {
      const result = await sendResetOtp.mutateAsync({
        login: submittedLogin,
      });
      setMaskedEmail(result.masked_email || submittedLogin);
      setResendSeconds(DEFAULT_RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 429 && apiErr.retryAfter) {
        setResendSeconds(apiErr.retryAfter);
      }
      setOtpError(apiErr.message || 'Unable to resend OTP.');
    }
  };

  const handleResetPassword = async (values: ResetPasswordStep3FormValues) => {
    if (!submittedLogin || !verifiedOtp) {
      transitionToStep(1);
      return;
    }

    setStep3Error(undefined);
    try {
      const message = await resetPassword.mutateAsync({
        login: submittedLogin,
        otp: verifiedOtp,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });
      setResetSuccessMessage(
        message || 'Password reset successfully. Please log in with your new password.'
      );
    } catch (err) {
      const apiErr = err as ApiError;
      setStep3Error(apiErr.message || 'Unable to reset password.');
    }
  };

  return (
    <AppScreen>
      <View pointerEvents="none" style={styles.brandAccentContainer}>
        <View style={styles.brandAccentTilePrimary} />
        <View style={styles.brandAccentTileSoft} />
        <View style={styles.brandAccentCircle} />
      </View>

      <KeyboardWrapper contentContainerStyle={styles.scrollContent}>
        <View style={styles.mainContainer}>
          <AuthHeader />

          <AppCard padded={false} style={styles.card}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Support and legal policies menu"
              accessibilityState={{ expanded: menuVisible }}
              onPress={() => setMenuVisible(true)}
              style={({ pressed }) => [
                styles.overflowButton,
                pressed && styles.overflowButtonPressed,
              ]}
            >
              <AppIcon name="ellipsis-vertical" size={18} color="textSecondary" />
            </Pressable>

            <Animated.View style={{ opacity: fadeAnim }}>
              {resetSuccessMessage ? (
                <View style={styles.stepPane}>
                  <View style={styles.successIconWrap}>
                    <AppIcon name="checkmark-circle" size={48} color="success" />
                  </View>
                  <AppText variant="h2" color="textPrimary" align="center">
                    Password Reset
                  </AppText>
                  <AppText
                    variant="body"
                    color="textSecondary"
                    align="center"
                    style={styles.successMessage}
                  >
                    {resetSuccessMessage}
                  </AppText>
                  <AppButton
                    title="Back to Sign In"
                    onPress={() => router.replace('/(auth)/login')}
                    style={styles.primaryButton}
                    rightIcon={
                      <AppIcon name="arrow-forward" size={18} color="textInverse" />
                    }
                  />
                </View>
              ) : null}

              {!resetSuccessMessage && step === 1 ? (
                <View style={styles.stepPane}>
                  <View style={styles.topNav}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Back to Sign In"
                      onPress={() => router.replace('/(auth)/login')}
                      style={({ pressed }) => [
                        styles.backButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <AppIcon name="arrow-back" size={18} color="textSecondary" />
                      <AppText variant="label" color="textSecondary" style={styles.backText}>
                        Sign In
                      </AppText>
                    </Pressable>
                  </View>

                  <View style={styles.stepHeader}>
                    <AppText variant="h2" color="textPrimary" align="center">
                      Reset Password
                    </AppText>
                    <AppText
                      variant="label"
                      color="textSecondary"
                      align="center"
                      style={styles.stepSubtitle}
                    >
                      Enter your email or vendor code to receive an OTP.
                    </AppText>
                  </View>

                  {step1Error ? (
                    <View style={styles.errorBanner}>
                      <AppIcon name="alert-circle-outline" size={16} color="error" />
                      <AppText variant="caption" color="error" style={styles.errorBannerText}>
                        {step1Error}
                      </AppText>
                    </View>
                  ) : null}

                  <View style={styles.fields}>
                    <FormField
                      control={step1Form.control}
                      name="login"
                      label="Email, Username, or Vendor Code"
                      placeholder="vendor@company.com or VENDOR001"
                      autoCapitalize="none"
                      autoCorrect={false}
                      leftIcon={
                        <AppIcon name="person-outline" size={18} color="textMuted" />
                      }
                    />

                    {needsFakeEmailResolution ? (
                      <View style={styles.fakeEmailBox}>
                        <View style={styles.fakeEmailHeader}>
                          <AppIcon name="mail-unread-outline" size={16} color="primary" />
                          <AppText variant="label" color="textPrimary" style={styles.fakeEmailTitle}>
                            Update Placeholder Email
                          </AppText>
                        </View>
                        <AppText variant="caption" color="textSecondary" style={styles.fakeEmailHint}>
                          Provide your Vendor Code and a valid email address so we can send your OTP.
                        </AppText>

                        <View style={styles.fakeEmailFields}>
                          <FormField
                            control={step1Form.control}
                            name="vendor_code"
                            label="Vendor Code"
                            placeholder="Enter your vendor code"
                            autoCapitalize="characters"
                            autoCorrect={false}
                            leftIcon={
                              <AppIcon name="business-outline" size={18} color="textMuted" />
                            }
                          />

                          <FormField
                            control={step1Form.control}
                            name="new_email"
                            label="New Valid Email"
                            placeholder="vendor@company.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete="email"
                            textContentType="emailAddress"
                            leftIcon={
                              <AppIcon name="mail-outline" size={18} color="textMuted" />
                            }
                          />
                        </View>
                      </View>
                    ) : null}
                  </View>

                  <FormActions>
                    <AppButton
                      title="Send OTP"
                      disabled={!step1Form.formState.isValid}
                      loading={sendResetOtp.isPending}
                      onPress={() => {
                        void step1Form.handleSubmit(handleSendOtp)();
                      }}
                      style={styles.primaryButton}
                      rightIcon={
                        <AppIcon name="arrow-forward" size={18} color="textInverse" />
                      }
                    />
                  </FormActions>

                  <View style={styles.linksRow}>
                    <Pressable
                      accessibilityRole="link"
                      onPress={() => router.push('/(auth)/reset-session')}
                    >
                      <AppText
                        variant="caption"
                        color="textSecondary"
                        style={styles.underlineLink}
                      >
                        Reset Active Session
                      </AppText>
                    </Pressable>
                  </View>
                </View>
              ) : null}

              {!resetSuccessMessage && step === 2 ? (
                <View style={styles.stepPane}>
                  <OtpVerificationStep
                    email={maskedEmail || submittedLogin}
                    purpose="reset"
                    ctaLabel="Verify OTP"
                    initialSeconds={resendSeconds}
                    isActive={step === 2}
                    loading={verifyResetOtp.isPending}
                    externalError={otpError}
                    otpResetKey={otpResetKey}
                    onBack={() => {
                      setOtpError(undefined);
                      transitionToStep(1);
                    }}
                    onVerify={handleVerifyOtp}
                    onResend={handleResendOtp}
                    onContactSupport={() => setMenuVisible(true)}
                  />
                </View>
              ) : null}

              {!resetSuccessMessage && step === 3 ? (
                <View style={styles.stepPane}>
                  <View style={styles.topNav}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Back to Verify OTP"
                      onPress={() => {
                        setStep3Error(undefined);
                        transitionToStep(2);
                      }}
                      style={({ pressed }) => [
                        styles.backButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <AppIcon name="arrow-back" size={18} color="textSecondary" />
                      <AppText variant="label" color="textSecondary" style={styles.backText}>
                        Back
                      </AppText>
                    </Pressable>
                  </View>

                  <View style={styles.stepHeader}>
                    <AppText variant="h2" color="textPrimary" align="center">
                      Set New Password
                    </AppText>
                    <AppText
                      variant="label"
                      color="textSecondary"
                      align="center"
                      style={styles.stepSubtitle}
                    >
                      OTP verified for{' '}
                      <AppText variant="label" color="textPrimary" style={styles.emailHighlight}>
                        {maskedEmail || submittedLogin}
                      </AppText>
                      . Create your new password.
                    </AppText>
                  </View>

                  {step3Error ? (
                    <View style={styles.errorBanner}>
                      <AppIcon name="alert-circle-outline" size={16} color="error" />
                      <AppText variant="caption" color="error" style={styles.errorBannerText}>
                        {step3Error}
                      </AppText>
                    </View>
                  ) : null}

                  <View style={styles.fields}>
                    <Controller
                      control={step3Form.control}
                      name="password"
                      render={({
                        field: { value, onChange, onBlur },
                        fieldState: { error },
                      }) => (
                        <PasswordInput
                          label="New Password"
                          placeholder="Create a strong password"
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          error={error?.message}
                          textContentType="newPassword"
                          autoComplete="new-password"
                        />
                      )}
                    />

                    <View style={styles.rulesGrid}>
                      {passwordRuleChecks.map((rule) => (
                        <View key={rule.key} style={styles.ruleItem}>
                          <AppIcon
                            name={rule.met ? 'checkmark-circle' : 'ellipse-outline'}
                            size={14}
                            color={rule.met ? 'success' : 'textMuted'}
                          />
                          <AppText
                            variant="caption"
                            color={rule.met ? 'textPrimary' : 'textMuted'}
                            style={styles.ruleLabel}
                          >
                            {rule.label}
                          </AppText>
                        </View>
                      ))}
                      <View style={styles.ruleItem}>
                        <AppIcon
                          name={passwordsMatch ? 'checkmark-circle' : 'ellipse-outline'}
                          size={14}
                          color={passwordsMatch ? 'success' : 'textMuted'}
                        />
                        <AppText
                          variant="caption"
                          color={passwordsMatch ? 'textPrimary' : 'textMuted'}
                          style={styles.ruleLabel}
                        >
                          Passwords match
                        </AppText>
                      </View>
                    </View>

                    <Controller
                      control={step3Form.control}
                      name="password_confirmation"
                      render={({
                        field: { value, onChange, onBlur },
                        fieldState: { error },
                      }) => (
                        <PasswordInput
                          label="Confirm Password"
                          placeholder="Re-enter your new password"
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          error={error?.message}
                          textContentType="newPassword"
                          autoComplete="new-password"
                        />
                      )}
                    />
                  </View>

                  <FormActions>
                    <AppButton
                      title="Reset Password"
                      disabled={!step3Form.formState.isValid}
                      loading={resetPassword.isPending}
                      onPress={() => {
                        void step3Form.handleSubmit(handleResetPassword)();
                      }}
                      style={styles.primaryButton}
                      rightIcon={
                        <AppIcon name="checkmark" size={18} color="textInverse" />
                      }
                    />
                  </FormActions>
                </View>
              ) : null}
            </Animated.View>
          </AppCard>
        </View>

        <AuthFooter />
      </KeyboardWrapper>

      <SupportMenuModal
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  brandAccentContainer: {
    position: 'absolute',
    top: -16,
    right: -16,
    width: 140,
    height: 140,
    opacity: 0.14,
  },
  brandAccentTilePrimary: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 48,
    height: 48,
    borderBottomLeftRadius: radius.xl,
    backgroundColor: colors.primary,
  },
  brandAccentTileSoft: {
    position: 'absolute',
    top: 16,
    right: 72,
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    opacity: 0.45,
  },
  brandAccentCircle: {
    position: 'absolute',
    top: 72,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    opacity: 0.35,
  },
  scrollContent: {
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
  },
  mainContainer: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  card: {
    width: '100%',
    overflow: 'hidden',
    borderColor: colors.borderSubtle,
  },
  overflowButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overflowButtonPressed: {
    backgroundColor: colors.surfaceSubtle,
  },
  stepPane: {
    width: '100%',
    padding: spacing.lg,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 32,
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
  stepHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  stepSubtitle: {
    marginTop: spacing.xs,
    lineHeight: 19,
  },
  emailHighlight: {
    fontWeight: '700',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.errorLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    flex: 1,
  },
  fields: {
    gap: spacing.md,
  },
  fakeEmailBox: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  fakeEmailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  fakeEmailTitle: {
    fontWeight: '600',
  },
  fakeEmailHint: {
    lineHeight: 17,
  },
  fakeEmailFields: {
    marginTop: spacing.xs,
    gap: spacing.md,
  },
  rulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    width: '48%',
  },
  ruleLabel: {
    flexShrink: 1,
    fontSize: 11,
    lineHeight: 15,
  },
  primaryButton: {
    height: 50,
  },
  linksRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  underlineLink: {
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  successIconWrap: {
    alignItems: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  successMessage: {
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
});
