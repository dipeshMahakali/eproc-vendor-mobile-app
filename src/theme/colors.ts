/**
 * Centralized color tokens for eProc Mobile (Sabar Dairy Vendor Portal).
 */
export const colors = {
  // Brand
  primary: '#9E1B24',
  primaryHover: '#7F151D',
  primaryLight: '#FDECEE',
  primaryForeground: '#FFFFFF',

  secondary: '#111827',
  secondaryLight: '#E5E7EB',
  secondaryForeground: '#FFFFFF',

  // Warm Portal Badge Accent
  accent: '#8A5A00',
  accentSurface: '#FDF6E9',
  accentBorder: '#F3E2C7',

  // Surfaces & Backgrounds
  background: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceSubtle: '#F3F4F6',

  // Text
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  textInverse: '#FFFFFF',

  // Borders & Dividers
  border: '#D1D5DB',
  borderSubtle: '#E5E7EB',
  borderFocus: '#9E1B24',

  // Status
  success: '#15803D',
  successLight: '#DCFCE7',
  warning: '#B45309',
  warningLight: '#FEF3C7',
  error: '#B91C1C',
  errorLight: '#FEE2E2',
  info: '#0369A1',
  infoLight: '#E0F2FE',

  // States & Overlays
  disabledBackground: '#E5E7EB',
  disabledText: '#9CA3AF',
  overlay: 'rgba(17, 24, 39, 0.35)',
} as const;

export type ColorToken = keyof typeof colors;
