import { Href, router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AppToast, type ToastState } from '@/components/feedback';
import { AppScreen } from '@/components/layout';
import { AppButton, AppCard, AppIcon, AppText } from '@/components/ui';
import { useLogoutMutation, useSession } from '@/features/auth/hooks/useAuth';
import type { VendorUser } from '@/features/auth/types/auth.types';
import { getVendorValidityInfo } from '@/features/auth/utils/gate';
import { AccountActionsModal } from '@/features/dashboard/components/AccountActionsModal';
import { type AnchorRect, Navbar } from '@/features/dashboard/components/Navbar';
import {
  DASHBOARD_TABS,
  type DashboardTabKey,
  TabBar,
} from '@/features/dashboard/components/TabBar';
import { useVendorDashboard } from '@/features/dashboard/hooks/useDashboard';
import { THEME } from '@/features/dashboard/theme';
import type { VendorSummary } from '@/features/dashboard/types/dashboard.types';
import type { ApiError } from '@/services/api/api.types';

import { RfqCard } from '../components/RfqCard';
import { RfqFilterTabs } from '../components/RfqFilterTabs';
import { RfqListSkeleton } from '../components/RfqListSkeleton';
import { RfqSortModal } from '../components/RfqSortModal';
import { useVendorRfqs } from '../hooks/useRfqs';
import type {
  RfqFilterTab,
  RfqItem,
  RfqSortBy,
  RfqSortDir,
} from '../types/rfq.types';

function formatLoginTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function buildFallbackVendorSummary(user: VendorUser | null): VendorSummary {
  const fullName = [user?.first_name, user?.last_name]
    .filter(Boolean)
    .join(' ')
    .trim();
  const details = user?.vendor_details ?? user?.vendorDetails;
  return {
    id: user?.id ?? 0,
    name: fullName || user?.username || 'Sabar Dairy Vendor',
    company_name: fullName || user?.username || 'SABAR DAIRY VENDOR',
    vendor_code: details?.vendor_code ?? null,
    email: user?.email ?? '',
    avatar_url: null,
    is_profile_updated: Boolean(
      details?.is_profile_update ?? user?.is_profile_update
    ),
    registration_status: {
      registration_date: null,
      expiry_date: null,
      days_until_expiry: null,
      is_expired: false,
      show_expiry_warning: false,
    },
  };
}

export function RfqListScreen() {
  const { user } = useSession();
  const logoutMutation = useLogoutMutation();
  const validity = getVendorValidityInfo(user);
  const { data: dashboardData } = useVendorDashboard('30d');

  const [menuAnchor, setMenuAnchor] = useState<AnchorRect | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const loginTimestamp = useMemo(() => formatLoginTimestamp(new Date()), []);

  const [activeFilter, setActiveFilter] = useState<RfqFilterTab>('allRfq');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<RfqSortBy>('id');
  const [sortDir, setSortDir] = useState<RfqSortDir>('desc');
  const [sortModalVisible, setSortModalVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    items,
    totalCount,
    isLoading,
    isRefetching,
    isFetchingNextPage,
    hasNextPage,
    isError,
    error,
    fetchNextPage,
    refetch,
  } = useVendorRfqs({
    filter: activeFilter,
    search: debouncedSearch,
    sortBy,
    sortDir,
    perPage: 5,
  });

  const vendorSummary = useMemo(
    () => dashboardData?.vendor_summary ?? buildFallbackVendorSummary(user),
    [dashboardData?.vendor_summary, user]
  );

  const unreadNotifications =
    dashboardData?.metrics.notifications.unread_count ?? 0;

  const isCustomSort = sortBy !== 'id' || sortDir !== 'desc';

  const handleTabSelect = (tab: DashboardTabKey) => {
    if (tab === 'more') {
      setMenuAnchor({ x: 320, y: 56, width: 36, height: 36 });
      return;
    }

    if (tab === 'rfqs') {
      return;
    }

    const tabConfig = DASHBOARD_TABS.find((item) => item.key === tab);
    if (!tabConfig?.href) {
      setToast({
        message: `${tabConfig?.label ?? 'This'} module is coming soon.`,
        type: 'info',
      });
      return;
    }

    router.replace(tabConfig.href);
  };

  const handleViewRfq = (item: RfqItem) => {
    router.push({
      pathname: '/(app)/rfq-detail' as Href,
      params: {
        rfqNumber: item.collective_rfq_number,
        mode: 'view',
      },
    } as never);
  };

  const handleApplyRfq = (item: RfqItem) => {
    router.push({
      pathname: '/(app)/rfq-detail' as Href,
      params: {
        rfqNumber: item.collective_rfq_number,
        mode: 'apply',
      },
    } as never);
  };

  const handleEditRfq = (item: RfqItem, _submissionId: number) => {
    router.push({
      pathname: '/(app)/rfq-detail' as Href,
      params: {
        rfqNumber: item.collective_rfq_number,
        mode: 'edit',
      },
    } as never);
  };

  const handleNegotiateRfq = (item: RfqItem, requisitionerId: number) => {
    setToast({
      message: `Opening negotiation (Req #${requisitionerId}) for RFQ #${item.collective_rfq_number}`,
      type: 'info',
    });
  };

  const handleEndReached = () => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  };

  const renderEmptyOrError = () => {
    if (isLoading) {
      return <RfqListSkeleton />;
    }

    if (isError) {
      const apiErr = error as unknown as ApiError | undefined;
      return (
        <View style={styles.stateContainer}>
          <AppCard style={styles.stateCard}>
            <AppText variant="h3" color="textPrimary">
              Unable to load RFQs
            </AppText>
            <AppText
              variant="body"
              color="textSecondary"
              style={styles.stateMessage}
            >
              {apiErr?.message || 'Check your connection and try again.'}
            </AppText>
            <AppButton title="Retry" onPress={() => void refetch()} />
          </AppCard>
        </View>
      );
    }

    const hasFilters = debouncedSearch.length > 0 || activeFilter !== 'allRfq';

    return (
      <View style={styles.stateContainer}>
        <AppCard style={styles.stateCard}>
          <AppIcon
            name="document-text-outline"
            size={36}
            rawColor={THEME.colors.textMuted}
          />
          <AppText style={styles.emptyTitle}>No RFQs found</AppText>
          <AppText style={styles.emptySubtitle}>
            {hasFilters
              ? 'Try adjusting your search or filter tab.'
              : 'There are no RFQs available at the moment.'}
          </AppText>
          {hasFilters ? (
            <AppButton
              title="Reset Filters"
              variant="outline"
              onPress={() => {
                setSearchInput('');
                setDebouncedSearch('');
                setActiveFilter('allRfq');
              }}
            />
          ) : null}
        </AppCard>
      </View>
    );
  };

  return (
    <AppScreen edges={['top', 'bottom']} style={styles.screenBg}>
      <AppToast toast={toast} onDismiss={() => setToast(null)} />

      <Navbar
        vendor={vendorSummary}
        unreadNotifications={unreadNotifications}
        loginTimestamp={loginTimestamp}
        onPressNotifications={() =>
          setToast({
            message: `${unreadNotifications} unread notification(s).`,
            type: 'info',
          })
        }
        onOpenAccountMenu={(anchor) => setMenuAnchor(anchor)}
      />

      {/* Body Header: Title + Total Count + Search & Sort Bar */}
      <View style={styles.bodyHeader}>
        <View style={styles.titleRow}>
          <AppText style={styles.pageTitle}>RFQ</AppText>
          <View style={styles.countPill}>
            <AppText style={styles.countText}>({totalCount})</AppText>
          </View>
        </View>

        <View style={styles.searchPill}>
          <AppIcon
            name="search-outline"
            size={17}
            rawColor={THEME.colors.textMuted}
          />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder="Search RFQ..."
            placeholderTextColor={THEME.colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />
          {searchInput.length > 0 ? (
            <Pressable
              onPress={() => {
                setSearchInput('');
                setDebouncedSearch('');
              }}
              hitSlop={6}
              accessibilityLabel="Clear search"
              accessibilityRole="button"
            >
              <AppIcon
                name="close-circle"
                size={17}
                rawColor={THEME.colors.textMuted}
              />
            </Pressable>
          ) : null}

          <Pressable
            onPress={() => setSortModalVisible(true)}
            hitSlop={6}
            style={styles.sortButton}
            accessibilityLabel="Sort RFQs"
            accessibilityRole="button"
          >
            <AppIcon
              name="options-outline"
              size={18}
              rawColor={
                isCustomSort ? THEME.colors.primary : THEME.colors.textDark
              }
            />
            {isCustomSort ? <View style={styles.sortDot} /> : null}
          </Pressable>
        </View>
      </View>

      {/* Unified Tab + List Sheet */}
      <View style={styles.sheetContainer}>
        <RfqFilterTabs
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />

        {/* RFQ List */}
        <FlatList
          data={isLoading ? [] : items}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <RfqCard
              item={item}
              onView={handleViewRfq}
              onApply={handleApplyRfq}
              onEdit={handleEditRfq}
              onNegotiate={handleNegotiateRfq}
            />
          )}
          contentContainerStyle={
            items.length === 0 ? styles.emptyListContent : styles.listContent
          }
          showsVerticalScrollIndicator={false}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.1}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isFetchingNextPage}
              onRefresh={() => void refetch()}
              tintColor={THEME.colors.primary}
              colors={[THEME.colors.primary]}
            />
          }
          ListEmptyComponent={renderEmptyOrError}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={THEME.colors.primary} />
                <AppText style={styles.footerLoaderText}>
                  Loading more RFQs...
                </AppText>
              </View>
            ) : undefined
          }
        />
      </View>

      <TabBar
        activeTab="rfqs"
        locked={validity.isPendingActivation}
        onSelectTab={handleTabSelect}
      />

      <RfqSortModal
        visible={sortModalVisible}
        sortBy={sortBy}
        sortDir={sortDir}
        onSelectSort={(nextBy, nextDir) => {
          setSortBy(nextBy);
          setSortDir(nextDir);
        }}
        onClose={() => setSortModalVisible(false)}
      />

      <AccountActionsModal
        visible={menuAnchor !== null}
        anchor={menuAnchor}
        vendor={vendorSummary}
        signingOut={logoutMutation.isPending}
        onClose={() => setMenuAnchor(null)}
        onOpenProfile={() => {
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
  bodyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: THEME.padding.screen,
    paddingTop: THEME.padding.md,
    paddingBottom: THEME.padding.md,
    backgroundColor: THEME.colors.background,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.textDark,
  },
  countPill: {
    backgroundColor: THEME.colors.subtleBackground,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: THEME.radius.sm,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  searchPill: {
    flex: 1,
    maxWidth: 224,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.cardBackground,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.radius.pill,
    paddingHorizontal: 12,
    height: 36,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: THEME.colors.textDark,
    paddingVertical: 0,
  },
  sortButton: {
    paddingLeft: 4,
    position: 'relative',
  },
  sortDot: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.colors.primary,
  },
  sheetContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  listContent: {
    paddingHorizontal: THEME.padding.screen,
    paddingTop: THEME.padding.xs,
    gap: 8,
    paddingBottom: THEME.padding.xl,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  stateContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: THEME.padding.screen,
  },
  stateCard: {
    alignItems: 'center',
    gap: THEME.padding.sm,
    paddingVertical: THEME.padding.xl,
  },
  stateMessage: {
    textAlign: 'center',
    marginBottom: THEME.padding.xs,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.textDark,
  },
  emptySubtitle: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    textAlign: 'center',
  },
  footerLoader: {
    paddingVertical: THEME.padding.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  footerLoaderText: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    fontWeight: '500',
  },
});
