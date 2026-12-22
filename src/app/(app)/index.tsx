import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/layout';
import { AppButton, AppCard, AppText } from '@/components/ui';
import { useLogoutMutation, useSession } from '@/features/auth/hooks/useAuth';
import { spacing } from '@/theme';

export default function VendorHomeRoute() {
  const { user } = useSession();
  const logoutMutation = useLogoutMutation();

  const vendorDetails = user?.vendor_details ?? user?.vendorDetails;
  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || 'Vendor';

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
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  meta: {
    marginTop: spacing.xs,
  },
  actions: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
});
