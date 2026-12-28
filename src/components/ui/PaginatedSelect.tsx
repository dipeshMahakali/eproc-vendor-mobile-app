import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import type { SelectOption } from './AppSelect';

export interface PaginatedSelectProps {
  label?: string;
  required?: boolean;
  placeholder?: string;
  value?: string | null;
  selectedLabel?: string | null;
  options: SelectOption[];
  onChange: (option: SelectOption) => void;
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
  isFetchingMore: boolean;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  readOnly?: boolean;
  searchPlaceholder?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function PaginatedSelect({
  label,
  required = false,
  placeholder = 'Select an option',
  value,
  selectedLabel,
  options,
  onChange,
  searchQuery,
  onSearchChange,
  onLoadMore,
  hasMore,
  isLoading,
  isFetchingMore,
  error,
  helperText,
  disabled = false,
  readOnly = false,
  searchPlaceholder = 'Search...',
  containerStyle,
}: PaginatedSelectProps) {
  const [visible, setVisible] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== searchQuery) {
        onSearchChange(localSearch);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, searchQuery, onSearchChange]);

  const isLocked = disabled || readOnly;
  const matchedOption = options.find((opt) => String(opt.value) === String(value ?? ''));
  const displayLabel = matchedOption?.label ?? (value ? selectedLabel : null);

  const handleOpen = () => {
    if (isLocked) return;
    setLocalSearch('');
    onSearchChange('');
    setVisible(true);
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
          color={displayLabel ? 'textPrimary' : 'textMuted'}
          numberOfLines={1}
          style={styles.triggerText}
        >
          {displayLabel || placeholder}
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

            <View style={styles.searchBox}>
              <AppIcon name="search" size={18} color="textMuted" />
              <TextInput
                value={localSearch}
                onChangeText={setLocalSearch}
                placeholder={searchPlaceholder}
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
                autoCorrect={false}
              />
            </View>

            {isLoading && options.length === 0 ? (
              <View style={styles.loaderBox}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : (
              <FlatList
                data={options}
                keyExtractor={(item) => item.value}
                keyboardShouldPersistTaps="handled"
                style={styles.list}
                onEndReached={() => {
                  if (hasMore && !isFetchingMore) {
                    onLoadMore();
                  }
                }}
                onEndReachedThreshold={0.4}
                ListEmptyComponent={
                  <View style={styles.emptyBox}>
                    <AppText variant="body" color="textMuted">
                      No results found
                    </AppText>
                  </View>
                }
                ListFooterComponent={
                  isFetchingMore ? (
                    <View style={styles.footerLoader}>
                      <ActivityIndicator size="small" color={colors.primary} />
                    </View>
                  ) : undefined
                }
                renderItem={({ item }) => {
                  const isSelected = String(item.value) === String(value ?? '');
                  return (
                    <Pressable
                      onPress={() => {
                        onChange(item);
                        setVisible(false);
                      }}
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
            )}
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
  loaderBox: {
    padding: spacing.xxl,
    alignItems: 'center',
  },
  footerLoader: {
    paddingVertical: spacing.md,
    alignItems: 'center',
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
