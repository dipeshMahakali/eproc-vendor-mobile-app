import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { THEME } from '@/features/dashboard/theme';
import { useLiveTimeLeft } from '@/utils/helpers';

import type { RfqItem } from '../types/rfq.types';
import {
  formatShortDate,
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

const RfqCardCountdown = React.memo(function RfqCardCountdown({
  quotationDate,
  lateEntryDate,
}: {
  quotationDate: string | null | undefined;
  lateEntryDate: string | null | undefined;
}) {
  const liveLeft = useLiveTimeLeft([quotationDate, lateEntryDate], {
    granularity: 'minute',
  });

  if (!liveLeft || liveLeft.isExpired) return null;

  return (
    <View
      style={[
        styles.countdownPill,
        liveLeft.isUrgent && styles.countdownPillUrgent,
      ]}
    >
      <AppText
        style={[
          styles.countdownText,
          liveLeft.isUrgent && styles.countdownTextUrgent,
        ]}
      >
        {liveLeft.text}
      </AppText>
    </View>
  );
});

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

  const leftAccentColor =
    item.status.code === 'live' && countdown?.isUrgent
      ? THEME.colors.warning
      : statusTheme.accent;

  const hasAnyAction =
    item.actions.can_view ||
    item.actions.can_apply ||
    (item.actions.can_edit && item.actions.submission_id !== null) ||
    (item.actions.can_negotiate && item.actions.nego_requisitioner_id !== null);

  return (
    <View style={[styles.card, { borderLeftColor: leftAccentColor }]}>
      {/* Row 1: RFQ Number + Type | Status Badge */}
      <View style={styles.topRow}>
        <View style={styles.identifierGroup}>
          <View style={styles.rfqNumberPill}>
            <AppText style={styles.rfqNumberText}>
              {item.collective_rfq_number}
            </AppText>
          </View>
          {item.rfq_type ? (
            <AppText style={styles.rfqTypeText} numberOfLines={1}>
              • {item.rfq_type}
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

      {/* Row 2: Title */}
      <AppText style={styles.title} numberOfLines={2}>
        {item.rfq_title || '-'}
      </AppText>

      {/* Row 3: Compact Dates + Countdown */}
      <View style={styles.metaRow}>
        <View style={styles.dateColumn}>
          <AppText style={styles.dateText} numberOfLines={1}>
            {formatShortDate(item.rfq_date)}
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

          {item.late_entry_deadline ? (
            <AppText
              style={[
                styles.lateEntryText,
                item.late_entry_deadline.is_expired && styles.expiredDateText,
              ]}
              numberOfLines={1}
            >
              Late Entry: {item.late_entry_deadline.formatted}
              {item.late_entry_deadline.added_by
                ? ` (${item.late_entry_deadline.added_by})`
                : ''}
            </AppText>
          ) : null}
        </View>

        <RfqCardCountdown
          quotationDate={item.quotation_deadline?.date}
          lateEntryDate={item.late_entry_deadline?.date}
        />
      </View>

      {/* Row 4: Action Buttons */}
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
                size={14}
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
                size={13}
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
                size={14}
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
                size={14}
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
    borderLeftWidth: 3,
    padding: 12,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  identifierGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  rfqNumberPill: {
    backgroundColor: THEME.colors.subtleBackground,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: THEME.radius.sm,
  },
  rfqNumberText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: THEME.colors.textDark,
    fontVariant: ['tabular-nums'],
  },
  rfqTypeText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: THEME.colors.textMuted,
    flexShrink: 1,
  },
  statusColumn: {
    alignItems: 'flex-end',
    gap: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: THEME.radius.sm,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusSubLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: THEME.colors.textMuted,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    color: THEME.colors.textDark,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dateColumn: {
    flex: 1,
    gap: 3,
  },
  dateText: {
    fontSize: 11.5,
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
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
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: THEME.radius.xs,
  },
  negoBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: THEME.colors.secondary,
  },
  expiredBadge: {
    backgroundColor: THEME.colors.errorBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: THEME.radius.xs,
  },
  expiredBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: THEME.colors.error,
  },
  lateEntryText: {
    fontSize: 11,
    color: THEME.colors.warning,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  countdownPill: {
    backgroundColor: THEME.colors.successBg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: THEME.radius.sm,
  },
  countdownPillUrgent: {
    backgroundColor: THEME.colors.warningBg,
  },
  countdownText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: THEME.colors.success,
    fontVariant: ['tabular-nums'],
  },
  countdownTextUrgent: {
    color: '#B45309',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: THEME.radius.sm,
  },
  viewBtn: {
    backgroundColor: THEME.colors.cardBackground,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  viewBtnText: {
    fontSize: 12.5,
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
    fontSize: 12.5,
    fontWeight: '600',
    color: THEME.colors.textInverse,
  },
  pressed: {
    opacity: 0.78,
  },
});
