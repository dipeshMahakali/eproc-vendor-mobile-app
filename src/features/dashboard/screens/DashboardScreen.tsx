import { Href, router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeInDown } from 'react-native-reanimated';

import { AppToast, type ToastState } from '@/components/feedback';
import { AppScreen } from '@/components/layout';
import { AppButton, AppCard, AppText } from '@/components/ui';
import { useLogoutMutation, useSession } from '@/features/auth/hooks/useAuth';
import { getVendorValidityInfo } from '@/features/auth/utils/gate';
import type { ApiError } from '@/services/api/api.types';

import { AccountActionsModal } from '../components/AccountActionsModal';
import { ActivityTrendChart } from '../components/ActivityTrendChart';
import { Banner } from '../components/Banner';
import { DashboardSkeleton } from '../components/DashboardSkeleton';
import { KpiOverviewGrid } from '../components/KpiOverviewGrid';
import { type AnchorRect, Navbar } from '../components/Navbar';
import { RecentActivityList } from '../components/RecentActivityList';
import { SubmissionBreakdownCard } from '../components/SubmissionBreakdownCard';
import {
  DASHBOARD_TABS,
  type DashboardTabKey,
  TabBar,
} from '../components/TabBar';
import { TopMaterialsCard } from '../components/TopMaterialsCard';
import { ValidityStatusBanner } from '../components/ValidityStatusBanner';
import { useVendorDashboard } from '../hooks/useDashboard';
import { THEME } from '../theme';

const ENTER_EASING = Easing.out(Easing.cubic);

function getSectionEnter(index: number) {
  return FadeInDown.duration(280)
    .delay(index * 40)
    .easing(ENTER_EASING);
}

function formatLoginTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function DashboardScreen() {
  const { user, refreshUser } = useSession();
  const logoutMutation = useLogoutMutation();
  const validity = getVendorValidityInfo(user);

  const [menuAnchor, setMenuAnchor] = useState<AnchorRect | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTabKey>('home');
  const [toast, setToast] = useState<ToastState | null>(null);
  const loginTimestamp = useMemo(() => formatLoginTimestamp(new Date()), []);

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
  } = useVendorDashboard('30d');

  const handleRefresh = async () => {
    await Promise.all([refreshMetrics(), refreshUser()]);
  };

  const showPendingActivationBlock = () => {
    setToast({
      message:
        'Your account is pending admin activation. Only the dashboard is accessible until activated.',
      type: 'warning',
    });
  };

  const handleTabSelect = (tab: DashboardTabKey) => {
    if (tab === 'more') {
      setMenuAnchor({ x: 320, y: 56, width: 36, height: 36 });
      return;
    }

    if (validity.isPendingActivation && tab !== 'home') {
      showPendingActivationBlock();
      return;
    }

    const tabConfig = DASHBOARD_TABS.find((item) => item.key === tab);
    if (!tabConfig?.href) {
      setToast({
        message: `${tabConfig?.label ?? 'This'} module is coming soon.`,
        type: 'info',
      });
      setActiveTab((prev) => prev);
      return;
    }

    if (tab !== 'home') {
      router.replace(tabConfig.href);
      return;
    }

    setActiveTab(tab);
  };

  if (isLoading && !data) {
    return (
      <AppScreen style={styles.screenBg}>
        <DashboardSkeleton />
      </AppScreen>
    );
  }

  if (isError && !data) {
    const apiErr = error as unknown as ApiError | undefined;
    return (
      <AppScreen style={styles.screenBg} contentStyle={styles.errorContainer}>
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

  const urgentItem = data.closing_soon[0];

  return (
    <AppScreen edges={['top', 'bottom']} style={styles.screenBg}>
      <AppToast toast={toast} onDismiss={() => setToast(null)} />

      <Navbar
        vendor={data.vendor_summary}
        unreadNotifications={data.metrics.notifications.unread_count}
        loginTimestamp={loginTimestamp}
        onPressNotifications={() =>
          setToast({
            message: `${data.metrics.notifications.unread_count} unread notification(s).`,
            type: 'info',
          })
        }
        onOpenAccountMenu={(anchor) => setMenuAnchor(anchor)}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshingMetrics}
            onRefresh={handleRefresh}
            tintColor={THEME.colors.primary}
            colors={[THEME.colors.primary]}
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

        {urgentItem ? (
          <Animated.View entering={getSectionEnter(1)}>
            <Banner
              item={urgentItem}
              extraCount={Math.max(0, data.closing_soon.length - 1)}
              onPressReview={(item) => {
                if (validity.isPendingActivation) {
                  showPendingActivationBlock();
                  return;
                }
                if (item.type === 'RFQ') {
                  handleTabSelect('rfqs');
                  return;
                }
                setToast({
                  message: `${item.type} module is coming soon (${item.ref_number}).`,
                  type: 'info',
                });
              }}
            />
          </Animated.View>
        ) : null}

        <Animated.View entering={getSectionEnter(2)}>
          <KpiOverviewGrid
            metrics={data.metrics}
            onPressOpenOpportunities={() => handleTabSelect('rfqs')}
          />
        </Animated.View>

        {charts ? (
          <Animated.View entering={getSectionEnter(3)}>
            <ActivityTrendChart
              charts={charts}
              range={range}
              isFetching={isChartsFetching}
              onChangeRange={changeRange}
            />
          </Animated.View>
        ) : null}

        {charts ? (
          <Animated.View entering={getSectionEnter(4)}>
            <SubmissionBreakdownCard charts={charts} range={range} />
          </Animated.View>
        ) : null}

        {charts ? (
          <Animated.View entering={getSectionEnter(5)}>
            <TopMaterialsCard topMaterials={charts.top_materials} />
          </Animated.View>
        ) : null}

        <Animated.View entering={getSectionEnter(6)}>
          <RecentActivityList
            items={data.recent_activity}
            onPressItem={(item) => {
              if (validity.isPendingActivation) {
                showPendingActivationBlock();
                return;
              }
              setToast({
                message: `${item.type} ${item.ref_number} (${item.status})`,
                type: 'info',
              });
            }}
            onPressViewAll={() => handleTabSelect('rfqs')}
          />
        </Animated.View>
      </ScrollView>

      <TabBar
        activeTab={activeTab}
        locked={validity.isPendingActivation}
        onSelectTab={handleTabSelect}
      />

      <AccountActionsModal
        visible={menuAnchor !== null}
        anchor={menuAnchor}
        vendor={data.vendor_summary}
        signingOut={logoutMutation.isPending}
        onClose={() => setMenuAnchor(null)}
        onOpenProfile={() => {
          if (validity.isPendingActivation) {
            showPendingActivationBlock();
            return;
          }
          router.push('/(app)/vendor-profile' as Href);
        }}
        onOpenResetSession={() => router.push('/(app)/reset-session' as Href)}
        onSignOut={() => logoutMutation.mutate()}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screenBg: {
    backgroundColor: THEME.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: THEME.padding.screen,
    gap: THEME.padding.md + 2,
    paddingBottom: THEME.padding.xl,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: THEME.padding.screen,
  },
  errorCard: {
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
    gap: THEME.padding.sm,
  },
  errorMsg: {
    marginBottom: THEME.padding.sm,
  },
  errorActions: {
    gap: THEME.padding.sm,
  },
});
