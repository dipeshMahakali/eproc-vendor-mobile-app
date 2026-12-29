import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { AppIcon, AppText } from '@/components/ui';
import {
  getPolicyUrl,
  POLICY_TITLES,
  type PolicyKey,
  subscribePolicyModal,
} from '@/features/auth/utils/policies';
import { colors, spacing } from '@/theme';

export function PolicyWebViewModal() {
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return subscribePolicyModal((policy) => {
      setLoading(true);
      setActivePolicy(policy);
    });
  }, []);

  useEffect(() => {
    if (!activePolicy) return undefined;
    const timer = setTimeout(() => setLoading(false), 5000);
    return () => clearTimeout(timer);
  }, [activePolicy]);

  if (!activePolicy) {
    return null;
  }

  const url = getPolicyUrl(activePolicy);
  const title = POLICY_TITLES[activePolicy];

  return (
    <Modal
      visible={Boolean(activePolicy)}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => setActivePolicy(null)}
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <AppIcon
              name="document-text-outline"
              size={18}
              color="primary"
            />
            <AppText variant="bodyMedium" color="textPrimary" numberOfLines={1}>
              {title}
            </AppText>
          </View>

          <Pressable
            onPress={() => setActivePolicy(null)}
            style={({ pressed }) => [
              styles.closeBtn,
              pressed && styles.closeBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Close policy viewer"
          >
            <AppIcon name="close" size={18} color="textSecondary" />
            <AppText variant="caption" color="textSecondary">
              Close
            </AppText>
          </Pressable>
        </View>

        <View style={styles.webViewContainer}>
          <WebView
            source={{ uri: url }}
            javaScriptEnabled
            domStorageEnabled
            onLoadProgress={({ nativeEvent }) => {
              if (nativeEvent.progress >= 0.85) {
                setLoading(false);
              }
            }}
            onLoadEnd={() => setLoading(false)}
            onError={() => setLoading(false)}
            onHttpError={() => setLoading(false)}
          />

          {loading ? (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : null}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    marginRight: spacing.md,
  },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  closeBtnPressed: {
    opacity: 0.7,
  },
  webViewContainer: {
    flex: 1,
    position: 'relative',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
});
