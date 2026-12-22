import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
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
import { authApi } from '@/features/auth/api/auth.api';
import { AuthFooter } from '@/features/auth/components/AuthFooter';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { OtpVerificationStep } from '@/features/auth/components/OtpVerificationStep';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { SupportMenuModal } from '@/features/auth/components/SupportMenuModal';
import { openPolicyPage } from '@/features/auth/utils/policies';
import {
  useRegisterMutation,
  useResendEmailOtpMutation,
  useVerifyEmailOtpMutation,
} from '@/features/auth/hooks/useAuth';
import { registerSchema } from '@/features/auth/schemas/auth.schema';
import type { RegisterFormValues } from '@/features/auth/types/auth.types';
import type { ApiError, ValidationErrors } from '@/services/api/api.types';
import { colors, radius, spacing } from '@/theme';

const SLIDE_EASING = Easing.bezier(0.22, 1, 0.36, 1);
const SLIDE_DURATION_MS = 300;

export function SignupScreen() {
  const [step, setStep] = useState<1 | 2>(1);
  const [cardWidth, setCardWidth] = useState(0);
  const [menuVisible, setMenuVisible] = useState(false);

  const [registeredEmail, setRegisteredEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpExpiresIn, setOtpExpiresIn] = useState(600);
  const [step1Error, setStep1Error] = useState<string | undefined>(undefined);
  const [otpError, setOtpError] = useState<string | undefined>(undefined);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const registerMutation = useRegisterMutation();
  const verifyEmailOtp = useVerifyEmailOtpMutation();
  const resendEmailOtp = useResendEmailOtpMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { isValid },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      contact_number: '',
      email: '',
      password: '',
      password_confirmation: '',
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

  const handleRegister = async (values: RegisterFormValues) => {
    setStep1Error(undefined);
    setOtpError(undefined);
    const trimmedEmail = values.email.trim();

    try {
      const check = await authApi.checkEmail(trimmedEmail);
      if (check.exists) {
        setError('email', { message: 'This email is already registered.' });
        return;
      }

      const result = await registerMutation.mutateAsync({
        name: values.name.trim(),
        contact_number: values.contact_number.trim(),
        email: trimmedEmail,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });

      setRegisteredEmail(result.email || trimmedEmail);
      setMaskedEmail(result.masked_email || trimmedEmail);
      setOtpExpiresIn(result.expires_in || 600);
      goToStep(2);
    } catch (err) {
      const apiErr = err as ApiError;
      const validationErrors = apiErr.errors as ValidationErrors | undefined;
      if (validationErrors && typeof validationErrors === 'object') {
        const firstEmailErr = validationErrors.email?.[0];
        if (firstEmailErr) {
          setError('email', { message: firstEmailErr });
          return;
        }
      }
      setStep1Error(apiErr.message || 'Registration failed. Please try again.');
    }
  };

  const handleVerifyEmailOtp = async (otp: string) => {
    if (!registeredEmail) {
      goToStep(1);
      return;
    }

    setOtpError(undefined);
    try {
      await verifyEmailOtp.mutateAsync({
        email: registeredEmail,
        email_otp: otp,
      });
      Alert.alert(
        'Email Verified',
        'Your email has been verified. Please sign in to continue.',
        [{ text: 'Sign In', onPress: () => router.replace('/(auth)/login') }]
      );
    } catch (err) {
      const apiErr = err as ApiError;
      setOtpError(apiErr.message || 'Invalid or expired OTP.');
    }
  };

  const handleResendOtp = async () => {
    if (!registeredEmail) {
      return;
    }
    setOtpError(undefined);
    try {
      const result = await resendEmailOtp.mutateAsync({ email: registeredEmail });
      setMaskedEmail(result.masked_email || registeredEmail);
      setOtpExpiresIn(result.expires_in || 600);
    } catch (err) {
      const apiErr = err as ApiError;
      setOtpError(apiErr.message || 'Unable to resend OTP.');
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
              {/* STEP 1: VENDOR REGISTRATION */}
              <View
                pointerEvents={step === 1 ? 'auto' : 'none'}
                style={[
                  styles.stepPane,
                  cardWidth > 0 ? { width: cardWidth } : undefined,
                ]}
              >
                <View style={styles.stepHeader}>
                  <AppText variant="h2" color="textPrimary" align="center">
                    Vendor Registration
                  </AppText>
                  <AppText
                    variant="label"
                    color="textSecondary"
                    align="center"
                    style={styles.stepSubtitle}
                  >
                    Create your vendor account to get started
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
                    control={control}
                    name="name"
                    label="Full Name / Key Person"
                    required
                    placeholder="Enter full name"
                    autoCapitalize="words"
                    leftIcon={
                      <AppIcon name="person-outline" size={18} color="textMuted" />
                    }
                  />

                  <FormField
                    control={control}
                    name="contact_number"
                    label="Contact Number"
                    required
                    placeholder="10-digit mobile number"
                    keyboardType="number-pad"
                    inputMode="numeric"
                    maxLength={10}
                    transformText={(text) => text.replace(/\D/g, '').slice(0, 10)}
                    leftIcon={
                      <AppIcon name="call-outline" size={18} color="textMuted" />
                    }
                  />

                  <FormField
                    control={control}
                    name="email"
                    label="Email Address"
                    required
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
                        required
                        placeholder="Minimum 8 characters"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        error={error?.message}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="password_confirmation"
                    render={({
                      field: { value, onChange, onBlur },
                      fieldState: { error },
                    }) => (
                      <PasswordInput
                        label="Confirm Password"
                        required
                        placeholder="Re-enter your password"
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
                    title="Register & Get OTP"
                    disabled={!isValid}
                    loading={registerMutation.isPending}
                    onPress={() => {
                      void handleSubmit(handleRegister)();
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
                    onPress={() => router.replace('/(auth)/login')}
                  >
                    <AppText variant="caption" color="textSecondary">
                      Already registered?{' '}
                      <AppText
                        variant="caption"
                        color="textPrimary"
                        style={styles.underlineLink}
                      >
                        Sign In
                      </AppText>
                    </AppText>
                  </Pressable>
                </View>
              </View>

              {/* STEP 2: REUSED OTP VERIFICATION */}
              <View
                pointerEvents={step === 2 ? 'auto' : 'none'}
                style={[
                  styles.stepPane,
                  cardWidth > 0 ? { width: cardWidth } : undefined,
                ]}
              >
                <OtpVerificationStep
                  email={maskedEmail || registeredEmail}
                  purpose="signup"
                  initialSeconds={otpExpiresIn}
                  isActive={step === 2}
                  loading={verifyEmailOtp.isPending}
                  externalError={otpError}
                  onBack={() => {
                    setOtpError(undefined);
                    goToStep(1);
                  }}
                  onVerify={handleVerifyEmailOtp}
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
    justifyContent: 'center',
    alignItems: 'center',
  },
});
