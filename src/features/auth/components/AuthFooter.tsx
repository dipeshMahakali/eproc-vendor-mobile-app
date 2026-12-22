import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { spacing } from '@/theme';

export function AuthFooter() {
  return (
    <View style={styles.container}>
      <AppText variant="caption" color="textMuted" align="center" style={styles.text}>
        © 2026 SabarDairy All rights reserved.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  text: {
    lineHeight: 18,
  },
});
