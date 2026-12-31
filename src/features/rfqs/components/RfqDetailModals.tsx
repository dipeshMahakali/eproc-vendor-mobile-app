import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

import { AppButton, AppDivider, AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type { RfqDetailsPayload, RfqMaterialItem } from '../types/rfq.types';
import {
  calculateLinePricing,
  formatCurrency,
  getEffectiveQuantity,
  type MaterialQuoteDraft,
} from '../utils/rfq-pricing';

interface BaseSheetProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

function SheetContainer({
  visible,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: BaseSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropTap} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={styles.sheetTitleCol}>
              <AppText style={styles.sheetTitle} numberOfLines={2}>
                {title}
              </AppText>
              {subtitle ? (
                <AppText style={styles.sheetSubtitle} numberOfLines={1}>
                  {subtitle}
                </AppText>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
            >
              <AppIcon name="close" size={20} rawColor={colors.textSecondary} />
            </Pressable>
          </View>
          <AppDivider />
          <ScrollView
            style={styles.sheetBody}
            contentContainerStyle={styles.sheetBodyContent}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
          {footer ? (
            <>
              <AppDivider />
              <View style={styles.sheetFooter}>{footer}</View>
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

export function InstructionModal({
  visible,
  instruction,
  rfqNumber,
  onClose,
}: {
  visible: boolean;
  instruction: string | null;
  rfqNumber: string;
  onClose: () => void;
}) {
  return (
    <SheetContainer
      visible={visible}
      title="RFQ Instructions"
      subtitle={`Collective RFQ ${rfqNumber}`}
      onClose={onClose}
      footer={<AppButton title="Close" variant="outline" onPress={onClose} />}
    >
      <View style={styles.textBox}>
        <AppText style={styles.bodyText}>
          {instruction?.trim()
            ? instruction.trim()
            : 'No special instructions were provided for this RFQ.'}
        </AppText>
      </View>
    </SheetContainer>
  );
}

export function RfqSpecModal({
  visible,
  item,
  onClose,
}: {
  visible: boolean;
  item: RfqMaterialItem | null;
  onClose: () => void;
}) {
  if (!item) return null;

  const cleanSpecText = (raw: string | null | undefined) =>
    raw
      ? raw
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<[^>]+>/g, '')
          .trim()
      : '';

  const fullDesc =
    cleanSpecText(item.item_text) ||
    cleanSpecText(item.short_text) ||
    cleanSpecText(item.description) ||
    'No specification text available.';

  return (
    <SheetContainer
      visible={visible}
      title={`RFQ Spec — ${item.material_name || 'Item'}`}
      subtitle={
        item.material_code ? `Code: ${item.material_code}` : `Item #${item.display_index}`
      }
      onClose={onClose}
      footer={<AppButton title="Close" variant="outline" onPress={onClose} />}
    >
      <View style={styles.metaGrid}>
        <View style={styles.metaChip}>
          <AppText style={styles.metaLabel}>Quantity</AppText>
          <AppText style={styles.metaValue}>
            {item.quantity.toFixed(2)} {item.unit_name}
          </AppText>
        </View>
        <View style={styles.metaChip}>
          <AppText style={styles.metaLabel}>Type</AppText>
          <AppText style={styles.metaValue}>
            {item.is_sub_service ? 'Sub-service' : item.row_type || 'Material'}
          </AppText>
        </View>
      </View>

      {item.is_disabled && item.disabled_remark ? (
        <View style={styles.disabledBanner}>
          <AppIcon name="alert-circle-outline" size={16} rawColor={colors.warning} />
          <AppText style={styles.disabledBannerText}>{item.disabled_remark}</AppText>
        </View>
      ) : null}

      <AppText style={styles.sectionLabel}>Specification & Description</AppText>
      <View style={styles.textBox}>
        <AppText style={styles.bodyText}>{fullDesc}</AppText>
      </View>
    </SheetContainer>
  );
}

export function QuotationSpecModal({
  visible,
  item,
  makeDetails,
  quotationSpecs,
  readOnly,
  onSave,
  onClose,
}: {
  visible: boolean;
  item: RfqMaterialItem | null;
  makeDetails: string;
  quotationSpecs: string;
  readOnly: boolean;
  onSave: (makeDetails: string, quotationSpecs: string) => void;
  onClose: () => void;
}) {
  const [makeVal, setMakeVal] = useState(makeDetails);
  const [specVal, setSpecVal] = useState(quotationSpecs);

  useEffect(() => {
    if (visible) {
      setMakeVal(makeDetails);
      setSpecVal(quotationSpecs);
    }
  }, [visible, makeDetails, quotationSpecs]);

  if (!item) return null;

  return (
    <SheetContainer
      visible={visible}
      title={`Quotation Spec — ${item.material_name || 'Item'}`}
      subtitle={item.material_code ? `Code: ${item.material_code}` : undefined}
      onClose={onClose}
      footer={
        readOnly ? (
          <AppButton title="Close" variant="outline" onPress={onClose} />
        ) : (
          <View style={styles.footerRow}>
            <AppButton
              title="Cancel"
              variant="outline"
              fullWidth={false}
              onPress={onClose}
              style={styles.flexBtn}
            />
            <AppButton
              title="Save Specs"
              fullWidth={false}
              onPress={() => {
                onSave(makeVal.trim(), specVal.trim());
                onClose();
              }}
              style={styles.flexBtn}
            />
          </View>
        )
      }
    >
      <AppText style={styles.sectionLabel}>Make Details</AppText>
      {readOnly ? (
        <View style={styles.textBox}>
          <AppText style={styles.bodyText}>
            {makeVal.trim() || 'Not specified'}
          </AppText>
        </View>
      ) : (
        <TextInput
          value={makeVal}
          onChangeText={setMakeVal}
          placeholder="Enter brand / manufacturer / make details"
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          style={styles.textAreaSmall}
        />
      )}

      <AppText style={[styles.sectionLabel, { marginTop: spacing.md }]}>
        Quotation Specifications
      </AppText>
      {readOnly ? (
        <View style={styles.textBox}>
          <AppText style={styles.bodyText}>
            {specVal.trim() || 'Not specified'}
          </AppText>
        </View>
      ) : (
        <TextInput
          value={specVal}
          onChangeText={setSpecVal}
          placeholder="Enter technical remarks, deviations, or quotation specs"
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          style={styles.textAreaLarge}
        />
      )}
    </SheetContainer>
  );
}

export function PrintPreviewModal({
  visible,
  rfq,
  vendorName,
  drafts,
  currencyCode,
  currencySymbol,
  paymentTermsLabel,
  deliveryTermsLabel,
  supplierContact,
  grandTotal,
  onClose,
}: {
  visible: boolean;
  rfq: RfqDetailsPayload;
  vendorName: string;
  drafts: Record<number, MaterialQuoteDraft>;
  currencyCode: string;
  currencySymbol: string;
  paymentTermsLabel: string;
  deliveryTermsLabel: string;
  supplierContact: { name: string; contact: string; email: string };
  grandTotal: number;
  onClose: () => void;
}) {
  return (
    <SheetContainer
      visible={visible}
      title="Quotation Preview"
      subtitle={`RFQ ${rfq.collective_rfq_number} • ${vendorName}`}
      onClose={onClose}
      footer={<AppButton title="Close Preview" onPress={onClose} />}
    >
      <View style={styles.previewSection}>
        <AppText style={styles.sectionLabel}>Terms Summary</AppText>
        <View style={styles.previewCard}>
          <View style={styles.previewRow}>
            <AppText style={styles.previewKey}>Payment Terms</AppText>
            <AppText style={styles.previewVal}>{paymentTermsLabel || '-'}</AppText>
          </View>
          <View style={styles.previewRow}>
            <AppText style={styles.previewKey}>Delivery Terms</AppText>
            <AppText style={styles.previewVal}>{deliveryTermsLabel || '-'}</AppText>
          </View>
        </View>
      </View>

      <View style={styles.previewSection}>
        <AppText style={styles.sectionLabel}>
          Quoted Items ({rfq.materials.length})
        </AppText>
        {rfq.materials.map((item) => {
          const draft = drafts[item.id];
          const qty = getEffectiveQuantity(item);
          const calc = draft ? calculateLinePricing(qty, draft) : null;
          return (
            <View key={item.id} style={styles.previewItemCard}>
              <View style={styles.previewRow}>
                <AppText style={styles.previewItemTitle} numberOfLines={1}>
                  #{item.display_index} {item.material_name}
                </AppText>
                <AppText style={styles.previewQty}>
                  {item.quantity.toFixed(2)} {item.unit_name}
                </AppText>
              </View>
              {draft?.notQuoted ? (
                <AppText style={styles.notQuotedText}>Not Quoted</AppText>
              ) : (
                <View style={styles.previewRow}>
                  <AppText style={styles.previewKey}>
                    Landed: {formatCurrency(calc?.landedUnitPrice ?? 0, currencySymbol)}
                  </AppText>
                  <AppText style={styles.previewTotalVal}>
                    {formatCurrency(calc?.totalPrice ?? 0, currencySymbol)}
                  </AppText>
                </View>
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.previewSection}>
        <AppText style={styles.sectionLabel}>Supplier Contact</AppText>
        <View style={styles.previewCard}>
          <View style={styles.previewRow}>
            <AppText style={styles.previewKey}>Name</AppText>
            <AppText style={styles.previewVal}>{supplierContact.name || '-'}</AppText>
          </View>
          <View style={styles.previewRow}>
            <AppText style={styles.previewKey}>Contact</AppText>
            <AppText style={styles.previewVal}>{supplierContact.contact || '-'}</AppText>
          </View>
          <View style={styles.previewRow}>
            <AppText style={styles.previewKey}>Email</AppText>
            <AppText style={styles.previewVal}>{supplierContact.email || '-'}</AppText>
          </View>
        </View>
      </View>

      <View style={styles.grandTotalCard}>
        <AppText style={styles.grandTotalLabel}>Grand Total ({currencyCode})</AppText>
        <AppText style={styles.grandTotalValue}>
          {formatCurrency(grandTotal, currencySymbol)}
        </AppText>
      </View>
    </SheetContainer>
  );
}

export function AttachmentPreviewModal({
  visible,
  fileName,
  url,
  onClose,
}: {
  visible: boolean;
  fileName: string;
  url: string | null;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (visible) {
      setLoading(true);
      setLoadError(false);
    }
  }, [visible, url]);

  const isPdf =
    /\.pdf($|\?)/i.test(fileName) || (url ? /\.pdf($|\?)/i.test(url) : false);
  const isRemoteHttp = url ? /^https?:\/\//i.test(url) : false;

  const webViewUri =
    url && Platform.OS === 'android' && isPdf && isRemoteHttp
      ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(url)}`
      : url;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.previewModalScreen}>
        <View style={styles.previewTopBar}>
          <Pressable
            onPress={onClose}
            hitSlop={8}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close preview"
          >
            <AppIcon name="close" size={20} rawColor={colors.textPrimary} />
          </Pressable>

          <AppText style={styles.previewTopTitle} numberOfLines={1}>
            {fileName || 'Attachment Preview'}
          </AppText>

          {url && isRemoteHttp ? (
            <Pressable
              onPress={() => void WebBrowser.openBrowserAsync(url)}
              hitSlop={8}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Open in browser"
            >
              <AppIcon
                name="open-outline"
                size={18}
                rawColor={colors.primary}
              />
            </Pressable>
          ) : (
            <View style={styles.headerSpacer} />
          )}
        </View>

        <View style={styles.webViewWrap}>
          {!webViewUri || loadError ? (
            <View style={styles.webViewFallback}>
              <AppIcon
                name="document-text-outline"
                size={36}
                rawColor={colors.textMuted}
              />
              <AppText style={styles.webViewFallbackTitle}>
                Unable to preview document in-app
              </AppText>
              <AppText style={styles.webViewFallbackSub}>
                {fileName}
              </AppText>
              {url && isRemoteHttp ? (
                <AppButton
                  title="Open Externally"
                  fullWidth={false}
                  onPress={() => void WebBrowser.openBrowserAsync(url)}
                />
              ) : null}
            </View>
          ) : (
            <>
              <WebView
                source={{ uri: webViewUri }}
                style={styles.webView}
                originWhitelist={['*']}
                allowingReadAccessToURL={url ?? undefined}
                onLoadStart={() => setLoading(true)}
                onLoadEnd={() => setLoading(false)}
                onError={() => {
                  setLoading(false);
                  setLoadError(true);
                }}
              />
              {loading ? (
                <View style={styles.webViewLoader}>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <AppText style={styles.webViewLoaderText}>
                    Loading preview...
                  </AppText>
                </View>
              ) : null}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  backdropTap: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '86%',
    borderTopWidth: 1,
    borderColor: colors.borderSubtle,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  sheetTitleCol: {
    flex: 1,
    gap: 2,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceSubtle,
  },
  sheetBody: {
    flexGrow: 0,
  },
  sheetBodyContent: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sheetFooter: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 4,
  },
  textBox: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  metaChip: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: 2,
  },
  metaLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  disabledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.warningLight,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  disabledBannerText: {
    flex: 1,
    fontSize: 12,
    color: colors.warning,
  },
  textAreaSmall: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  textAreaLarge: {
    minHeight: 140,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  previewSection: {
    marginBottom: spacing.md,
  },
  previewCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  previewItemCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.xs,
    gap: 4,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  previewKey: {
    fontSize: 12,
    color: colors.textMuted,
  },
  previewVal: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
    flexShrink: 1,
    textAlign: 'right',
  },
  previewItemTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  previewQty: {
    fontSize: 12,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  previewTotalVal: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.success,
    fontVariant: ['tabular-nums'],
  },
  notQuotedText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.warning,
  },
  grandTotalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  grandTotalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.success,
  },
  grandTotalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.success,
    fontVariant: ['tabular-nums'],
  },
  previewModalScreen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  previewTopBar: {
    height: 54,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  previewTopTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 32,
  },
  webViewWrap: {
    flex: 1,
    position: 'relative',
  },
  webView: {
    flex: 1,
    backgroundColor: colors.background,
  },
  webViewLoader: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  webViewLoaderText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  webViewFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  webViewFallbackTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  webViewFallbackSub: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
