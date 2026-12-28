import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import { colors, layout, radius, spacing } from '@/theme';

import { AppButton } from './AppButton';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function formatYmd(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function parseYmd(value?: string | null): { year: number; month: number; day: number } | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
  };
}

export interface AppDatePickerProps {
  label?: string;
  required?: boolean;
  placeholder?: string;
  value?: string | null;
  onChange: (ymd: string) => void;
  maxDate?: string; // YYYY-MM-DD
  minDate?: string; // YYYY-MM-DD
  error?: string;
  helperText?: string;
  disabled?: boolean;
  readOnly?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export function AppDatePicker({
  label,
  required = false,
  placeholder = 'YYYY-MM-DD',
  value,
  onChange,
  maxDate,
  minDate,
  error,
  helperText,
  disabled = false,
  readOnly = false,
  containerStyle,
}: AppDatePickerProps) {
  const today = useMemo(() => new Date(), []);
  const parsed = parseYmd(value);

  const [visible, setVisible] = useState(false);
  const [viewYear, setViewYear] = useState(parsed?.year ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? today.getMonth());

  const isLocked = disabled || readOnly;

  const openPicker = () => {
    if (isLocked) return;
    const p = parseYmd(value);
    setViewYear(p?.year ?? today.getFullYear());
    setViewMonth(p?.month ?? today.getMonth());
    setVisible(true);
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();

  const cells = useMemo(() => {
    const list: (number | null)[] = [];
    for (let i = 0; i < firstDayOffset; i += 1) {
      list.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      list.push(d);
    }
    while (list.length % 7 !== 0) {
      list.push(null);
    }
    return list;
  }, [firstDayOffset, daysInMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isDateDisabled = (ymd: string): boolean => {
    if (maxDate && ymd > maxDate) return true;
    if (minDate && ymd < minDate) return true;
    return false;
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <View style={styles.labelRow}>
          <AppText variant="caption" color="textSecondary" style={styles.labelText}>
            {label}
          </AppText>
          {required ? (
            <AppText variant="caption" color="error" style={styles.requiredMark}>
              *
            </AppText>
          ) : null}
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ?? placeholder}
        disabled={isLocked}
        onPress={openPicker}
        style={[
          styles.trigger,
          Boolean(error) && styles.triggerError,
          isLocked && styles.triggerDisabled,
        ]}
      >
        <AppText
          variant="body"
          color={value ? 'textPrimary' : 'textMuted'}
          style={styles.triggerText}
        >
          {value || placeholder}
        </AppText>
        <AppIcon
          name="calendar-outline"
          size={18}
          color={isLocked ? 'disabledText' : 'textMuted'}
        />
      </Pressable>

      {error ? (
        <AppText variant="caption" color="error" style={styles.feedbackText}>
          {error}
        </AppText>
      ) : helperText ? (
        <AppText variant="caption" color="textMuted" style={styles.feedbackText}>
          {helperText}
        </AppText>
      ) : null}

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => undefined}>
            <View style={styles.header}>
              <Pressable onPress={() => setViewYear((y) => y - 1)} hitSlop={8}>
                <AppIcon name="play-back-outline" size={16} color="textSecondary" />
              </Pressable>
              <Pressable onPress={goPrevMonth} hitSlop={8}>
                <AppIcon name="chevron-back" size={20} color="textPrimary" />
              </Pressable>
              <AppText variant="subtitle" color="textPrimary" style={styles.monthTitle}>
                {MONTH_NAMES[viewMonth]} {viewYear}
              </AppText>
              <Pressable onPress={goNextMonth} hitSlop={8}>
                <AppIcon name="chevron-forward" size={20} color="textPrimary" />
              </Pressable>
              <Pressable onPress={() => setViewYear((y) => y + 1)} hitSlop={8}>
                <AppIcon name="play-forward-outline" size={16} color="textSecondary" />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map((day) => (
                <View key={day} style={styles.weekCell}>
                  <AppText variant="caption" color="textMuted">
                    {day}
                  </AppText>
                </View>
              ))}
            </View>

            <View style={styles.grid}>
              {cells.map((day, idx) => {
                if (day === null) {
                  return <View key={`empty-${idx}`} style={styles.dayCell} />;
                }
                const ymd = formatYmd(viewYear, viewMonth, day);
                const disabledDay = isDateDisabled(ymd);
                const selectedDay = value === ymd;

                return (
                  <Pressable
                    key={ymd}
                    disabled={disabledDay}
                    onPress={() => {
                      onChange(ymd);
                      setVisible(false);
                    }}
                    style={[
                      styles.dayCell,
                      selectedDay && styles.dayCellSelected,
                      disabledDay && styles.dayCellDisabled,
                    ]}
                  >
                    <AppText
                      variant={selectedDay ? 'bodyMedium' : 'body'}
                      color={
                        selectedDay
                          ? 'textInverse'
                          : disabledDay
                            ? 'disabledText'
                            : 'textPrimary'
                      }
                    >
                      {day}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.footer}>
              <AppButton
                title="Cancel"
                variant="outline"
                fullWidth={false}
                onPress={() => setVisible(false)}
                style={styles.cancelBtn}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs + 2,
  },
  labelText: {
    fontWeight: '500',
  },
  requiredMark: {
    marginLeft: 2,
  },
  trigger: {
    height: layout.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  triggerError: {
    borderColor: colors.error,
  },
  triggerDisabled: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.borderSubtle,
  },
  triggerText: {
    flex: 1,
  },
  feedbackText: {
    marginTop: spacing.xs,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  monthTitle: {
    flex: 1,
    textAlign: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  weekCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  dayCellSelected: {
    backgroundColor: colors.primary,
  },
  dayCellDisabled: {
    opacity: 0.4,
  },
  footer: {
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cancelBtn: {
    height: layout.buttonHeightSm,
    paddingHorizontal: spacing.lg,
  },
});
