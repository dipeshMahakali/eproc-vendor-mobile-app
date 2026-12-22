import React, { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppIcon, AppInput, AppInputProps } from '@/components/ui';

export type PasswordInputProps = Omit<
  AppInputProps,
  'secureTextEntry' | 'rightIcon' | 'leftIcon'
>;

export function PasswordInput(props: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <AppInput
      secureTextEntry={!isVisible}
      autoCapitalize="none"
      autoCorrect={false}
      textContentType="password"
      autoComplete="password"
      leftIcon={
        <AppIcon name="lock-closed-outline" size={18} color="textMuted" />
      }
      rightIcon={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isVisible ? 'Hide password' : 'Show password'}
          onPress={() => setIsVisible((prev) => !prev)}
          style={styles.toggleButton}
        >
          <AppIcon
            name={isVisible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color="textMuted"
          />
        </Pressable>
      }
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  toggleButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
