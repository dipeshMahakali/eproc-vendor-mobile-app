import * as DocumentPicker from 'expo-document-picker';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png'];

export interface PickedFile {
  uri: string;
  name: string;
  mimeType: string;
  size?: number;
  file?: File;
}

export interface AppFilePickerProps {
  label?: string;
  required?: boolean;
  value?: PickedFile | null;
  existingUrl?: string | null;
  onChange: (file: PickedFile | null) => void;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  readOnly?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

function formatBytes(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function inferMimeType(name: string, fallback?: string): string {
  if (fallback) return fallback;
  const ext = name.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'png') return 'image/png';
  return 'image/jpeg';
}

export function AppFilePicker({
  label,
  required = false,
  value,
  existingUrl,
  onChange,
  error,
  helperText = 'PDF, JPG, or PNG (max 5MB)',
  disabled = false,
  readOnly = false,
  containerStyle,
}: AppFilePickerProps) {
  const [localError, setLocalError] = useState<string | undefined>(undefined);
  const isLocked = disabled || readOnly;
  const displayError = error || localError;

  const handlePick = async () => {
    if (isLocked) return;
    setLocalError(undefined);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/jpeg', 'image/png'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];
      const ext = asset.name.split('.').pop()?.toLowerCase() ?? '';
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        setLocalError('Only PDF, JPG, or PNG files are allowed.');
        return;
      }

      if (asset.size && asset.size > MAX_FILE_SIZE_BYTES) {
        setLocalError('File size must be 5MB or less.');
        return;
      }

      onChange({
        uri: asset.uri,
        name: asset.name,
        mimeType: inferMimeType(asset.name, asset.mimeType),
        size: asset.size,
        file: asset.file,
      });
    } catch {
      setLocalError('Unable to select file. Please try again.');
    }
  };

  const handleOpenExisting = async () => {
    if (!existingUrl) return;
    try {
      await WebBrowser.openBrowserAsync(existingUrl);
    } catch {
      await Linking.openURL(existingUrl);
    }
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

      {existingUrl ? (
        <Pressable onPress={handleOpenExisting} style={styles.existingBanner}>
          <AppIcon name="document-text-outline" size={16} color="info" />
          <AppText variant="caption" color="info" style={styles.existingText}>
            View Current Document
          </AppText>
          <AppIcon name="open-outline" size={14} color="info" />
        </Pressable>
      ) : null}

      {value ? (
        <View style={[styles.selectedCard, Boolean(displayError) && styles.errorBorder]}>
          <View style={styles.fileInfo}>
            <AppIcon name="attach-outline" size={18} color="primary" />
            <View style={styles.fileMeta}>
              <AppText variant="body" color="textPrimary" numberOfLines={1}>
                {value.name}
              </AppText>
              {value.size ? (
                <AppText variant="caption" color="textMuted">
                  {formatBytes(value.size)}
                </AppText>
              ) : null}
            </View>
          </View>
          {!isLocked ? (
            <Pressable
              onPress={() => {
                setLocalError(undefined);
                onChange(null);
              }}
              hitSlop={8}
            >
              <AppIcon name="close-circle" size={20} color="textMuted" />
            </Pressable>
          ) : null}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label ? `Upload ${label}` : 'Upload document'}
          disabled={isLocked}
          onPress={handlePick}
          style={[
            styles.dropzone,
            Boolean(displayError) && styles.errorBorder,
            isLocked && styles.dropzoneDisabled,
          ]}
        >
          <AppIcon
            name="cloud-upload-outline"
            size={20}
            color={isLocked ? 'disabledText' : 'primary'}
          />
          <AppText
            variant="label"
            color={isLocked ? 'disabledText' : 'primary'}
          >
            {existingUrl ? 'Replace Document (Optional)' : 'Choose File'}
          </AppText>
        </Pressable>
      )}

      {displayError ? (
        <AppText variant="caption" color="error" style={styles.feedbackText}>
          {displayError}
        </AppText>
      ) : helperText ? (
        <AppText variant="caption" color="textMuted" style={styles.feedbackText}>
          {helperText}
        </AppText>
      ) : null}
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
  existingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.infoLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    marginBottom: spacing.xs,
    alignSelf: 'flex-start',
  },
  existingText: {
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  dropzone: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dropzoneDisabled: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.borderSubtle,
  },
  selectedCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  fileInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  fileMeta: {
    flex: 1,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  feedbackText: {
    marginTop: spacing.xs,
  },
});
