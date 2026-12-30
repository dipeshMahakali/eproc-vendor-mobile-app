import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppButton, AppIcon, AppText } from '@/components/ui';
import { THEME } from '@/features/dashboard/theme';

import type { RfqSortBy, RfqSortDir } from '../types/rfq.types';
import { RFQ_SORT_OPTIONS } from '../utils/rfq-format';

export interface RfqSortModalProps {
  visible: boolean;
  sortBy: RfqSortBy;
  sortDir: RfqSortDir;
  onSelectSort: (sortBy: RfqSortBy, sortDir: RfqSortDir) => void;
  onClose: () => void;
}

export function RfqSortModal({
  visible,
  sortBy,
  sortDir,
  onSelectSort,
  onClose,
}: RfqSortModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <View style={styles.header}>
            <AppText style={styles.title}>Sort RFQs</AppText>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityLabel="Close sort options"
              accessibilityRole="button"
            >
              <AppIcon
                name="close"
                size={20}
                rawColor={THEME.colors.textSecondary}
              />
            </Pressable>
          </View>

          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Sort Field</AppText>
            {RFQ_SORT_OPTIONS.map((opt) => {
              const selected = opt.key === sortBy;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => onSelectSort(opt.key, sortDir)}
                  style={[styles.optionRow, selected && styles.optionRowActive]}
                >
                  <AppText
                    style={[
                      styles.optionText,
                      selected && styles.optionTextActive,
                    ]}
                  >
                    {opt.label}
                  </AppText>
                  {selected ? (
                    <AppIcon
                      name="checkmark-circle"
                      size={18}
                      rawColor={THEME.colors.primary}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Direction</AppText>
            <View style={styles.dirRow}>
              <Pressable
                onPress={() => onSelectSort(sortBy, 'desc')}
                style={[
                  styles.dirChip,
                  sortDir === 'desc' && styles.dirChipActive,
                ]}
              >
                <AppIcon
                  name="arrow-down"
                  size={15}
                  rawColor={
                    sortDir === 'desc'
                      ? THEME.colors.primary
                      : THEME.colors.textSecondary
                  }
                />
                <AppText
                  style={[
                    styles.dirText,
                    sortDir === 'desc' && styles.dirTextActive,
                  ]}
                >
                  Descending
                </AppText>
              </Pressable>

              <Pressable
                onPress={() => onSelectSort(sortBy, 'asc')}
                style={[
                  styles.dirChip,
                  sortDir === 'asc' && styles.dirChipActive,
                ]}
              >
                <AppIcon
                  name="arrow-up"
                  size={15}
                  rawColor={
                    sortDir === 'asc'
                      ? THEME.colors.primary
                      : THEME.colors.textSecondary
                  }
                />
                <AppText
                  style={[
                    styles.dirText,
                    sortDir === 'asc' && styles.dirTextActive,
                  ]}
                >
                  Ascending
                </AppText>
              </Pressable>
            </View>
          </View>

          <View style={styles.footer}>
            <AppButton
              title="Reset"
              variant="outline"
              onPress={() => {
                onSelectSort('id', 'desc');
                onClose();
              }}
              style={styles.footerBtn}
            />
            <AppButton
              title="Done"
              onPress={onClose}
              style={styles.footerBtn}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: THEME.colors.cardBackground,
    borderTopLeftRadius: THEME.radius.card,
    borderTopRightRadius: THEME.radius.card,
    padding: THEME.padding.lg,
    gap: THEME.padding.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.textDark,
  },
  section: {
    gap: THEME.padding.sm,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  optionRowActive: {
    borderColor: THEME.colors.primaryBorder,
    backgroundColor: THEME.colors.primaryLight,
  },
  optionText: {
    fontSize: 14,
    color: THEME.colors.textDark,
    fontWeight: '500',
  },
  optionTextActive: {
    color: THEME.colors.primary,
    fontWeight: '700',
  },
  dirRow: {
    flexDirection: 'row',
    gap: THEME.padding.sm,
  },
  dirChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    backgroundColor: THEME.colors.cardBackground,
  },
  dirChipActive: {
    borderColor: THEME.colors.primaryBorder,
    backgroundColor: THEME.colors.primaryLight,
  },
  dirText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.textSecondary,
  },
  dirTextActive: {
    color: THEME.colors.primary,
  },
  footer: {
    flexDirection: 'row',
    gap: THEME.padding.sm,
    marginTop: THEME.padding.xs,
  },
  footerBtn: {
    flex: 1,
  },
});
