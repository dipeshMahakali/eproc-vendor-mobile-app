import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import type { VendorValidityInfo } from '@/features/auth/utils/gate';
import { colors, radius, spacing } from '@/theme';

import type { VendorRegistrationStatus } from '../types/dashboard.types';

export interface ValidityStatusBannerProps {
  validity: VendorValidityInfo;
  registrationStatus: VendorRegistrationStatus;
  refreshing: boolean;
  onRefreshStatus: () => void;
  onRenewPress: () => void;
}

export function ValidityStatusBanner({
  validity,
  registrationStatus,
  refreshing,
  onRefreshStatus,
  onRenewPress,
}: ValidityStatusBannerProps) {
  if (validity.isPendingActivation) {
    return (
      <View style={[styles.banner, styles.pendingBanner]}>
        <View style={styles.row}>
          <AppIcon name="time-outline" size={18} color="warning" />
          <View style={styles.textGroup}>
            <AppText style={styles.titleWarning}>
              Pending admin activation
            </AppText>
            <AppText style={styles.description}>
              Your profile and payment are under review. Procurement actions
              unlock once an administrator activates your account.
            </AppText>
          </View>
        </View>
        <Pressable
          onPress={onRefreshStatus}
          disabled={refreshing}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon
            name={refreshing ? 'sync-outline' : 'refresh-outline'}
            size={14}
            color="textPrimary"
          />
          <AppText style={styles.actionText}>
            {refreshing ? 'Checking status' : 'Refresh status'}
          </AppText>
        </Pressable>
      </View>
    );
  }

  if (registrationStatus.show_expiry_warning) {
    const days = registrationStatus.days_until_expiry;
    return (
      <View style={[styles.banner, styles.expiryBanner]}>
        <View style={styles.row}>
          <AppIcon name="alert-circle-outline" size={18} color="error" />
          <View style={styles.textGroup}>
            <AppText style={styles.titleError}>
              {registrationStatus.is_expired
                ? 'Vendor validity expired'
                : `Validity expires in ${days ?? 0} days`}
            </AppText>
            <AppText style={styles.description}>
              {registrationStatus.expiry_date
                ? `3-year registration ends on ${registrationStatus.expiry_date}. Renew to keep bidding.`
                : 'Renew your vendor registration to avoid portal interruption.'}
            </AppText>
          </View>
        </View>
        <Pressable
          onPress={onRenewPress}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.pressed,
          ]}
        >
          <AppText style={styles.actionText}>Review profile</AppText>
          <AppIcon name="chevron-forward" size={14} color="textPrimary" />
        </Pressable>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    gap: spacing.md,
  },
  pendingBanner: {
    backgroundColor: colors.accentSurface,
    borderColor: colors.accentBorder,
  },
  expiryBanner: {
    backgroundColor: colors.errorLight,
    borderColor: '#FECACA',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  titleWarning: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.warning,
  },
  titleError: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.error,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  actionButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  actionText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  pressed: {
    opacity: 0.75,
  },
});
