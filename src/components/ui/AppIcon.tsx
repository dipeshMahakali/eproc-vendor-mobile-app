import { Ionicons } from '@expo/vector-icons';
import React, { ComponentProps } from 'react';
import { StyleProp, TextStyle } from 'react-native';

import { colors, ColorToken } from '@/theme';

export type AppIconName = ComponentProps<typeof Ionicons>['name'];

export interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: ColorToken;
  rawColor?: string;
  style?: StyleProp<TextStyle>;
}

export function AppIcon({
  name,
  size = 20,
  color = 'textSecondary',
  rawColor,
  style,
}: AppIconProps) {
  return (
    <Ionicons
      name={name}
      size={size}
      color={rawColor ?? colors[color]}
      style={style}
    />
  );
}
