/**
 * Centralized theme configuration for the Sabar Dairy Vendor Dashboard.
 * Updating values here propagates across all dashboard components.
 */
export const THEME = {
  colors: {
    primary: '#8B1E28',
    primaryLight: '#FFF1F2',
    primaryBadgeBg: '#FFE4E6',
    primaryBorder: '#FECDD3',
    secondary: '#1E3A8A',
    success: '#166534',
    successBg: '#DCFCE7',
    warning: '#D97706',
    warningBg: '#FEF3C7',
    error: '#B91C1C',
    errorBg: '#FEE2E2',
    background: '#F8FAFC',
    cardBackground: '#FFFFFF',
    subtleBackground: '#F1F5F9',
    textDark: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    textInverse: '#FFFFFF',
    border: '#E2E8F0',
    track: '#F1F5F9',
    activeDot: '#16A34A',
  },
  padding: {
    xs: 4,
    sm: 8,
    md: 12,
    card: 16,
    screen: 16,
    lg: 20,
    xl: 24,
  },
  radius: {
    xs: 4,
    sm: 6,
    md: 8,
    lg: 12,
    card: 16,
    pill: 9999,
  },
} as const;

export type DashboardTheme = typeof THEME;
