import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleProp,
  StyleSheet,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';

import { colors, layout, radius, spacing } from '@/theme';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

export interface SelectOption {
  label: string;
  value: string;
}

export interface AppSelectProps {
  label?: string;
  required?: boolean;
  placeholder?: string;
  value?: string | null;
  options: SelectOption[];
  onChange: (value: string) => void;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  readOnly?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function AppSelect({
  label,
  required = false,
  placeholder = 'Select an option',
  value,
  options,
  onChange,
  error,
  helperText,
  disabled = false,
  readOnly = false,
  searchable = false,
  searchPlaceholder = 'Search...',
  containerStyle,
}: AppSelectProps) {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');

  const isLocked = disabled || readOnly;
  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.value) === String(value ?? '')),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(trimmed));
  }, [options, query]);

  const handleOpen = () => {
    if (isLocked) return;
    setQuery('');
    setVisible(true);
  };

  const handleSelect = (optValue: string) => {
    onChange(optValue);
    setVisible(false);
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
        onPress={handleOpen}
        style={[
          styles.trigger,
          Boolean(error) && styles.triggerError,
          isLocked && styles.triggerDisabled,
        ]}
      >
        <AppText
          variant="body"
          color={selectedOption ? 'textPrimary' : 'textMuted'}
          numberOfLines={1}
          style={styles.triggerText}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </AppText>
        <AppIcon
          name="chevron-down"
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
            <View style={styles.sheetHeader}>
              <AppText variant="subtitle" color="textPrimary">
                {label || 'Select'}
              </AppText>
              <Pressable onPress={() => setVisible(false)} hitSlop={8}>
                <AppIcon name="close" size={22} color="textSecondary" />
              </Pressable>
            </View>

            {searchable ? (
              <View style={styles.searchBox}>
                <AppIcon name="search" size={18} color="textMuted" />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={searchPlaceholder}
                  placeholderTextColor={colors.textMuted}
                  style={styles.searchInput}
                  autoCorrect={false}
                />
              </View>
            ) : null}

            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => item.value}
              keyboardShouldPersistTaps="handled"
              style={styles.list}
              ListEmptyComponent={
                <View style={styles.emptyBox}>
                  <AppText variant="body" color="textMuted">
                    No options found
                  </AppText>
                </View>
              }
              renderItem={({ item }) => {
                const isSelected = String(item.value) === String(value ?? '');
                return (
                  <Pressable
                    onPress={() => handleSelect(item.value)}
                    style={[
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                    ]}
                  >
                    <AppText
                      variant={isSelected ? 'bodyMedium' : 'body'}
                      color={isSelected ? 'primary' : 'textPrimary'}
                      style={styles.optionText}
                    >
                      {item.label}
                    </AppText>
                    {isSelected ? (
                      <AppIcon name="checkmark" size={18} color="primary" />
                    ) : null}
                  </Pressable>
                );
              }}
            />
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
    maxHeight: '75%',
    overflow: 'hidden',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.md,
    paddingHorizontal: spacing.md,
    height: 42,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
  },
  list: {
    maxHeight: 340,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  optionRowSelected: {
    backgroundColor: colors.primaryLight,
  },
  optionText: {
    flex: 1,
  },
  emptyBox: {
    padding: spacing.xl,
    alignItems: 'center',
  },
});
