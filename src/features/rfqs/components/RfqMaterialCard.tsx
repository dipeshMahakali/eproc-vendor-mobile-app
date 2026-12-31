import * as DocumentPicker from 'expo-document-picker';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';

import { AppIcon, AppSelect, AppText, type SelectOption } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type {
  RfqCurrencyOption,
  RfqDetailsMode,
  RfqGstOption,
  RfqMaterialItem,
  RfqVendorAttachment,
} from '../types/rfq.types';
import {
  calculateLinePricing,
  type ChargeMode,
  formatCurrency,
  getEffectiveQuantity,
  type LocalPickedAttachment,
  type MaterialQuoteDraft,
} from '../utils/rfq-pricing';

export interface RfqMaterialFieldErrors {
  unitPrice?: string;
  discount?: string;
  gst?: string;
}

export interface RfqMaterialCardProps {
  item: RfqMaterialItem;
  mode: RfqDetailsMode;
  draft: MaterialQuoteDraft;
  gsts: RfqGstOption[];
  currencies: RfqCurrencyOption[];
  selectedCurrency: string;
  currencySymbol: string;
  errors?: RfqMaterialFieldErrors;
  existingAttachments: RfqVendorAttachment[];
  onChangeCurrency: (currencyCode: string) => void;
  onChangeDraft: (patch: Partial<MaterialQuoteDraft>) => void;
  onOpenRfqSpec: (item: RfqMaterialItem) => void;
  onOpenQuotationSpec: (item: RfqMaterialItem) => void;
  onPreviewAttachment: (fileName: string, url: string) => void;
}

interface ChargeInputProps {
  label: string;
  value: string;
  chargeMode: ChargeMode;
  editable: boolean;
  onChangeText: (text: string) => void;
  onToggleMode: (mode: ChargeMode) => void;
}

function ChargeInputField({
  label,
  value,
  chargeMode,
  currencySymbol,
  editable,
  error,
  onChangeText,
  onToggleMode,
}: ChargeInputProps & { currencySymbol: string; error?: string }) {
  return (
    <View style={styles.inputCol}>
      <View style={styles.chargeLabelRow}>
        <AppText style={styles.inputLabel} numberOfLines={1}>
          {label}
        </AppText>
        <View style={styles.modeToggle}>
          <Pressable
            onPress={() => editable && onToggleMode('value')}
            style={[
              styles.modeBtn,
              chargeMode === 'value' && styles.modeBtnActive,
            ]}
          >
            <AppText
              style={[
                styles.modeBtnText,
                chargeMode === 'value' && styles.modeBtnTextActive,
              ]}
            >
              {currencySymbol}
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => editable && onToggleMode('percent')}
            style={[
              styles.modeBtn,
              chargeMode === 'percent' && styles.modeBtnActive,
            ]}
          >
            <AppText
              style={[
                styles.modeBtnText,
                chargeMode === 'percent' && styles.modeBtnTextActive,
              ]}
            >
              %
            </AppText>
          </Pressable>
        </View>
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        keyboardType="decimal-pad"
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        style={[
          styles.numInput,
          !editable && styles.numInputDisabled,
          Boolean(error) && styles.numInputError,
        ]}
      />
      {error ? <AppText style={styles.fieldErrorText}>{error}</AppText> : null}
    </View>
  );
}

export function RfqMaterialCard({
  item,
  mode,
  draft,
  gsts,
  currencies,
  selectedCurrency,
  currencySymbol,
  errors,
  existingAttachments,
  onChangeCurrency,
  onChangeDraft,
  onOpenRfqSpec,
  onOpenQuotationSpec,
  onPreviewAttachment,
}: RfqMaterialCardProps) {
  const isView = mode === 'view';
  const isLocked = isView || item.is_disabled || draft.notQuoted;
  const effectiveQty = getEffectiveQuantity(item);
  const pricing = calculateLinePricing(effectiveQty, draft);

  const gstOptions: SelectOption[] = gsts.map((g) => ({
    label: `${g.gst_taxation}%`,
    value: String(g.id),
  }));

  const currencyOptions: SelectOption[] =
    currencies.length > 0
      ? currencies.map((c) => ({
          label: `${c.code} (${c.symbol})`,
          value: c.code,
        }))
      : [{ label: 'INR (₹)', value: 'INR' }];

  const cleanSpecText = (raw: string | null | undefined) =>
    raw
      ? raw
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<[^>]+>/g, '')
          .trim()
      : '';

  const descriptionPreview =
    cleanSpecText(item.item_text) ||
    cleanSpecText(item.short_text) ||
    cleanSpecText(item.description) ||
    null;

  const hasQuotationSpec =
    Boolean(draft.makeDetails.trim()) || Boolean(draft.quotationSpecs.trim());

  const handlePickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: false,
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const picked: LocalPickedAttachment = {
      uri: asset.uri,
      name: asset.name,
      mimeType: asset.mimeType,
      size: asset.size,
    };
    onChangeDraft({
      newAttachments: [...draft.newAttachments, picked],
    });
  };

  const handleRemovePicked = (index: number) => {
    onChangeDraft({
      newAttachments: draft.newAttachments.filter((_, i) => i !== index),
    });
  };

  const handleOpenAttachmentUrl = (fileName: string, url: string | null) => {
    if (!url) return;
    onPreviewAttachment(fileName, url);
  };

  const sub = item.submitted_data;
  const leftAccent = isView
    ? sub?.is_quoted
      ? colors.success
      : colors.border
    : draft.notQuoted || item.is_disabled
      ? colors.border
      : colors.primary;

  return (
    <View
      style={[
        styles.card,
        item.is_sub_service && styles.subServiceCard,
        { borderLeftColor: leftAccent },
      ]}
    >
      {/* Card Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <View style={styles.titleTopRow}>
            <View style={styles.indexBadge}>
              <AppText style={styles.indexText}>#{item.display_index}</AppText>
            </View>
            <AppText style={styles.materialName} numberOfLines={2}>
              {item.material_name || item.service_activity_name || 'Item'}
            </AppText>
          </View>

          <View style={styles.subMetaRow}>
            {item.material_code ? (
              <View style={styles.codePill}>
                <AppText style={styles.codeText}>{item.material_code}</AppText>
              </View>
            ) : null}
            <AppText style={styles.qtyText}>
              {item.quantity.toFixed(2)} {item.unit_name}
            </AppText>
          </View>
        </View>

        {!isView ? (
          <View style={styles.notQuotedBox}>
            <AppText style={styles.notQuotedLabel}>Not Quoted</AppText>
            <Switch
              value={draft.notQuoted}
              disabled={item.is_disabled}
              onValueChange={(val) => onChangeDraft({ notQuoted: val })}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={draft.notQuoted ? colors.primary : colors.surface}
            />
          </View>
        ) : null}
      </View>

      {/* Disabled Remark */}
      {item.is_disabled && item.disabled_remark ? (
        <View style={styles.disabledBanner}>
          <AppIcon name="alert-circle-outline" size={15} rawColor={colors.warning} />
          <AppText style={styles.disabledBannerText}>
            {item.disabled_remark}
          </AppText>
        </View>
      ) : null}

      {/* Description Box */}
      {descriptionPreview ? (
        <View style={styles.descBox}>
          <AppText style={styles.descText} numberOfLines={3}>
            {descriptionPreview}
          </AppText>
        </View>
      ) : null}

      {/* Spec & Attachment Chips */}
      <View style={styles.chipsRow}>
        <Pressable
          onPress={() => onOpenRfqSpec(item)}
          style={styles.chipBtn}
          accessibilityRole="button"
        >
          <AppIcon
            name="document-text-outline"
            size={14}
            rawColor={colors.textSecondary}
          />
          <AppText style={styles.chipText}>RFQ Spec</AppText>
        </Pressable>

        <Pressable
          onPress={() => onOpenQuotationSpec(item)}
          style={[styles.chipBtn, hasQuotationSpec && styles.chipBtnActive]}
          accessibilityRole="button"
        >
          <AppIcon
            name="list-outline"
            size={14}
            rawColor={hasQuotationSpec ? colors.primary : colors.textSecondary}
          />
          <AppText
            style={[
              styles.chipText,
              hasQuotationSpec && styles.chipTextActive,
            ]}
          >
            {hasQuotationSpec ? 'Quot. Spec ✓' : 'Quot. Spec'}
          </AppText>
        </Pressable>

        {!isView && !item.is_disabled && !draft.notQuoted ? (
          <Pressable
            onPress={() => void handlePickFile()}
            style={styles.chipBtn}
            accessibilityRole="button"
          >
            <AppIcon
              name="attach-outline"
              size={14}
              rawColor={colors.textSecondary}
            />
            <AppText style={styles.chipText}>Attach File</AppText>
          </Pressable>
        ) : null}
      </View>

      {/* Attachments List (existing + newly picked) */}
      {existingAttachments.length > 0 || draft.newAttachments.length > 0 ? (
        <View style={styles.attachmentsList}>
          {existingAttachments.map((att) => (
            <Pressable
              key={`existing-${att.id}`}
              onPress={() => handleOpenAttachmentUrl(att.file_name, att.url)}
              style={styles.attachmentChip}
            >
              <AppIcon
                name="document-attach-outline"
                size={13}
                rawColor={colors.info}
              />
              <AppText style={styles.attachmentName} numberOfLines={1}>
                {att.file_name}
              </AppText>
            </Pressable>
          ))}
          {draft.newAttachments.map((att, idx) => (
            <Pressable
              key={`new-${att.name}-${idx}`}
              onPress={() => onPreviewAttachment(att.name, att.uri)}
              style={styles.attachmentChip}
            >
              <AppIcon
                name="cloud-upload-outline"
                size={13}
                rawColor={colors.primary}
              />
              <AppText style={styles.attachmentName} numberOfLines={1}>
                {att.name}
              </AppText>
              <Pressable
                onPress={() => handleRemovePicked(idx)}
                hitSlop={6}
                accessibilityLabel="Remove attachment"
              >
                <AppIcon name="close" size={14} rawColor={colors.textMuted} />
              </Pressable>
            </Pressable>
          ))}
        </View>
      ) : null}

      {/* VIEW MODE: Clean 2-column Ledger */}
      {isView ? (
        sub ? (
          sub.is_quoted ? (
            <View style={styles.viewQuotationSection}>
              <AppText style={styles.viewSectionTitle}>
                Your Submitted Quotation
              </AppText>
              <View style={styles.ledgerGrid}>
                <View style={styles.ledgerCell}>
                  <AppText style={styles.ledgerKey}>Unit Price</AppText>
                  <AppText style={styles.ledgerVal}>
                    {formatCurrency(sub.unit_price, currencySymbol)}
                  </AppText>
                </View>
                <View style={styles.ledgerCell}>
                  <AppText style={styles.ledgerKey}>Discount</AppText>
                  <AppText style={styles.ledgerVal}>
                    {formatCurrency(sub.unit_discount, currencySymbol)}
                  </AppText>
                </View>
                <View style={styles.ledgerCell}>
                  <AppText style={styles.ledgerKey}>P&F</AppText>
                  <AppText style={styles.ledgerVal}>
                    {formatCurrency(sub.unit_pack, currencySymbol)}
                  </AppText>
                </View>
                <View style={styles.ledgerCell}>
                  <AppText style={styles.ledgerKey}>Insurance</AppText>
                  <AppText style={styles.ledgerVal}>
                    {formatCurrency(sub.unit_insurance, currencySymbol)}
                  </AppText>
                </View>
                <View style={styles.ledgerCell}>
                  <AppText style={styles.ledgerKey}>Transport</AppText>
                  <AppText style={styles.ledgerVal}>
                    {formatCurrency(sub.unit_transportation, currencySymbol)}
                  </AppText>
                </View>
                <View style={styles.ledgerCell}>
                  <AppText style={styles.ledgerKey}>GST</AppText>
                  <AppText style={styles.ledgerVal}>
                    {sub.gst_rate ?? 0}%
                  </AppText>
                </View>
              </View>

              <View style={styles.viewTotalStrip}>
                <AppText style={styles.viewLandedText}>
                  Landed Unit: {formatCurrency(sub.landed_unit_price, currencySymbol)}
                </AppText>
                <AppText style={styles.viewTotalText}>
                  Total: {formatCurrency(sub.total_price, currencySymbol)}
                </AppText>
              </View>
            </View>
          ) : (
            <View style={styles.notQuotedBanner}>
              <AppText style={styles.notQuotedBannerText}>
                Marked as Not Quoted
              </AppText>
            </View>
          )
        ) : (
          <View style={styles.notQuotedBanner}>
            <AppText style={styles.notQuotedBannerText}>
              No quotation submitted for this item
            </AppText>
          </View>
        )
      ) : (
        /* APPLY / EDIT MODE: 2-Column Mobile Form Grid */
        <View style={styles.formSection}>
          <View style={styles.inputRow}>
            <View style={styles.currencyCol}>
              <AppSelect
                label="Currency"
                value={selectedCurrency}
                options={currencyOptions}
                disabled={isLocked}
                onChange={onChangeCurrency}
              />
            </View>
            <View style={styles.priceCol}>
              <AppText style={styles.inputLabel}>
                Unit Price <AppText style={styles.reqMark}>*</AppText>
              </AppText>
              <TextInput
                value={draft.unitPrice}
                onChangeText={(val) => onChangeDraft({ unitPrice: val })}
                editable={!isLocked}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.numInput,
                  isLocked && styles.numInputDisabled,
                  Boolean(errors?.unitPrice) && styles.numInputError,
                ]}
              />
              {errors?.unitPrice ? (
                <AppText style={styles.fieldErrorText}>
                  {errors.unitPrice}
                </AppText>
              ) : null}
            </View>
          </View>

          <View style={styles.inputRow}>
            <ChargeInputField
              label="Discount"
              value={draft.discount}
              chargeMode={draft.discountMode}
              currencySymbol={currencySymbol}
              editable={!isLocked}
              error={errors?.discount}
              onChangeText={(val) => onChangeDraft({ discount: val })}
              onToggleMode={(m) => onChangeDraft({ discountMode: m })}
            />
            <ChargeInputField
              label="P&F"
              value={draft.pack}
              chargeMode={draft.packMode}
              currencySymbol={currencySymbol}
              editable={!isLocked}
              onChangeText={(val) => onChangeDraft({ pack: val })}
              onToggleMode={(m) => onChangeDraft({ packMode: m })}
            />
          </View>

          <View style={styles.inputRow}>
            <ChargeInputField
              label="Insurance"
              value={draft.insurance}
              chargeMode={draft.insuranceMode}
              currencySymbol={currencySymbol}
              editable={!isLocked}
              onChangeText={(val) => onChangeDraft({ insurance: val })}
              onToggleMode={(m) => onChangeDraft({ insuranceMode: m })}
            />
            <ChargeInputField
              label="Transport"
              value={draft.transport}
              chargeMode={draft.transportMode}
              currencySymbol={currencySymbol}
              editable={!isLocked}
              onChangeText={(val) => onChangeDraft({ transport: val })}
              onToggleMode={(m) => onChangeDraft({ transportMode: m })}
            />
          </View>

          <AppSelect
            label="GST %"
            required
            placeholder="Select GST %"
            value={draft.gstId !== null ? String(draft.gstId) : null}
            options={gstOptions}
            error={errors?.gst}
            disabled={isLocked}
            onChange={(val) => {
              const found = gsts.find((g) => String(g.id) === val);
              onChangeDraft({
                gstId: found ? found.id : null,
                gstRate: found ? Number(found.gst_taxation) : 0,
              });
            }}
          />

          <View style={styles.calcStrip}>
            <AppText style={styles.calcLandedText}>
              Landed Unit: {formatCurrency(pricing.landedUnitPrice, currencySymbol)}
            </AppText>
            <AppText style={styles.calcTotalText}>
              Line Total: {formatCurrency(pricing.totalPrice, currencySymbol)}
            </AppText>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderLeftWidth: 3,
    padding: spacing.md,
    gap: spacing.sm,
  },
  subServiceCard: {
    marginLeft: spacing.md,
    backgroundColor: '#FCFCFD',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 6,
  },
  titleTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  indexBadge: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 1,
  },
  indexText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  materialName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 20,
  },
  subMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  codePill: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  codeText: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  qtyText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  notQuotedBox: {
    alignItems: 'flex-end',
    gap: 2,
  },
  notQuotedLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textMuted,
  },
  disabledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.warningLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  disabledBannerText: {
    flex: 1,
    fontSize: 12,
    color: colors.warning,
  },
  descBox: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  descText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.background,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipBtnActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.primary,
  },
  attachmentsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  attachmentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    paddingHorizontal: 8,
    paddingVertical: 5,
    maxWidth: '100%',
  },
  attachmentName: {
    fontSize: 12,
    color: colors.textPrimary,
    maxWidth: 190,
  },
  viewQuotationSection: {
    paddingTop: 4,
    gap: spacing.xs,
  },
  viewSectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  ledgerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 6,
    columnGap: spacing.md,
  },
  ledgerCell: {
    width: '47%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  ledgerKey: {
    fontSize: 12,
    color: colors.textMuted,
  },
  ledgerVal: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  viewTotalStrip: {
    marginTop: 4,
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewLandedText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.success,
    fontVariant: ['tabular-nums'],
  },
  viewTotalText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.success,
    fontVariant: ['tabular-nums'],
  },
  notQuotedBanner: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    padding: spacing.sm,
    alignItems: 'center',
  },
  notQuotedBannerText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  formSection: {
    gap: spacing.sm,
    paddingTop: 4,
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  currencyCol: {
    width: 112,
    gap: 4,
  },
  priceCol: {
    flex: 1,
    gap: 4,
  },
  inputCol: {
    flex: 1,
    gap: 4,
  },
  chargeLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    flexShrink: 1,
  },
  reqMark: {
    color: colors.error,
    fontSize: 12,
  },
  modeToggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xs,
    overflow: 'hidden',
  },
  modeBtn: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    backgroundColor: colors.background,
  },
  modeBtnActive: {
    backgroundColor: colors.primary,
  },
  modeBtnText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  modeBtnTextActive: {
    color: colors.primaryForeground,
  },
  currencyBox: {
    height: 42,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  currencyText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  numInput: {
    height: 42,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    fontSize: 14,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  numInputDisabled: {
    backgroundColor: colors.disabledBackground,
    color: colors.disabledText,
  },
  numInputError: {
    borderColor: colors.error,
    backgroundColor: '#FFF5F5',
  },
  fieldErrorText: {
    fontSize: 11,
    color: colors.error,
  },
  calcStrip: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calcLandedText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  calcTotalText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
});
