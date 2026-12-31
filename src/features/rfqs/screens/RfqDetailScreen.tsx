import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { AppToast, type ToastState } from '@/components/feedback';
import { AppScreen } from '@/components/layout';
import {
  AppButton,
  AppCard,
  AppCheckbox,
  AppDivider,
  AppIcon,
  AppInput,
  AppText,
  AppYesNoToggle,
} from '@/components/ui';
import { useSession } from '@/features/auth/hooks/useAuth';
import type { ApiError } from '@/services/api/api.types';
import { colors, radius, spacing } from '@/theme';
import { useLiveTimeLeft } from '@/utils/helpers';

import {
  AttachmentPreviewModal,
  InstructionModal,
  PrintPreviewModal,
  QuotationSpecModal,
  RfqSpecModal,
} from '../components/RfqDetailModals';
import {
  RfqMaterialCard,
  type RfqMaterialFieldErrors,
} from '../components/RfqMaterialCard';
import { useRfqDetails } from '../hooks/useRfqs';
import type { RfqDetailsMode, RfqMaterialItem } from '../types/rfq.types';
import {
  calculateLinePricing,
  createInitialDraft,
  formatCurrency,
  getEffectiveQuantity,
  type MaterialQuoteDraft,
} from '../utils/rfq-pricing';

interface RfqFormErrors {
  customPaymentTerm?: string;
  customDeliveryPeriod?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  materials: Record<number, RfqMaterialFieldErrors>;
}

const EMPTY_FORM_ERRORS: RfqFormErrors = { materials: {} };

export interface RfqDetailScreenProps {
  collectiveRfqNumber: string;
  mode: RfqDetailsMode;
}

export function RfqDetailScreen({
  collectiveRfqNumber,
  mode,
}: RfqDetailScreenProps) {
  const { user } = useSession();
  const isView = mode === 'view';

  const { data: rfq, isLoading, isError, error, refetch } = useRfqDetails(
    collectiveRfqNumber,
    mode
  );

  const [toast, setToast] = useState<ToastState | null>(null);
  const [infoExpanded, setInfoExpanded] = useState(false);

  // Sub-modals
  const [instructionVisible, setInstructionVisible] = useState(false);
  const [specItem, setSpecItem] = useState<RfqMaterialItem | null>(null);
  const [quotSpecItem, setQuotSpecItem] = useState<RfqMaterialItem | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState<{
    fileName: string;
    url: string;
  } | null>(null);

  // Form state (Apply / Edit)
  const [paymentAgreed, setPaymentAgreed] = useState(true);
  const [customPaymentTerm, setCustomPaymentTerm] = useState('');
  const [deliveryAgreed, setDeliveryAgreed] = useState(true);
  const [customDeliveryPeriod, setCustomDeliveryPeriod] = useState('');
  const [commonTax, setCommonTax] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState('INR');
  const [drafts, setDrafts] = useState<Record<number, MaterialQuoteDraft>>({});
  const [formErrors, setFormErrors] = useState<RfqFormErrors>(EMPTY_FORM_ERRORS);

  // Supplier contact person
  const defaultVendorName = useMemo(() => {
    const full = [user?.first_name, user?.last_name]
      .filter(Boolean)
      .join(' ')
      .trim();
    return full || user?.username || 'Vendor';
  }, [user]);

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  // Hydrate form drafts when API data arrives
  useEffect(() => {
    if (!rfq) return;
    const submission = rfq.submission;

    const initial: Record<number, MaterialQuoteDraft> = {};
    for (const mat of rfq.materials) {
      initial[mat.id] = createInitialDraft(mat, submission);
    }
    setDrafts(initial);
    setFormErrors(EMPTY_FORM_ERRORS);

    const matchedCurr = rfq.currencies?.find(
      (c) =>
        c.code.toLowerCase() ===
        String(submission?.currency ?? '').toLowerCase()
    );
    setSelectedCurrency(
      matchedCurr?.code ||
        submission?.currency?.toUpperCase() ||
        rfq.currencies?.[0]?.code ||
        'INR'
    );

    const isCustomPayment = String(submission?.payment_term ?? '') === '1';
    setPaymentAgreed(!isCustomPayment);
    setCustomPaymentTerm(
      isCustomPayment ? (submission?.custom_payment_terms ?? '') : ''
    );

    const isCustomDelivery = String(submission?.delivery_term ?? '') === '1';
    setDeliveryAgreed(!isCustomDelivery);
    setCustomDeliveryPeriod(
      isCustomDelivery ? (submission?.custom_delivery_terms ?? '') : ''
    );

    const rawPhone = submission?.contact_number ?? user?.phone ?? '';
    const normalizedPhone = String(rawPhone).replace(/\D/g, '').slice(-10);

    setContactName(submission?.name?.trim() || defaultVendorName);
    setContactPhone(normalizedPhone);
    setContactEmail(submission?.email?.trim() || user?.email || '');
  }, [rfq, defaultVendorName, user]);

  const currencySymbol = useMemo(() => {
    const found = rfq?.currencies?.find((c) => c.code === selectedCurrency);
    return found?.symbol || '₹';
  }, [rfq?.currencies, selectedCurrency]);

  const handleUpdateDraft = (
    materialDetailId: number,
    patch: Partial<MaterialQuoteDraft>
  ) => {
    setDrafts((prev) => {
      const current = prev[materialDetailId];
      if (!current) return prev;
      const updated = { ...current, ...patch };
      const next = { ...prev, [materialDetailId]: updated };

      if (
        commonTax &&
        (patch.gstId !== undefined || patch.gstRate !== undefined)
      ) {
        for (const key of Object.keys(next)) {
          const id = Number(key);
          if (id !== materialDetailId && !next[id].notQuoted) {
            next[id] = {
              ...next[id],
              gstId: updated.gstId,
              gstRate: updated.gstRate,
            };
          }
        }
      }

      return next;
    });

    if (
      patch.unitPrice !== undefined ||
      patch.discount !== undefined ||
      patch.discountMode !== undefined ||
      patch.gstId !== undefined ||
      patch.notQuoted !== undefined
    ) {
      setFormErrors((prev) => {
        const matErr = prev.materials[materialDetailId];
        if (!matErr) return prev;
        const nextMatErr: RfqMaterialFieldErrors = { ...matErr };
        if (patch.notQuoted) {
          delete nextMatErr.unitPrice;
          delete nextMatErr.discount;
          delete nextMatErr.gst;
        } else {
          if (patch.unitPrice !== undefined) delete nextMatErr.unitPrice;
          if (patch.discount !== undefined || patch.discountMode !== undefined) {
            delete nextMatErr.discount;
          }
          if (patch.gstId !== undefined) delete nextMatErr.gst;
        }
        return {
          ...prev,
          materials: { ...prev.materials, [materialDetailId]: nextMatErr },
        };
      });
    }
  };

  const handleToggleCommonTax = (checked: boolean) => {
    setCommonTax(checked);
    if (!checked || !rfq) return;

    const firstActive = rfq.materials.find((m) => !drafts[m.id]?.notQuoted);
    if (!firstActive) return;
    const source = drafts[firstActive.id];
    if (!source) return;

    setDrafts((prev) => {
      const next = { ...prev };
      for (const m of rfq.materials) {
        if (next[m.id] && !next[m.id].notQuoted) {
          next[m.id] = {
            ...next[m.id],
            gstId: source.gstId,
            gstRate: source.gstRate,
          };
        }
      }
      return next;
    });
  };

  const grandTotal = useMemo(() => {
    if (!rfq) return 0;
    return rfq.materials.reduce((sum, item) => {
      const draft = drafts[item.id];
      if (!draft) return sum;
      return sum + calculateLinePricing(getEffectiveQuantity(item), draft).totalPrice;
    }, 0);
  }, [rfq, drafts]);

  const countdown = useLiveTimeLeft(rfq?.quotation_deadline?.date, {
    granularity: 'second',
    enabled: !isView,
  });

  const handleOpenAttachment = (fileName: string, url: string) => {
    setPreviewAttachment({ fileName, url });
  };

  const handleSubmitPress = () => {
    if (!rfq) return;

    const nextErrors: RfqFormErrors = { materials: {} };
    let firstErrorMsg = '';

    const setFirst = (msg: string) => {
      if (!firstErrorMsg) firstErrorMsg = msg;
    };

    if (!paymentAgreed && !customPaymentTerm.trim()) {
      nextErrors.customPaymentTerm = 'Enter your proposed payment term.';
      setFirst('Please specify your proposed payment term.');
    }

    if (!deliveryAgreed && !customDeliveryPeriod.trim()) {
      nextErrors.customDeliveryPeriod = 'Enter your proposed delivery period.';
      setFirst('Please specify your proposed delivery period.');
    }

    for (const item of rfq.materials) {
      const draft = drafts[item.id];
      if (item.is_disabled || !draft || draft.notQuoted) continue;

      const matErr: RfqMaterialFieldErrors = {};
      const unitPriceNum = Number.parseFloat(draft.unitPrice || '0');
      if (!Number.isFinite(unitPriceNum) || unitPriceNum <= 0) {
        matErr.unitPrice = 'Enter valid unit price';
        setFirst(`Enter Unit Price for #${item.display_index} ${item.material_name}.`);
      }

      const discNum = Number.parseFloat(draft.discount || '0');
      if (Number.isFinite(discNum) && discNum > 0) {
        if (draft.discountMode === 'percent' && discNum > 100) {
          matErr.discount = 'Max 100%';
          setFirst(`Discount cannot exceed 100% on #${item.display_index}.`);
        } else if (
          draft.discountMode === 'value' &&
          Number.isFinite(unitPriceNum) &&
          discNum > unitPriceNum
        ) {
          matErr.discount = 'Exceeds unit price';
          setFirst(`Discount cannot exceed Unit Price on #${item.display_index}.`);
        }
      }

      if (draft.gstId === null) {
        matErr.gst = 'Select GST %';
        setFirst(`Select GST % for #${item.display_index} ${item.material_name}.`);
      }

      if (matErr.unitPrice || matErr.discount || matErr.gst) {
        nextErrors.materials[item.id] = matErr;
      }
    }

    if (!contactName.trim()) {
      nextErrors.contactName = 'Name is required.';
      setFirst('Supplier Contact Name is required.');
    }

    const cleanPhone = contactPhone.replace(/\D/g, '');
    if (!cleanPhone) {
      nextErrors.contactPhone = 'Contact number is required.';
      setFirst('Supplier Contact number is required.');
    } else if (cleanPhone.length !== 10) {
      nextErrors.contactPhone = 'Enter a valid 10-digit mobile number.';
      setFirst('Enter a valid 10-digit Supplier Contact number.');
    }

    const emailTrimmed = contactEmail.trim();
    if (!emailTrimmed) {
      nextErrors.contactEmail = 'Email-Id is required.';
      setFirst('Supplier Contact Email-Id is required.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      nextErrors.contactEmail = 'Enter a valid email address.';
      setFirst('Enter a valid Supplier Contact Email-Id.');
    }

    setFormErrors(nextErrors);

    if (firstErrorMsg) {
      setToast({
        message: firstErrorMsg,
        type: 'error',
      });
      return;
    }

    setToast({
      message: 'Validation passed! Submit/Store API endpoint is pending integration.',
      type: 'info',
    });
  };

  const headerTitle =
    mode === 'view'
      ? `RFQ ${collectiveRfqNumber}`
      : mode === 'edit'
        ? `Edit RFQ ${collectiveRfqNumber}`
        : `Apply RFQ ${collectiveRfqNumber}`;

  return (
    <AppScreen edges={['top', 'bottom']} style={styles.screen}>
      <AppToast toast={toast} onDismiss={() => setToast(null)} />

      {/* Top Modal Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Close RFQ details"
        >
          <AppIcon name="chevron-back" size={22} rawColor={colors.textPrimary} />
        </Pressable>

        <AppText style={styles.topTitle} numberOfLines={1}>
          {headerTitle}
        </AppText>

        <Pressable
          onPress={() => setInstructionVisible(true)}
          hitSlop={8}
          disabled={!rfq}
          accessibilityRole="button"
        >
          <AppText style={styles.instructionsLink}>Instructions</AppText>
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText style={styles.stateSub}>Loading RFQ details...</AppText>
        </View>
      ) : isError || !rfq ? (
        <View style={styles.centerState}>
          <AppCard style={styles.errorCard}>
            <AppText variant="h3" color="textPrimary">
              Unable to load RFQ
            </AppText>
            <AppText style={styles.stateSub}>
              {(error as unknown as ApiError | undefined)?.message ||
                'Please check your connection and try again.'}
            </AppText>
            <AppButton title="Retry" onPress={() => void refetch()} />
          </AppCard>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.flex1}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            style={styles.flex1}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Sub-header: Applied By & Live Countdown (Apply / Edit) */}
            {!isView ? (
              <View style={styles.subHeaderStrip}>
                <AppText style={styles.appliedByText} numberOfLines={1}>
                  {defaultVendorName}
                </AppText>
                {countdown ? (
                  <View
                    style={[
                      styles.countdownPill,
                      countdown.isExpired && styles.countdownPillExpired,
                    ]}
                  >
                    <AppText
                      style={[
                        styles.countdownText,
                        countdown.isExpired && styles.countdownTextExpired,
                      ]}
                    >
                      {countdown.text}
                    </AppText>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Summary / RFQ Info Card */}
            <View
              style={[
                styles.summaryCard,
                {
                  borderLeftColor: isView
                    ? rfq.submission
                      ? colors.success
                      : colors.border
                    : colors.primary,
                },
              ]}
            >
              <View style={styles.summaryTopRow}>
                <View style={styles.typePill}>
                  <AppText style={styles.typePillText}>
                    {rfq.rfq_type || 'RFQ'}
                  </AppText>
                </View>

                {isView ? (
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: rfq.submission
                          ? colors.successLight
                          : colors.surfaceSubtle,
                      },
                    ]}
                  >
                    <AppText
                      style={[
                        styles.statusBadgeText,
                        {
                          color: rfq.submission
                            ? colors.success
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {rfq.submission ? 'Submitted' : 'View Only'}
                    </AppText>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => setInfoExpanded((v) => !v)}
                    style={styles.collapseBtn}
                  >
                    <AppText style={styles.collapseText}>
                      {infoExpanded ? 'Hide Info' : 'RFQ Info'}
                    </AppText>
                    <AppIcon
                      name={infoExpanded ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      rawColor={colors.textSecondary}
                    />
                  </Pressable>
                )}
              </View>

              <AppText style={styles.rfqTitle}>
                {rfq.rfq_title || `Collective RFQ ${rfq.collective_rfq_number}`}
              </AppText>

              {isView || infoExpanded ? (
                <View style={styles.metaGrid}>
                  <View style={styles.metaCell}>
                    <AppText style={styles.metaLabel}>RFQ Date</AppText>
                    <AppText style={styles.metaVal}>
                      {rfq.rfq_date_formatted || '-'}
                    </AppText>
                  </View>
                  <View style={styles.metaCell}>
                    <AppText style={styles.metaLabel}>Due Date</AppText>
                    <AppText
                      style={[
                        styles.metaVal,
                        rfq.quotation_deadline?.is_expired && styles.expiredVal,
                      ]}
                    >
                      {rfq.quotation_deadline?.formatted || '-'}
                    </AppText>
                  </View>
                  {isView ? (
                    <>
                      <View style={styles.metaCell}>
                        <AppText style={styles.metaLabel}>Payment</AppText>
                        <AppText style={styles.metaVal}>
                          {String(rfq.submission?.payment_term ?? '') === '1' &&
                          rfq.submission?.custom_payment_terms
                            ? rfq.submission.custom_payment_terms
                            : rfq.payment_term?.code || '-'}
                        </AppText>
                      </View>
                      <View style={styles.metaCell}>
                        <AppText style={styles.metaLabel}>Delivery</AppText>
                        <AppText style={styles.metaVal}>
                          {String(rfq.submission?.delivery_term ?? '') ===
                            '1' && rfq.submission?.custom_delivery_terms
                            ? rfq.submission.custom_delivery_terms
                            : rfq.delivery_term?.name || '-'}
                        </AppText>
                      </View>
                    </>
                  ) : null}
                </View>
              ) : null}

              {/* Apply / Edit Terms Acceptance */}
              {!isView ? (
                <View style={styles.termsSection}>
                  <AppDivider />
                  <View style={styles.termRow}>
                    <View style={styles.termInfo}>
                      <AppText style={styles.termLabel}>
                        Payment Terms <AppText style={styles.reqMark}>*</AppText>
                      </AppText>
                      <AppText style={styles.termValue}>
                        {rfq.payment_term?.description ||
                          rfq.payment_term?.code ||
                          'Not specified'}
                      </AppText>
                    </View>
                    <AppYesNoToggle
                      value={paymentAgreed}
                      onChange={setPaymentAgreed}
                      containerStyle={styles.termToggle}
                    />
                  </View>
                  {!paymentAgreed ? (
                    <AppInput
                      label="Proposed Payment Term"
                      required
                      value={customPaymentTerm}
                      onChangeText={(val) => {
                        setCustomPaymentTerm(val);
                        if (formErrors.customPaymentTerm) {
                          setFormErrors((prev) => ({
                            ...prev,
                            customPaymentTerm: undefined,
                          }));
                        }
                      }}
                      error={formErrors.customPaymentTerm}
                      placeholder="Enter your proposed payment term"
                    />
                  ) : null}

                  <View style={styles.termRow}>
                    <View style={styles.termInfo}>
                      <AppText style={styles.termLabel}>
                        Delivery Terms <AppText style={styles.reqMark}>*</AppText>
                      </AppText>
                      <AppText style={styles.termValue}>
                        {rfq.delivery_term?.name || 'Not specified'}
                      </AppText>
                    </View>
                    <AppYesNoToggle
                      value={deliveryAgreed}
                      onChange={setDeliveryAgreed}
                      containerStyle={styles.termToggle}
                    />
                  </View>
                  {!deliveryAgreed ? (
                    <AppInput
                      label="Proposed Delivery Period"
                      required
                      value={customDeliveryPeriod}
                      onChangeText={(val) => {
                        setCustomDeliveryPeriod(val);
                        if (formErrors.customDeliveryPeriod) {
                          setFormErrors((prev) => ({
                            ...prev,
                            customDeliveryPeriod: undefined,
                          }));
                        }
                      }}
                      error={formErrors.customDeliveryPeriod}
                      placeholder="Enter your proposed delivery period"
                    />
                  ) : null}
                </View>
              ) : null}
            </View>

            {/* General Attachments */}
            {rfq.admin_attachments.length > 0 ? (
              <View style={styles.sectionBlock}>
                <AppText style={styles.sectionHeader}>
                  General Attachments ({rfq.admin_attachments.length})
                </AppText>
                {rfq.admin_attachments.map((att, idx) => (
                  <View key={`${att.file_name}-${idx}`} style={styles.attachmentCard}>
                    <View style={styles.attIconBox}>
                      <AppIcon
                        name="document-text-outline"
                        size={20}
                        rawColor={colors.textSecondary}
                      />
                    </View>
                    <View style={styles.attTextCol}>
                      <AppText style={styles.attTitle} numberOfLines={1}>
                        {att.file_name}
                      </AppText>
                      <AppText style={styles.attDesc} numberOfLines={1}>
                        {att.description || 'Attached document for this RFQ'}
                      </AppText>
                    </View>
                    <Pressable
                      onPress={() =>
                        handleOpenAttachment(att.file_name, att.url)
                      }
                      style={styles.downloadBtn}
                    >
                      <AppIcon
                        name="eye-outline"
                        size={15}
                        rawColor={colors.textPrimary}
                      />
                      <AppText style={styles.downloadBtnText}>Preview</AppText>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}

            {/* Common Tax Toggle (Apply / Edit) */}
            {!isView && rfq.materials.length > 1 ? (
              <View style={styles.commonTaxCard}>
                <AppCheckbox
                  checked={commonTax}
                  onChange={handleToggleCommonTax}
                  label="Apply same GST & tax across all items"
                />
              </View>
            ) : null}

            {/* Materials & Quotation Section */}
            <View style={styles.sectionBlock}>
              <AppText style={styles.sectionHeader}>
                Material & Quotation Details ({rfq.materials.length}{' '}
                {rfq.materials.length === 1 ? 'Item' : 'Items'})
              </AppText>
              <View style={styles.materialsStack}>
                {rfq.materials.map((item) => {
                  const draft =
                    drafts[item.id] ?? createInitialDraft(item, rfq.submission);
                  const itemAttachments = rfq.vendor_attachments.filter(
                    (att) =>
                      (att.rfq_vendor_material_detail_id &&
                        item.submitted_data?.id ===
                          att.rfq_vendor_material_detail_id) ||
                      (att.material_id && att.material_id === item.material_id)
                  );
                  return (
                    <RfqMaterialCard
                      key={item.id}
                      item={item}
                      mode={mode}
                      draft={draft}
                      gsts={rfq.gsts}
                      currencies={rfq.currencies ?? []}
                      selectedCurrency={selectedCurrency}
                      currencySymbol={currencySymbol}
                      errors={formErrors.materials[item.id]}
                      existingAttachments={itemAttachments}
                      onChangeCurrency={setSelectedCurrency}
                      onChangeDraft={(patch) => handleUpdateDraft(item.id, patch)}
                      onOpenRfqSpec={setSpecItem}
                      onOpenQuotationSpec={setQuotSpecItem}
                      onPreviewAttachment={handleOpenAttachment}
                    />
                  );
                })}
              </View>
            </View>

            {/* Supplier Contact Person (Apply / Edit) */}
            {!isView ? (
              <View style={styles.sectionBlock}>
                <AppText style={styles.sectionHeader}>
                  Supplier Contact Person
                </AppText>
                <View style={styles.infoCard}>
                  <AppInput
                    label="Name"
                    required
                    value={contactName}
                    onChangeText={(val) => {
                      setContactName(val);
                      if (formErrors.contactName) {
                        setFormErrors((prev) => ({
                          ...prev,
                          contactName: undefined,
                        }));
                      }
                    }}
                    error={formErrors.contactName}
                    placeholder="Contact person name"
                    maxLength={30}
                  />
                  <AppInput
                    label="Contact"
                    required
                    value={contactPhone}
                    onChangeText={(val) => {
                      setContactPhone(val);
                      if (formErrors.contactPhone) {
                        setFormErrors((prev) => ({
                          ...prev,
                          contactPhone: undefined,
                        }));
                      }
                    }}
                    error={formErrors.contactPhone}
                    placeholder="10-digit mobile number"
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                  <AppInput
                    label="Email-Id"
                    required
                    value={contactEmail}
                    onChangeText={(val) => {
                      setContactEmail(val);
                      if (formErrors.contactEmail) {
                        setFormErrors((prev) => ({
                          ...prev,
                          contactEmail: undefined,
                        }));
                      }
                    }}
                    error={formErrors.contactEmail}
                    placeholder="Email address"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>
            ) : null}

            {/* Plant Details */}
            {rfq.plant ? (
              <View style={styles.sectionBlock}>
                <AppText style={styles.sectionHeader}>Plant Details</AppText>
                <View style={styles.infoCard}>
                  <View style={styles.kvRow}>
                    <AppText style={styles.kvKey}>Plant Name</AppText>
                    <AppText style={styles.kvVal}>{rfq.plant.plant_name}</AppText>
                  </View>
                  {rfq.plant.plant_code ? (
                    <View style={styles.kvRow}>
                      <AppText style={styles.kvKey}>Plant Code</AppText>
                      <AppText style={styles.kvVal}>{rfq.plant.plant_code}</AppText>
                    </View>
                  ) : null}
                  <View style={styles.kvRow}>
                    <AppText style={styles.kvKey}>Plant City</AppText>
                    <AppText style={styles.kvVal}>{rfq.plant.city || '-'}</AppText>
                  </View>
                  <View style={styles.kvRow}>
                    <AppText style={styles.kvKey}>Plant State</AppText>
                    <AppText style={styles.kvVal}>{rfq.plant.state || '-'}</AppText>
                  </View>
                </View>
              </View>
            ) : null}

            {/* Commercial & Technical Contacts */}
            <View style={styles.sectionBlock}>
              <AppText style={styles.sectionHeader}>Buyer Contacts</AppText>
              <View style={styles.infoCard}>
                <AppText style={styles.subCardTitle}>Commercial Contact</AppText>
                <View style={styles.kvRow}>
                  <AppText style={styles.kvKey}>Name</AppText>
                  <AppText style={styles.kvVal}>{rfq.commercial_contact.name}</AppText>
                </View>
                <View style={styles.kvRow}>
                  <AppText style={styles.kvKey}>Mobile</AppText>
                  <AppText style={styles.kvVal}>{rfq.commercial_contact.mobile}</AppText>
                </View>
                <View style={styles.kvRow}>
                  <AppText style={styles.kvKey}>Email</AppText>
                  <AppText style={styles.kvVal}>{rfq.commercial_contact.email}</AppText>
                </View>
                <View style={styles.kvRow}>
                  <AppText style={styles.kvKey}>Telephone</AppText>
                  <AppText style={styles.kvVal}>{rfq.commercial_contact.extension_number}</AppText>
                </View>

                {/* 
                <AppDivider style={{ marginVertical: spacing.xs }} />

                <AppText style={styles.subCardTitle}>Technical Contact</AppText>
                <View style={styles.kvRow}>
                  <AppText style={styles.kvKey}>Name</AppText>
                  <AppText style={styles.kvVal}>{rfq.technical_contact.name}</AppText>
                </View>
                <View style={styles.kvRow}>
                  <AppText style={styles.kvKey}>Mobile</AppText>
                  <AppText style={styles.kvVal}>{rfq.technical_contact.mobile}</AppText>
                </View>
                <View style={styles.kvRow}>
                  <AppText style={styles.kvKey}>Email</AppText>
                  <AppText style={styles.kvVal}>{rfq.technical_contact.email}</AppText>
                </View>
                <View style={styles.kvRow}>
                  <AppText style={styles.kvKey}>Telephone</AppText>
                  <AppText style={styles.kvVal}>{rfq.technical_contact.extension_number}</AppText>
                </View>
                */}
              </View>
            </View>
          </ScrollView>

          {/* Sticky Bottom Action Bar */}
          {!isView ? (
            <View style={styles.stickyFooter}>
              <View style={styles.totalCol}>
                <AppText style={styles.totalLabel}>
                  Total Amount ({selectedCurrency})
                </AppText>
                <AppText style={styles.totalAmount}>
                  {formatCurrency(grandTotal, currencySymbol)}
                </AppText>
              </View>
              <View style={styles.footerActions}>
                <AppButton
                  title="Preview"
                  variant="outline"
                  fullWidth={false}
                  onPress={() => setPreviewVisible(true)}
                  style={styles.previewBtn}
                />
                <AppButton
                  title="Submit"
                  fullWidth={false}
                  onPress={handleSubmitPress}
                  style={styles.submitBtn}
                />
              </View>
            </View>
          ) : null}
        </KeyboardAvoidingView>
      )}

      {/* Sub-Modals */}
      {rfq ? (
        <>
          <InstructionModal
            visible={instructionVisible}
            instruction={rfq.instruction}
            rfqNumber={rfq.collective_rfq_number}
            onClose={() => setInstructionVisible(false)}
          />
          <RfqSpecModal
            visible={Boolean(specItem)}
            item={specItem}
            onClose={() => setSpecItem(null)}
          />
          <QuotationSpecModal
            visible={Boolean(quotSpecItem)}
            item={quotSpecItem}
            makeDetails={quotSpecItem ? drafts[quotSpecItem.id]?.makeDetails ?? '' : ''}
            quotationSpecs={
              quotSpecItem ? drafts[quotSpecItem.id]?.quotationSpecs ?? '' : ''
            }
            readOnly={isView}
            onSave={(makeDetails, quotationSpecs) => {
              if (quotSpecItem) {
                handleUpdateDraft(quotSpecItem.id, {
                  makeDetails,
                  quotationSpecs,
                });
              }
            }}
            onClose={() => setQuotSpecItem(null)}
          />
          <PrintPreviewModal
            visible={previewVisible}
            rfq={rfq}
            vendorName={defaultVendorName}
            drafts={drafts}
            currencyCode={selectedCurrency}
            currencySymbol={currencySymbol}
            paymentTermsLabel={
              paymentAgreed
                ? rfq.payment_term?.description || rfq.payment_term?.code || '-'
                : customPaymentTerm || 'Custom (not specified)'
            }
            deliveryTermsLabel={
              deliveryAgreed
                ? rfq.delivery_term?.name || '-'
                : customDeliveryPeriod || 'Custom (not specified)'
            }
            supplierContact={{
              name: contactName,
              contact: contactPhone,
              email: contactEmail,
            }}
            grandTotal={grandTotal}
            onClose={() => setPreviewVisible(false)}
          />
          <AttachmentPreviewModal
            visible={Boolean(previewAttachment)}
            fileName={previewAttachment?.fileName ?? ''}
            url={previewAttachment?.url ?? null}
            onClose={() => setPreviewAttachment(null)}
          />
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  flex1: {
    flex: 1,
  },
  topBar: {
    height: 52,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  instructionsLink: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  errorCard: {
    width: '100%',
    gap: spacing.sm,
    alignItems: 'center',
  },
  stateSub: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  subHeaderStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  appliedByText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  countdownPill: {
    backgroundColor: colors.warningLight,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countdownPillExpired: {
    backgroundColor: colors.errorLight,
  },
  countdownText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.warning,
    fontVariant: ['tabular-nums'],
  },
  countdownTextExpired: {
    color: colors.error,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderLeftWidth: 3,
    padding: spacing.md,
    gap: spacing.sm,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typePill: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  typePillText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  statusBadge: {
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  collapseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  collapseText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  rfqTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 22,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.sm,
    columnGap: spacing.md,
    paddingTop: 4,
  },
  metaCell: {
    width: '47%',
    gap: 2,
  },
  metaLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  metaVal: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  expiredVal: {
    color: colors.error,
  },
  termsSection: {
    gap: spacing.sm,
    paddingTop: 4,
  },
  termRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  termInfo: {
    flex: 1,
    gap: 2,
  },
  termToggle: {
    width: 112,
  },
  termLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  reqMark: {
    color: colors.error,
    fontSize: 12,
  },
  termValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  sectionBlock: {
    gap: spacing.xs,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  attachmentCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  attIconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attTextCol: {
    flex: 1,
    gap: 2,
  },
  attTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  attDesc: {
    fontSize: 12,
    color: colors.textMuted,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.surface,
  },
  downloadBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  commonTaxCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.md,
  },
  materialsStack: {
    gap: spacing.sm,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.md,
    gap: spacing.sm,
  },
  subCardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  kvKey: {
    fontSize: 12,
    color: colors.textMuted,
  },
  kvVal: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  stickyFooter: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  totalCol: {
    flex: 1,
    gap: 1,
  },
  totalLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  totalAmount: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  footerActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  previewBtn: {
    paddingHorizontal: 14,
  },
  submitBtn: {
    paddingHorizontal: 18,
  },
});
