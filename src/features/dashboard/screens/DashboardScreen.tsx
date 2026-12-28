import { Href, router } from 'expo-router';
import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeInDown } from 'react-native-reanimated';

import { AppScreen } from '@/components/layout';
import { AppButton, AppCard, AppText } from '@/components/ui';
import { useLogoutMutation, useSession } from '@/features/auth/hooks/useAuth';
import { getVendorValidityInfo } from '@/features/auth/utils/gate';
import type { ApiError } from '@/services/api/api.types';
import { colors, spacing } from '@/theme';

import { AccountActionsModal } from '../components/AccountActionsModal';
import { ActivityTrendChart } from '../components/ActivityTrendChart';
import { ClosingSoonList } from '../components/ClosingSoonList';
import {
  type AnchorRect,
  DashboardHeader,
} from '../components/DashboardHeader';
import { DashboardSkeleton } from '../components/DashboardSkeleton';
import { KpiOverviewGrid } from '../components/KpiOverviewGrid';
import { RecentActivityList } from '../components/RecentActivityList';
import { SubmissionBreakdownCard } from '../components/SubmissionBreakdownCard';
import { TopMaterialsCard } from '../components/TopMaterialsCard';
import { ValidityStatusBanner } from '../components/ValidityStatusBanner';
import { useVendorDashboard } from '../hooks/useDashboard';

const ENTER_EASING = Easing.out(Easing.cubic);

function getSectionEnter(index: number) {
  return FadeInDown.duration(280)
    .delay(index * 45)
    .easing(ENTER_EASING);
}

export function DashboardScreen() {
  const { user, refreshUser } = useSession();
  const logoutMutation = useLogoutMutation();
  const validity = getVendorValidityInfo(user);

  const [menuAnchor, setMenuAnchor] = useState<AnchorRect | null>(null);

  const {
    data,
    charts,
    range,
    changeRange,
    isLoading,
    isError,
    error,
    isChartsFetching,
    isRefreshingMetrics,
    refetchAll,
    refreshMetrics,
  } = useVendorDashboard('7d');

  const handleRefresh = async () => {
    await Promise.all([refreshMetrics(), refreshUser()]);
  };

  if (isLoading && !data) {
    return (
      <AppScreen>
        <DashboardSkeleton />
      </AppScreen>
    );
  }

  if (isError && !data) {
    const apiErr = error as unknown as ApiError | undefined;
    return (
      <AppScreen contentStyle={styles.errorContainer}>
        <AppCard style={styles.errorCard}>
          <AppText variant="h3" color="textPrimary">
            Unable to load dashboard
          </AppText>
          <AppText variant="body" color="textSecondary" style={styles.errorMsg}>
            {apiErr?.message || 'Check your connection and try again.'}
          </AppText>
          <View style={styles.errorActions}>
            <AppButton title="Retry" onPress={() => void refetchAll()} />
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

  if (!data) {
    return null;
  }

  const showValidityBanner =
    validity.isPendingActivation ||
    data.vendor_summary.registration_status.show_expiry_warning;

  return (
    <AppScreen edges={['top', 'bottom']}>
      <DashboardHeader
        vendor={data.vendor_summary}
        unreadNotifications={data.metrics.notifications.unread_count}
        onOpenAccountMenu={(anchor) => setMenuAnchor(anchor)}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshingMetrics}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {showValidityBanner ? (
          <Animated.View entering={getSectionEnter(0)}>
            <ValidityStatusBanner
              validity={validity}
              registrationStatus={data.vendor_summary.registration_status}
              refreshing={isRefreshingMetrics}
              onRefreshStatus={() => void handleRefresh()}
              onRenewPress={() => router.push('/(app)/vendor-profile' as Href)}
            />
          </Animated.View>
        ) : null}

        <Animated.View entering={getSectionEnter(1)}>
          <KpiOverviewGrid metrics={data.metrics} />
        </Animated.View>

        {charts ? (
          <Animated.View entering={getSectionEnter(2)}>
            <ActivityTrendChart
              charts={charts}
              range={range}
              isFetching={isChartsFetching}
              onChangeRange={changeRange}
            />
          </Animated.View>
        ) : null}

        {charts ? (
          <Animated.View entering={getSectionEnter(3)}>
            <SubmissionBreakdownCard charts={charts} range={range} />
          </Animated.View>
        ) : null}

        <Animated.View entering={getSectionEnter(4)}>
          <ClosingSoonList items={data.closing_soon} />
        </Animated.View>

        {charts ? (
          <Animated.View entering={getSectionEnter(5)}>
            <TopMaterialsCard topMaterials={charts.top_materials} />
          </Animated.View>
        ) : null}

        <Animated.View entering={getSectionEnter(6)}>
          <RecentActivityList items={data.recent_activity} />
        </Animated.View>
      </ScrollView>

      <AccountActionsModal
        visible={menuAnchor !== null}
        anchor={menuAnchor}
        vendor={data.vendor_summary}
        signingOut={logoutMutation.isPending}
        onClose={() => setMenuAnchor(null)}
        onOpenProfile={() => router.push('/(app)/vendor-profile' as Href)}
        onOpenResetSession={() => router.push('/(app)/reset-session' as Href)}
        onSignOut={() => logoutMutation.mutate()}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  errorCard: {
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
    gap: spacing.sm,
  },
  errorMsg: {
    marginBottom: spacing.sm,
  },
  errorActions: {
    gap: spacing.sm,
  },
});
