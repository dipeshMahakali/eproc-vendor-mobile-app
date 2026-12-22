export { colors } from './colors';
export type { ColorToken } from './colors';
export { radius } from './radius';
export type { RadiusToken } from './radius';
export { layout, spacing } from './spacing';
export type { SpacingToken } from './spacing';
export { fontFamilies, fontSizes, fontWeights, lineHeights, typography } from './typography';
export type { TypographyVariant } from './typography';

import { colors } from './colors';
import { radius } from './radius';
import { layout, spacing } from './spacing';
import { typography } from './typography';

export const theme = {
  colors,
  spacing,
  layout,
  radius,
  typography,
} as const;

export type Theme = typeof theme;
