/**
 * Standardized spacing and sizing tokens.
 */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const layout = {
  screenPadding: spacing.lg,
  sectionGap: spacing.xl,
  fieldGap: spacing.md,
  inputHeight: 48,
  buttonHeight: 48,
  buttonHeightSm: 40,
} as const;

export type SpacingToken = keyof typeof spacing;
