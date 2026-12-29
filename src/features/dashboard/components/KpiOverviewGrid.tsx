import React from 'react';
import { StyleSheet, View } from 'react-native';

import { THEME } from '../theme';
import type { DashboardMetrics } from '../types/dashboard.types';
import { MetricCard } from './MetricCard';

export interface KpiOverviewGridProps {
  metrics: DashboardMetrics;
  onPressOpenOpportunities?: () => void;
}

export function KpiOverviewGrid({
  metrics,
  onPressOpenOpportunities,
}: KpiOverviewGridProps) {
  const { opportunities, submissions, orders } = metrics;
  const totalRegretted =
    submissions.regretted_rfq + submissions.regretted_tender;
  const totalClosed = submissions.closed_rfq + submissions.closed_tender;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <MetricCard
          label="Open opportunities"
          value={opportunities.total_open}
          subtitle={`${opportunities.open_rfq} RFQs • ${opportunities.open_tender} Tenders`}
          size="large"
          onPress={onPressOpenOpportunities}
        />
        <MetricCard
          label="Purchase orders"
          value={orders.total_pos}
          subtitle={`${orders.pending_invoice_pos} pending • ${orders.uploaded_invoices} invoiced`}
          size="large"
        />
      </View>

      <View style={styles.row}>
        <MetricCard
          label="Applied"
          value={submissions.total_applied}
          subtitle={`${submissions.applied_rfq} RFQs • ${submissions.applied_tender} Tnd`}
          size="compact"
        />
        <MetricCard
          label="Regretted"
          value={totalRegretted}
          subtitle={`${submissions.regretted_rfq} RFQs`}
          size="compact"
        />
        <MetricCard
          label="Closed"
          value={totalClosed}
          subtitle={`${submissions.closed_rfq} RFQs • ${submissions.closed_tender} Tnd`}
          size="compact"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: THEME.padding.sm + 2,
  },
  row: {
    flexDirection: 'row',
    gap: THEME.padding.sm + 2,
  },
});
