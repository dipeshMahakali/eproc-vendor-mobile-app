import { Image, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

export function AuthHeader() {
  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <View style={styles.logoMark}>
          <Image
            source={require('../../../../assets/eproc-logo/logo_dark.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />

        </View>
      </View>

      <View style={styles.portalPill}>
        <AppIcon name="lock-closed-outline" size={14} color="accent" />
        <AppText variant="caption" color="accent" style={styles.portalPillText}>
          VENDOR PORTAL
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  logoMark: {
    alignItems: 'center',
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    fontWeight: '800',
  },
  logoSub: {
    fontSize: 9,
    fontWeight: '700',
    marginTop: spacing.xxs,
    letterSpacing: 0.3,
  },
  brandText: {
    flexShrink: 1,
  },
  brandTitle: {
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  locationText: {
    fontWeight: '600',
    marginTop: spacing.xxs,
  },
  unionText: {
    marginTop: spacing.xxs,
    lineHeight: 15,
  },
  portalPill: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.accentSurface,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  portalPillText: {
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  logoImage: {
    width: 175,
    height: 75,
    borderRadius: 8, // Optional: keep if you want rounded corners
    marginBottom: 4,
  },
});
