import { Href, Redirect, router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/layout';
import { AppButton, AppCard, AppIcon, AppText } from '@/components/ui';
import { useLogoutMutation, useSession } from '@/features/auth/hooks/useAuth';
import {
  getVendorValidityInfo,
  needsProfileRegistration,
} from '@/features/auth/utils/gate';
import { colors, radius, spacing } from '@/theme';

function formatDate(date: Date | null): string {
  if (!date) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function VendorHomeRoute() {
  const { user, refreshUser } = useSession();
  const logoutMutation = useLogoutMutation();
  const [refreshing, setRefreshing] = useState(false);

  const validity = getVendorValidityInfo(user);

  if (needsProfileRegistration(user) || validity.isExpired) {
    return <Redirect href={'/(app)/vendor-profile' as Href} />;
  }

  const vendorDetails = user?.vendor_details ?? user?.vendorDetails;
  const fullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') || 'Vendor';

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshUser();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <AppScreen contentStyle={styles.container}>
      <AppCard style={styles.card}>
        <AppText variant="h2" color="primary">
          Sabar Dairy Vendor Portal
        </AppText>
        <AppText variant="body" color="textSecondary" style={styles.subtitle}>
          Authenticated as {fullName} ({user?.email})
        </AppText>

        {vendorDetails?.vendor_code ? (
          <AppText variant="label" color="textMuted" style={styles.meta}>
            Vendor Code: {vendorDetails.vendor_code}
          </AppText>
        ) : null}

        {validity.isPendingActivation ? (
          <View style={styles.pendingBanner}>
            <View style={styles.bannerHeader}>
              <AppIcon name="time-outline" size={18} color="warning" />
              <AppText variant="label" color="warning">
                Pending Admin Activation
              </AppText>
            </View>
            <AppText variant="caption" color="textSecondary">
              Your profile and payment have been submitted. An administrator will
              activate your account after reviewing your payment documents.
            </AppText>
            <AppButton
              title="Refresh Activation Status"
              variant="outline"
              loading={refreshing}
              onPress={handleRefresh}
              style={styles.refreshBtn}
            />
          </View>
        ) : (
          <View style={styles.activeBox}>
            <View style={styles.bannerHeader}>
              <AppIcon name="checkmark-circle-outline" size={18} color="success" />
              <AppText variant="label" color="success">
                Active Vendor Account (3-Year Validity)
              </AppText>
            </View>
            <AppText variant="caption" color="textSecondary">
              Activated: {formatDate(validity.activatedDate)} · Valid Until:{' '}
              {formatDate(validity.expiryDate)}
            </AppText>
            {validity.showWarning && validity.daysUntilExpiry !== null ? (
              <AppText variant="caption" color="warning" style={styles.warningText}>
                Your 3-year vendor validity expires in {validity.daysUntilExpiry}{' '}
                day(s). Please renew before expiry to avoid portal interruption.
              </AppText>
            ) : null}
          </View>
        )}

        <View style={styles.actions}>
          <AppButton
            title="Reset Active Session"
            variant="outline"
            onPress={() => router.push('/(app)/reset-session')}
          />
          <AppButton
            title="Sign Out"
            variant="outline"
            loading={logoutMutation.isPending}
            onPress={() => logoutMutation.mutate()}
          />
        </View>
      </AppCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  meta: {
    marginTop: spacing.xs,
  },
  pendingBanner: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.warningLight,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    gap: spacing.xs,
  },
  activeBox: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.successLight,
    borderWidth: 1,
    borderColor: colors.success,
    gap: spacing.xs,
  },
  bannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  warningText: {
    marginTop: spacing.xxs,
    fontWeight: '600',
  },
  refreshBtn: {
    marginTop: spacing.xs,
    height: 38,
  },
  actions: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
});
