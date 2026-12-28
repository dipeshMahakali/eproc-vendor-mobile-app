import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Linking, Modal, StyleSheet, View } from 'react-native';

import { AppButton, AppIcon, AppText } from '@/components/ui';
import { env } from '@/config/env';
import { endpoints } from '@/services/api/endpoints';
import { colors, radius, spacing } from '@/theme';

export type PaymentModalState =
  | {
      kind: 'success';
      title: string;
      message: string;
      orderId?: string | number | null;
      invoiceUrl?: string | null;
    }
  | {
      kind: 'pending';
      message: string;
      orderId: string | number;
    }
  | {
      kind: 'failed';
      message: string;
    };

export interface PaymentResultModalProps {
  state: PaymentModalState | null;
  refreshing: boolean;
  onRefreshStatus: (orderId: string | number) => void;
  onRetryPayment: () => void;
  onGoToDashboard: () => void;
  onClose: () => void;
}

function resolveInvoiceUrl(
  invoiceUrl?: string | null,
  orderId?: string | number | null
): string | null {
  if (invoiceUrl) return invoiceUrl;
  if (!orderId || !env.apiUrl) return null;
  const base = env.apiUrl.replace(/\/+$/, '');
  return `${base}${endpoints.vendor.invoice(orderId)}`;
}

export function PaymentResultModal({
  state,
  refreshing,
  onRefreshStatus,
  onRetryPayment,
  onGoToDashboard,
  onClose,
}: PaymentResultModalProps) {
  if (!state) return null;

  const invoiceHref =
    state.kind === 'success'
      ? resolveInvoiceUrl(state.invoiceUrl, state.orderId)
      : null;

  const handleDownloadInvoice = async () => {
    if (!invoiceHref) return;
    try {
      await WebBrowser.openBrowserAsync(invoiceHref);
    } catch {
      await Linking.openURL(invoiceHref);
    }
  };

  const iconCfg =
    state.kind === 'success'
      ? { name: 'checkmark-circle' as const, color: 'success' as const, bg: colors.successLight }
      : state.kind === 'pending'
        ? { name: 'time' as const, color: 'warning' as const, bg: colors.warningLight }
        : { name: 'close-circle' as const, color: 'error' as const, bg: colors.errorLight };

  return (
    <Modal
      visible={Boolean(state)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={[styles.iconCircle, { backgroundColor: iconCfg.bg }]}>
            <AppIcon name={iconCfg.name} size={36} color={iconCfg.color} />
          </View>

          <AppText variant="h3" color="textPrimary" style={styles.title}>
            {state.kind === 'success'
              ? state.title
              : state.kind === 'pending'
                ? 'Payment Pending'
                : 'Payment Failed'}
          </AppText>

          <AppText variant="body" color="textSecondary" style={styles.message}>
            {state.message}
          </AppText>

          <View style={styles.actions}>
            {state.kind === 'success' ? (
              <>
                {invoiceHref ? (
                  <AppButton
                    title="Download Invoice"
                    variant="outline"
                    leftIcon={
                      <AppIcon name="download-outline" size={18} color="primary" />
                    }
                    onPress={handleDownloadInvoice}
                  />
                ) : null}
                <AppButton
                  title="Go to Dashboard"
                  onPress={onGoToDashboard}
                />
              </>
            ) : null}

            {state.kind === 'pending' ? (
              <>
                <AppButton
                  title="Refresh Status"
                  loading={refreshing}
                  onPress={() => onRefreshStatus(state.orderId)}
                />
                <AppButton
                  title="Close"
                  variant="outline"
                  disabled={refreshing}
                  onPress={onClose}
                />
              </>
            ) : null}

            {state.kind === 'failed' ? (
              <>
                <AppButton
                  title="Retry Payment"
                  onPress={onRetryPayment}
                />
                <AppButton
                  title="Close"
                  variant="outline"
                  onPress={onClose}
                />
              </>
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  message: {
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  actions: {
    width: '100%',
    gap: spacing.sm,
  },
});
