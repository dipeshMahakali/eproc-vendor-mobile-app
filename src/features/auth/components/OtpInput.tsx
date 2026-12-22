import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  TextInput,
  TextInputKeyPressEvent,
  View,
} from 'react-native';

import { AppText } from '@/components/ui';
import { colors, fontSizes, radius, spacing } from '@/theme';

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: string;
  disabled?: boolean;
  autoFocusTrigger?: boolean;
}

export function OtpInput({
  value,
  onChange,
  length = 6,
  error,
  disabled = false,
  autoFocusTrigger = false,
}: OtpInputProps) {
  const inputRefs = useRef<(React.ComponentRef<typeof TextInput> | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const digits = Array.from({ length }, (_, idx) => value[idx] ?? '');

  useEffect(() => {
    if (autoFocusTrigger && !disabled) {
      const timer = setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 320);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [autoFocusTrigger, disabled]);

  useEffect(() => {
    if (!error) {
      return;
    }
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: -8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  }, [error, shakeAnim]);

  const handleDigitChange = (index: number, rawText: string) => {
    const cleaned = rawText.replace(/\D/g, '');

    // Support pasting a full or partial multi-digit code
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, length);
      onChange(pasted);
      const nextIndex = Math.min(pasted.length, length - 1);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = cleaned;
    const nextValue = nextDigits.join('').slice(0, length);
    onChange(nextValue);

    if (cleaned && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    index: number,
    event: TextInputKeyPressEvent
  ) => {
    if (event.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      const nextDigits = [...digits];
      nextDigits[index - 1] = '';
      onChange(nextDigits.join(''));
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.wrapper}>
      <Animated.View
        style={[
          styles.boxesRow,
          { transform: [{ translateX: shakeAnim }] },
        ]}
      >
        {digits.map((digit, index) => {
          const isFocused = focusedIndex === index;

          return (
            <TextInput
              key={index}
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              value={digit}
              onChangeText={(text) => handleDigitChange(index, text)}
              onKeyPress={(e) => handleKeyPress(index, e)}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(null)}
              editable={!disabled}
              keyboardType="number-pad"
              inputMode="numeric"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              maxLength={index === 0 ? length : 1}
              selectTextOnFocus
              accessibilityLabel={`Digit ${index + 1} of ${length}`}
              style={[
                styles.digitBox,
                isFocused && styles.digitBoxActive,
                Boolean(error) && styles.digitBoxError,
                disabled && styles.digitBoxDisabled,
              ]}
            />
          );
        })}
      </Animated.View>

      {error ? (
        <AppText variant="caption" color="error" align="center" style={styles.errorText}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  boxesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  digitBox: {
    flex: 1,
    maxWidth: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    textAlign: 'center',
    fontSize: fontSizes.xl,
    fontWeight: '600',
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  digitBoxActive: {
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
  digitBoxError: {
    borderColor: colors.error,
  },
  digitBoxDisabled: {
    backgroundColor: colors.surfaceSubtle,
    color: colors.disabledText,
  },
  errorText: {
    marginTop: spacing.sm,
  },
});
