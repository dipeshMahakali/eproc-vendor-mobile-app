import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { FormActions, FormField } from '@/components/forms';
import { AppScreen, KeyboardWrapper } from '@/components/layout';
import { AppButton, AppCard, AppCheckbox, AppIcon, AppText } from '@/components/ui';
import { AuthFooter } from '@/features/auth/components/AuthFooter';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { OtpVerificationStep } from '@/features/auth/components/OtpVerificationStep';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { SupportMenuModal } from '@/features/auth/components/SupportMenuModal';
import { openPolicyPage } from '@/features/auth/utils/policies';
import {
  useLoginMutation,
  useSendLoginOtpMutation,
} from '@/features/auth/hooks/useAuth';
import { credentialsSchema } from '@/features/auth/schemas/auth.schema';
import type { CredentialsFormValues } from '@/features/auth/types/auth.types';
import type { ApiError } from '@/services/api/api.types';
import { colors, radius, spacing } from '@/theme';

const SLIDE_EASING = Easing.bezier(0.22, 1, 0.36, 1);
const SLIDE_DURATION_MS = 300;

export function LoginScreen() {
  const params = useLocalSearchParams<{ notice?: string }>();
  const [step, setStep] = useState<1 | 2>(1);
  const [cardWidth, setCardWidth] = useState(0);
  const [menuVisible, setMenuVisible] = useState(false);

  const [credentials, setCredentials] = useState<{
    email: string;
    password: string;
  } | null>(null);
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpExpiresIn, setOtpExpiresIn] = useState(120);
  const [step1Error, setStep1Error] = useState<string | undefined>(undefined);
  const [otpError, setOtpError] = useState<string | undefined>(undefined);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const sendLoginOtp = useSendLoginOtpMutation();
  const loginMutation = useLoginMutation();

  const {
    control,
    handleSubmit,
    getValues,
    formState: { isValid },
  } = useForm<CredentialsFormValues>({
    resolver: zodResolver(credentialsSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
      acceptTerms: false,
    },
  });

  const goToStep = (targetStep: 1 | 2) => {
    setStep(targetStep);
    if (cardWidth > 0) {
      Animated.timing(slideAnim, {
        toValue: targetStep === 1 ? 0 : -cardWidth,
        duration: SLIDE_DURATION_MS,
        easing: SLIDE_EASING,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleCardLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0 && nextWidth !== cardWidth) {
      setCardWidth(nextWidth);
      slideAnim.setValue(step === 1 ? 0 : -nextWidth);
    }
  };

  const handleRequestOtp = async (values: CredentialsFormValues) => {
    setStep1Error(undefined);
    setOtpError(undefined);

    const trimmedIdentifier = values.email.trim();
    try {
      const result = await sendLoginOtp.mutateAsync({
        email: trimmedIdentifier,
        password: values.password,
      });

      setCredentials({
        email: trimmedIdentifier,
        password: values.password,
      });
      setMaskedEmail(result.masked_email || trimmedIdentifier);
      setOtpExpiresIn(result.expires_in || 120);
      goToStep(2);
    } catch (err) {
      const apiErr = err as ApiError;
      setStep1Error(apiErr.message || 'Unable to send login OTP.');
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    if (!credentials) {
      goToStep(1);
      return;
    }

    setOtpError(undefined);
    try {
      await loginMutation.mutateAsync({
        email: credentials.email,
        password: credentials.password,
        otp,
      });
      router.replace('/(app)');
    } catch (err) {
      const apiErr = err as ApiError;
      setOtpError(apiErr.message || 'Invalid or expired OTP.');
    }
  };

  const handleResendOtp = async () => {
    if (!credentials) {
      return;
    }
    setOtpError(undefined);
    try {
      const result = await sendLoginOtp.mutateAsync(credentials);
      setMaskedEmail(result.masked_email || credentials.email);
      setOtpExpiresIn(result.expires_in || 120);
    } catch (err) {
      const apiErr = err as ApiError;
      setOtpError(apiErr.message || 'Unable to resend OTP.');
    }
  };

  const showSessionResetNotice = params.notice === 'session_reset' && !step1Error;
  const isSessionConflictError = Boolean(
    step1Error &&
      (step1Error.toLowerCase().includes('already logged in') ||
        step1Error.toLowerCase().includes('active session'))
  );

  const navigateToResetSession = () => {
    const currentEmail = getValues('email').trim();
    router.push({
      pathname: '/(auth)/reset-session',
      params: currentEmail ? { login: currentEmail } : undefined,
    });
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

          <AppCard
            padded={false}
            style={styles.card}
            onLayout={handleCardLayout}
          >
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

            <Animated.View
              style={[
                styles.sliderTrack,
                cardWidth > 0 ? { width: cardWidth * 2 } : undefined,
                { transform: [{ translateX: slideAnim }] },
              ]}
            >
              {/* STEP 1: SIGN IN (CREDENTIALS & CONSENT) */}
              <View
                pointerEvents={step === 1 ? 'auto' : 'none'}
                style={[
                  styles.stepPane,
                  cardWidth > 0 ? { width: cardWidth } : undefined,
                ]}
              >
                <View style={styles.stepHeader}>
                  <AppText variant="h2" color="textPrimary" align="center">
                    Sign In
                  </AppText>
                  <AppText
                    variant="label"
                    color="textSecondary"
                    align="center"
                    style={styles.stepSubtitle}
                  >
                    {/* Enter your email &amp; password to request an OTP */}
                  </AppText>
                </View>

                {showSessionResetNotice ? (
                  <View style={styles.successBanner}>
                    <AppIcon name="checkmark-circle-outline" size={16} color="success" />
                    <AppText variant="caption" color="success" style={styles.errorBannerText}>
                      Session and active tokens reset successfully.
                    </AppText>
                  </View>
                ) : null}

                {step1Error ? (
                  <View style={styles.errorBanner}>
                    <AppIcon name="alert-circle-outline" size={16} color="error" />
                    <View style={styles.errorBannerContent}>
                      <AppText variant="caption" color="error">
                        {step1Error}
                      </AppText>
                      {isSessionConflictError ? (
                        <Pressable
                          accessibilityRole="link"
                          onPress={navigateToResetSession}
                          style={styles.inlineResetAction}
                        >
                          <AppText
                            variant="caption"
                            color="primary"
                            style={styles.underlineLink}
                          >
                            Reset Active Session
                          </AppText>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                ) : null}

                <View style={styles.fields}>
                  <FormField
                    control={control}
                    name="email"
                    label="Email Address"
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

                  <Controller
                    control={control}
                    name="password"
                    render={({
                      field: { value, onChange, onBlur },
                      fieldState: { error },
                    }) => (
                      <PasswordInput
                        label="Password"
                        placeholder="Enter your password"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        error={error?.message}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="acceptTerms"
                    render={({
                      field: { value, onChange },
                      fieldState: { error },
                    }) => (
                      <AppCheckbox
                        checked={value}
                        onChange={onChange}
                        error={error?.message}
                        labelNode={
                          <View style={styles.termsRow}>
                            <AppText variant="label" color="textSecondary">
                              I agree to the{' '}
                            </AppText>
                            <Pressable
                              accessibilityRole="link"
                              onPress={() => {
                                void openPolicyPage('terms');
                              }}
                            >
                              <AppText
                                variant="label"
                                color="textPrimary"
                                style={styles.underlineLink}
                              >
                                Terms &amp; Conditions
                              </AppText>
                            </Pressable>
                          </View>
                        }
                      />
                    )}
                  />
                </View>

                <FormActions>
                  <AppButton
                    title="Get OTP"
                    disabled={!isValid}
                    loading={sendLoginOtp.isPending}
                    onPress={() => {
                      void handleSubmit(handleRequestOtp)();
                    }}
                    style={styles.primaryButton}
                    rightIcon={
                      <AppIcon
                        name="arrow-forward"
                        size={18}
                        color="textInverse"
                      />
                    }
                  />
                </FormActions>

                <View style={styles.linksRow}>
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => router.push('/(auth)/forgot-password')}
                  >
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      style={styles.underlineLink}
                    >
                      Forgot / Reset Password?
                    </AppText>
                  </Pressable>

                  <AppText variant="caption" color="textMuted">
                    •
                  </AppText>

                  <Pressable
                    accessibilityRole="link"
                    onPress={navigateToResetSession}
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

                <View style={styles.signupRow}>
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => router.push('/(auth)/signup')}
                  >
                    <AppText variant="caption" color="textSecondary">
                      New Vendor?{' '}
                      <AppText
                        variant="caption"
                        color="textPrimary"
                        style={styles.underlineLink}
                      >
                        Sign Up
                      </AppText>
                    </AppText>
                  </Pressable>
                </View>
              </View>

              {/* STEP 2: REUSABLE OTP VERIFICATION */}
              <View
                pointerEvents={step === 2 ? 'auto' : 'none'}
                style={[
                  styles.stepPane,
                  cardWidth > 0 ? { width: cardWidth } : undefined,
                ]}
              >
                <OtpVerificationStep
                  email={maskedEmail || credentials?.email || ''}
                  purpose="login"
                  initialSeconds={otpExpiresIn}
                  isActive={step === 2}
                  loading={loginMutation.isPending}
                  externalError={otpError}
                  onBack={() => {
                    setOtpError(undefined);
                    goToStep(1);
                  }}
                  onVerify={handleVerifyOtp}
                  onResend={handleResendOtp}
                  onContactSupport={() => setMenuVisible(true)}
                />
              </View>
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
  sliderTrack: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepPane: {
    width: '100%',
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  stepHeader: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  stepSubtitle: {
    marginTop: spacing.xs,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs + 2,
    backgroundColor: colors.errorLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  errorBannerContent: {
    flex: 1,
    gap: spacing.xs,
  },
  errorBannerText: {
    flex: 1,
  },
  inlineResetAction: {
    alignSelf: 'flex-start',
  },
  fields: {
    gap: spacing.md,
  },
  termsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  underlineLink: {
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  primaryButton: {
    height: 50,
  },
  linksRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  signupRow: {
    marginTop: spacing.sm,
    alignItems: 'center',
  },
});
