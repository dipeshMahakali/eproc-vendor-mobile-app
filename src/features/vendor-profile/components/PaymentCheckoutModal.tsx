import * as Linking from 'expo-linking';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';

import { AppIcon, AppText } from '@/components/ui';
import { colors, spacing } from '@/theme';

export interface CheckoutSession {
  paymentUrl: string;
  orderId: string | number;
}

export interface PaymentCheckoutModalProps {
  session: CheckoutSession | null;
  onComplete: (orderId: string | number) => void;
  onCancel: (orderId: string | number) => void;
}

const EXTERNAL_SCHEMES = [
  'upi:',
  'tez:',
  'phonepe:',
  'paytmmp:',
  'gpay:',
  'bhim:',
  'cred:',
  'intent:',
];

export function PaymentCheckoutModal({
  session,
  onComplete,
  onCancel,
}: PaymentCheckoutModalProps) {
  const [pageLoading, setPageLoading] = useState(true);
  const handledRef = useRef(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    handledRef.current = false;
    setPageLoading(true);
    const safetyTimer = setTimeout(() => {
      setPageLoading(false);
    }, 5000);
    return () => {
      clearTimeout(safetyTimer);
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, [session?.orderId, session?.paymentUrl]);

  if (!session) {
    return null;
  }

  const triggerComplete = () => {
    if (handledRef.current) return;
    handledRef.current = true;
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    onComplete(session.orderId);
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        type?: string;
      };
      if (data?.type === 'PAYMENT_COMPLETE') {
        triggerComplete();
      }
    } catch {
      // Ignore non-JSON messages from gateway scripts
    }
  };

  const handleShouldStartLoad = (request: ShouldStartLoadRequest): boolean => {
    const url = request.url || '';
    const lower = url.toLowerCase();

    if (lower.startsWith('http://') || lower.startsWith('https://')) {
      return true;
    }

    if (lower.startsWith('eprocapp://') || lower.startsWith('exp://')) {
      triggerComplete();
      return false;
    }

    if (EXTERNAL_SCHEMES.some((scheme) => lower.startsWith(scheme))) {
      void Linking.openURL(url).catch(() => {});
      return false;
    }

    return false;
  };

  return (
    <Modal
      visible={Boolean(session)}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => onCancel(session.orderId)}
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <AppIcon name="lock-closed-outline" size={16} color="success" />
            <AppText variant="bodyMedium" color="textPrimary">
              Secure Payment
            </AppText>
          </View>

          <Pressable
            onPress={() => onCancel(session.orderId)}
            style={({ pressed }) => [
              styles.closeBtn,
              pressed && styles.closeBtnPressed,
            ]}
          >
            <AppIcon name="close" size={18} color="textSecondary" />
            <AppText variant="caption" color="textSecondary">
              Close
            </AppText>
          </Pressable>
        </View>

        <View style={styles.webViewContainer}>
          <WebView
            source={{ uri: session.paymentUrl }}
            javaScriptEnabled
            domStorageEnabled
            thirdPartyCookiesEnabled
            sharedCookiesEnabled
            originWhitelist={['*']}
            onLoadProgress={({ nativeEvent }) => {
              if (nativeEvent.progress >= 0.85) {
                setPageLoading(false);
              }
            }}
            onLoadEnd={() => setPageLoading(false)}
            onError={() => setPageLoading(false)}
            onHttpError={() => setPageLoading(false)}
            onMessage={handleMessage}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
            onNavigationStateChange={(navState) => {
              if (!navState.loading) {
                setPageLoading(false);
              }
              if (
                !navState.loading &&
                navState.url.includes('/paymentResponse') &&
                !handledRef.current
              ) {
                fallbackTimerRef.current = setTimeout(() => {
                  triggerComplete();
                }, 400);
              }
            }}
          />

          {pageLoading ? (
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
    gap: spacing.xs,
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
