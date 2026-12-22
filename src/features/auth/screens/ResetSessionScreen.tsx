import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { FormActions, FormField } from '@/components/forms';
import { AppScreen, KeyboardWrapper } from '@/components/layout';
import { AppButton, AppCard, AppIcon, AppText } from '@/components/ui';
import { AuthFooter } from '@/features/auth/components/AuthFooter';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { SupportMenuModal } from '@/features/auth/components/SupportMenuModal';
import {
  useResetSessionMutation,
  useSession,
} from '@/features/auth/hooks/useAuth';
import { resetSessionSchema } from '@/features/auth/schemas/auth.schema';
import type { ResetSessionFormValues } from '@/features/auth/types/auth.types';
import type { ApiError } from '@/services/api/api.types';
import { colors, radius, spacing } from '@/theme';

export function ResetSessionScreen() {
  const params = useLocalSearchParams<{ login?: string }>();
  const { user, isAuthenticated } = useSession();
  const resetSessionMutation = useResetSessionMutation();

  const [menuVisible, setMenuVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingValues, setPendingValues] = useState<ResetSessionFormValues | null>(null);
  const [formError, setFormError] = useState<string | undefined>(undefined);

  const defaultLogin =
    (typeof params.login === 'string' ? params.login : '') ||
    user?.email ||
    user?.username ||
    '';

  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<ResetSessionFormValues>({
    resolver: zodResolver(resetSessionSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      login: defaultLogin,
      password: '',
    },
  });

  const handleRequestConfirmation = (values: ResetSessionFormValues) => {
    setFormError(undefined);
    setPendingValues({
      login: values.login.trim(),
      password: values.password,
    });
    setConfirmVisible(true);
  };

  const handleConfirmReset = async () => {
    if (!pendingValues) {
      return;
    }

    setConfirmVisible(false);
    setFormError(undefined);

    try {
      await resetSessionMutation.mutateAsync(pendingValues);
      router.replace({
        pathname: '/(auth)/login',
        params: { notice: 'session_reset' },
      });
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 422) {
        setFormError(apiErr.message || 'Invalid credentials.');
        return;
      }
      setFormError(apiErr.message || 'Unable to reset active session.');
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(isAuthenticated ? '/(app)' : '/(auth)/login');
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

            <View style={styles.stepPane}>
              <View style={styles.topNav}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Go back"
                  onPress={handleBack}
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
                  Reset Active Session
                </AppText>
                <AppText
                  variant="label"
                  color="textSecondary"
                  align="center"
                  style={styles.stepSubtitle}
                >
                </AppText>
              </View>

              {/* 
              <View style={styles.infoBanner}>
                <AppIcon name="shield-checkmark-outline" size={18} color="primary" />
                <AppText variant="caption" color="textSecondary" style={styles.infoBannerText}>
                  This will revoke all active API tokens and clear any open web or mobile sessions so you can sign in cleanly.
                </AppText>
              </View> 
              */}

              {formError ? (
                <View style={styles.errorBanner}>
                  <AppIcon name="alert-circle-outline" size={16} color="error" />
                  <AppText variant="caption" color="error" style={styles.errorBannerText}>
                    {formError}
                  </AppText>
                </View>
              ) : null}

              <View style={styles.fields}>
                <FormField
                  control={control}
                  name="login"
                  label="Email or Vendor Code"
                  placeholder="vendor@company.com or VENDOR001"
                  autoCapitalize="none"
                  autoCorrect={false}
                  leftIcon={
                    <AppIcon name="person-outline" size={18} color="textMuted" />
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
                      label="Current Password"
                      placeholder="Enter your current password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={error?.message}
                    />
                  )}
                />
              </View>

              <FormActions>
                <AppButton
                  title="Reset Session"
                  disabled={!isValid}
                  loading={resetSessionMutation.isPending}
                  onPress={() => {
                    void handleSubmit(handleRequestConfirmation)();
                  }}
                  style={styles.primaryButton}
                  rightIcon={
                    <AppIcon name="refresh-outline" size={18} color="textInverse" />
                  }
                />
              </FormActions>

              {!isAuthenticated ? (
                <View style={styles.linksRow}>
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => router.replace('/(auth)/forgot-password')}
                  >
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      style={styles.underlineLink}
                    >
                      Forgot / Reset Password?
                    </AppText>
                  </Pressable>
                </View>
              ) : null}
            </View>
          </AppCard>
        </View>

        <AuthFooter />
      </KeyboardWrapper>

      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setConfirmVisible(false)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalIconWrap}>
              <AppIcon name="log-out-outline" size={28} color="primary" />
            </View>
            <AppText variant="h3" color="textPrimary" align="center">
              Reset All Active Sessions?
            </AppText>
            <AppText
              variant="body"
              color="textSecondary"
              align="center"
              style={styles.modalBody}
            >
              This will immediately log out all active web and mobile sessions for{' '}
              <AppText variant="body" color="textPrimary" style={styles.boldText}>
                {pendingValues?.login}
              </AppText>
              . You will need to sign in again.
            </AppText>

            <View style={styles.modalActions}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setConfirmVisible(false)}
                style={styles.modalButton}
              />
              <AppButton
                title="Confirm Reset"
                loading={resetSessionMutation.isPending}
                onPress={() => {
                  void handleConfirmReset();
                }}
                style={styles.modalButton}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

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
    paddingTop: spacing.lg,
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
  stepHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  stepSubtitle: {
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  infoBannerText: {
    flex: 1,
    lineHeight: 17,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  modalIconWrap: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  modalBody: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  boldText: {
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  modalButton: {
    flex: 1,
  },
});
