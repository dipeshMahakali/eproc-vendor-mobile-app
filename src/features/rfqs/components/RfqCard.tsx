import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { THEME } from '@/features/dashboard/theme';

import type { RfqItem } from '../types/rfq.types';
import {
  getDeadlineCountdown,
  getStatusBadgeTheme,
} from '../utils/rfq-format';

export interface RfqCardProps {
  item: RfqItem;
  onView: (item: RfqItem) => void;
  onApply: (item: RfqItem) => void;
  onEdit: (item: RfqItem, submissionId: number) => void;
  onNegotiate: (item: RfqItem, requisitionerId: number) => void;
}

export function RfqCard({
  item,
  onView,
  onApply,
  onEdit,
  onNegotiate,
}: RfqCardProps) {
  const statusTheme = getStatusBadgeTheme(item.status.code);
  const countdown = getDeadlineCountdown(
    item.quotation_deadline,
    item.late_entry_deadline
  );

  const hasAnyAction =
    item.actions.can_view ||
    item.actions.can_apply ||
    (item.actions.can_edit && item.actions.submission_id !== null) ||
    (item.actions.can_negotiate && item.actions.nego_requisitioner_id !== null);

  return (
    <View style={styles.card}>
      {/* Top Row: RFQ Number + Type | Status Badge */}
      <View style={styles.topRow}>
        <View style={styles.identifierGroup}>
          <View style={styles.rfqNumberPill}>
            <AppText style={styles.rfqNumberText}>
              {item.collective_rfq_number}
            </AppText>
          </View>
          {item.rfq_type ? (
            <AppText style={styles.rfqTypeText} numberOfLines={1}>
              •  {item.rfq_type}
            </AppText>
          ) : null}
        </View>

        <View style={styles.statusColumn}>
          <View style={[styles.statusBadge, { backgroundColor: statusTheme.bg }]}>
            <AppText style={[styles.statusText, { color: statusTheme.text }]}>
              {item.status.label}
            </AppText>
          </View>
          {item.status.sub_label ? (
            <AppText style={styles.statusSubLabel}>
              {item.status.sub_label}
            </AppText>
          ) : null}
        </View>
      </View>

      {/* Title */}
      <AppText style={styles.title} numberOfLines={2}>
        {item.rfq_title || '-'}
      </AppText>

      {/* Dates, Nego/Expired badges & Countdown */}
      <View style={styles.metaRow}>
        <View style={styles.dateColumn}>
          <AppText style={styles.dateText}>
            {item.rfq_date ?? '-'}
            {item.quotation_deadline ? (
              <AppText
                style={[
                  styles.dateText,
                  item.quotation_deadline.is_expired && styles.expiredDateText,
                ]}
              >
                {`  •  Due: ${item.quotation_deadline.formatted}`}
              </AppText>
            ) : null}
          </AppText>

          {/* Nego Deadline & Expired Badges */}
          {item.quotation_deadline?.is_nego_deadline ||
          item.quotation_deadline?.is_expired ? (
            <View style={styles.inlineBadges}>
              {item.quotation_deadline.is_nego_deadline ? (
                <View style={styles.negoBadge}>
                  <AppText style={styles.negoBadgeText}>Nego Deadline</AppText>
                </View>
              ) : null}
              {item.quotation_deadline.is_expired ? (
                <View style={styles.expiredBadge}>
                  <AppText style={styles.expiredBadgeText}>
                    Deadline Passed
                  </AppText>
                </View>
              ) : null}
            </View>
          ) : null}

          {/* Late Entry Deadline */}
          {item.late_entry_deadline ? (
            <View style={styles.lateEntryRow}>
              <AppText
                style={[
                  styles.lateEntryText,
                  item.late_entry_deadline.is_expired && styles.expiredDateText,
                ]}
              >
                Late Entry Due: {item.late_entry_deadline.formatted}
                {item.late_entry_deadline.added_by
                  ? ` (${item.late_entry_deadline.added_by})`
                  : ''}
              </AppText>
            </View>
          ) : null}
        </View>

        {countdown && !countdown.isExpired ? (
          <View style={styles.countdownPill}>
            <AppText style={styles.countdownText}>{countdown.label}</AppText>
          </View>
        ) : null}
      </View>

      {/* Action Buttons Row */}
      {hasAnyAction ? (
        <View style={styles.actionsRow}>
          {item.actions.can_view ? (
            <Pressable
              onPress={() => onView(item)}
              style={({ pressed }) => [
                styles.actionBtn,
                styles.viewBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`View RFQ ${item.collective_rfq_number}`}
            >
              <AppIcon
                name="open-outline"
                size={15}
                rawColor={THEME.colors.textDark}
              />
              <AppText style={styles.viewBtnText}>View</AppText>
            </Pressable>
          ) : null}

          {item.actions.can_apply ? (
            <Pressable
              onPress={() => onApply(item)}
              style={({ pressed }) => [
                styles.actionBtn,
                styles.applyBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Apply to RFQ ${item.collective_rfq_number}`}
            >
              <AppIcon
                name="paper-plane-outline"
                size={14}
                rawColor={THEME.colors.textInverse}
              />
              <AppText style={styles.primaryBtnText}>Apply</AppText>
            </Pressable>
          ) : null}

          {item.actions.can_edit && item.actions.submission_id !== null ? (
            <Pressable
              onPress={() => onEdit(item, item.actions.submission_id!)}
              style={({ pressed }) => [
                styles.actionBtn,
                styles.editBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Edit submission for RFQ ${item.collective_rfq_number}`}
            >
              <AppIcon
                name="create-outline"
                size={15}
                rawColor={THEME.colors.textInverse}
              />
              <AppText style={styles.primaryBtnText}>Edit</AppText>
            </Pressable>
          ) : null}

          {item.actions.can_negotiate &&
          item.actions.nego_requisitioner_id !== null ? (
            <Pressable
              onPress={() =>
                onNegotiate(item, item.actions.nego_requisitioner_id!)
              }
              style={({ pressed }) => [
                styles.actionBtn,
                styles.negotiateBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Negotiate RFQ ${item.collective_rfq_number}`}
            >
              <AppIcon
                name="chatbubbles-outline"
                size={15}
                rawColor={THEME.colors.textInverse}
              />
              <AppText style={styles.primaryBtnText}>Negotiate</AppText>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.cardBackground,
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    padding: 14,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  identifierGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
    gap: 6,
  },
  rfqNumberPill: {
    backgroundColor: THEME.colors.subtleBackground,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: THEME.radius.pill,
  },
  rfqNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.textDark,
  },
  rfqTypeText: {
    fontSize: 12,
    fontWeight: '500',
    color: THEME.colors.textMuted,
    flexShrink: 1,
  },
  statusColumn: {
    alignItems: 'flex-end',
    gap: 3,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: THEME.radius.pill,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusSubLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: THEME.colors.textMuted,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
    color: THEME.colors.textDark,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  dateColumn: {
    flex: 1,
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: THEME.colors.textSecondary,
    lineHeight: 17,
  },
  expiredDateText: {
    color: THEME.colors.error,
    fontWeight: '600',
  },
  inlineBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  negoBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: THEME.radius.sm,
  },
  negoBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: THEME.colors.secondary,
  },
  expiredBadge: {
    backgroundColor: THEME.colors.errorBg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: THEME.radius.sm,
  },
  expiredBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: THEME.colors.error,
  },
  lateEntryRow: {
    marginTop: 1,
  },
  lateEntryText: {
    fontSize: 11.5,
    color: THEME.colors.warning,
    fontWeight: '600',
  },
  countdownPill: {
    backgroundColor: THEME.colors.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: THEME.radius.pill,
    alignSelf: 'flex-start',
  },
  countdownText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.success,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: THEME.radius.md,
  },
  viewBtn: {
    backgroundColor: THEME.colors.cardBackground,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  viewBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.textDark,
  },
  applyBtn: {
    backgroundColor: THEME.colors.primary,
  },
  editBtn: {
    backgroundColor: THEME.colors.secondary,
  },
  negotiateBtn: {
    backgroundColor: THEME.colors.warning,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.textInverse,
  },
  pressed: {
    opacity: 0.78,
  },
});
