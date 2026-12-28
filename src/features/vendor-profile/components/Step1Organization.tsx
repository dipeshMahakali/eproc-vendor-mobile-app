import React, { useMemo, useState } from 'react';
import { Control, Controller, UseFormSetValue, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormField } from '@/components/forms';
import {
  AppCard,
  AppFilePicker,
  AppSelect,
  AppText,
  PaginatedSelect,
  SelectOption,
} from '@/components/ui';
import { spacing } from '@/theme';

import { useStatesInfiniteQuery } from '../hooks/useVendorProfile';
import type {
  ProfileLookupsResponse,
  VendorDocumentsMap,
  VendorProfileFormValues,
} from '../types/vendor-profile.types';
import { normalizeLookupOptions } from '../types/vendor-profile.types';

export interface Step1OrganizationProps {
  control: Control<VendorProfileFormValues>;
  setValue: UseFormSetValue<VendorProfileFormValues>;
  lookups?: ProfileLookupsResponse;
  existingDocs: VendorDocumentsMap;
  readOnly: boolean;
}

export function Step1Organization({
  control,
  setValue,
  lookups,
  existingDocs,
  readOnly,
}: Step1OrganizationProps) {
  const [stateSearch, setStateSearch] = useState('');
  const countryId = useWatch({ control, name: 'country_id' });
  const stateName = useWatch({ control, name: 'state_name' });
  const orgType = useWatch({ control, name: 'type_of_organization' });

  const yearOptions = useMemo<SelectOption[]>(() => {
    const currentYear = new Date().getFullYear();
    const list: SelectOption[] = [];
    for (let y = currentYear; y >= 1900; y -= 1) {
      list.push({ label: String(y), value: String(y) });
    }
    return list;
  }, []);

  const orgTypeOptions = useMemo(
    () => normalizeLookupOptions(lookups?.organization_types),
    [lookups?.organization_types]
  );

  const countryOptions = useMemo(
    () => normalizeLookupOptions(lookups?.countries),
    [lookups?.countries]
  );

  const statesQuery = useStatesInfiniteQuery(countryId, stateSearch);
  const stateOptions = useMemo<SelectOption[]>(() => {
    const pages = statesQuery.data?.pages ?? [];
    const seen = new Set<string>();
    const options: SelectOption[] = [];
    for (const page of pages) {
      const list = page.items ?? page.data ?? [];
      for (const item of list) {
        const val = String(item.id);
        if (!seen.has(val)) {
          seen.add(val);
          options.push({ value: val, label: item.name });
        }
      }
    }
    return options;
  }, [statesQuery.data]);

  return (
    <AppCard style={styles.card}>
      <AppText variant="h3" color="textPrimary">
        Organization Details
      </AppText>
      <AppText variant="caption" color="textMuted" style={styles.subtitle}>
        Enter your registered company, tax, and office address details.
      </AppText>

      <View style={styles.fields}>
        <FormField
          control={control}
          name="name"
          label="Vendor / Company Name"
          placeholder="Enter registered company name"
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="vendorcode"
          label="Vendor Code"
          placeholder="Vendor code"
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="mobile"
          label="Mobile Number"
          placeholder="10-digit mobile number"
          keyboardType="phone-pad"
          maxLength={10}
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="email"
          label="Email Address"
          placeholder="vendor@company.com"
          keyboardType="email-address"
          autoCapitalize="none"
          required
          readOnly={readOnly}
        />

        <Controller
          control={control}
          name="establishment_year"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <AppSelect
              label="Establishment Year"
              placeholder="Select year"
              required
              value={value}
              options={yearOptions}
              onChange={onChange}
              error={error?.message}
              readOnly={readOnly}
              searchable
              searchPlaceholder="Search year..."
            />
          )}
        />

        <Controller
          control={control}
          name="type_of_organization"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <AppSelect
              label="Type of Organization"
              placeholder="Select organization type"
              required
              value={value}
              options={orgTypeOptions}
              onChange={onChange}
              error={error?.message}
              readOnly={readOnly}
            />
          )}
        />

        <FormField
          control={control}
          name="pan_number"
          label="PAN Number"
          placeholder="ABCDE1234F"
          autoCapitalize="characters"
          maxLength={10}
          transformText={(text) => text.toUpperCase()}
          required
          readOnly={readOnly}
        />

        <Controller
          control={control}
          name="pan_card"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <AppFilePicker
              label="PAN Card"
              value={value}
              existingUrl={existingDocs.pan_card}
              onChange={onChange}
              error={error?.message}
              readOnly={readOnly}
            />
          )}
        />

        <FormField
          control={control}
          name="gst_number"
          label="GST Number"
          placeholder="24ABCDE1234F1Z5"
          autoCapitalize="characters"
          maxLength={15}
          transformText={(text) => text.toUpperCase()}
          readOnly={readOnly}
        />

        <Controller
          control={control}
          name="gst_certificate"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <AppFilePicker
              label="GST Certificate"
              value={value}
              existingUrl={existingDocs.gst_certificate}
              onChange={onChange}
              error={error?.message}
              readOnly={readOnly}
            />
          )}
        />

        <FormField
          control={control}
          name="product_details"
          label="Product Details"
          placeholder="Describe products or services"
          multiline
          numberOfLines={3}
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="material_supplier_id"
          label="Material Supplier / Services"
          placeholder="Enter material supplier or service category"
          required
          readOnly={readOnly}
        />

        {orgType === 'pvtltd' ? (
          <FormField
            control={control}
            name="cin_number"
            label="CIN Number"
            placeholder="Optional CIN number"
            autoCapitalize="characters"
            readOnly={readOnly}
          />
        ) : null}

        {orgType === 'partnershipfirm' ? (
          <>
            <Controller
              control={control}
              name="deed"
              render={({ field: { value, onChange }, fieldState: { error } }) => (
                <AppFilePicker
                  label="Partnership Deed"
                  value={value}
                  existingUrl={existingDocs.deed}
                  onChange={onChange}
                  error={error?.message}
                  readOnly={readOnly}
                />
              )}
            />

            <FormField
              control={control}
              name="partner_address"
              label="Partner Address"
              placeholder="Optional partner address"
              multiline
              numberOfLines={2}
              readOnly={readOnly}
            />
          </>
        ) : null}

        <FormField
          control={control}
          name="address"
          label="Office Address"
          placeholder="Enter registered office address"
          multiline
          numberOfLines={3}
          required
          readOnly={readOnly}
        />

        <Controller
          control={control}
          name="country_id"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <AppSelect
              label="Country"
              placeholder="Select country"
              required
              value={value}
              options={countryOptions}
              onChange={(nextCountry) => {
                if (nextCountry !== value) {
                  onChange(nextCountry);
                  setValue('state_id', '');
                  setValue('state_name', '');
                  setStateSearch('');
                }
              }}
              error={error?.message}
              readOnly={readOnly}
              searchable
              searchPlaceholder="Search country..."
            />
          )}
        />

        <Controller
          control={control}
          name="state_id"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <PaginatedSelect
              label="State"
              placeholder={countryId ? 'Select state' : 'Select country first'}
              required
              value={value}
              selectedLabel={stateName}
              options={stateOptions}
              onChange={(opt) => {
                onChange(opt.value);
                setValue('state_name', opt.label);
              }}
              searchQuery={stateSearch}
              onSearchChange={setStateSearch}
              onLoadMore={() => {
                if (statesQuery.hasNextPage) {
                  void statesQuery.fetchNextPage();
                }
              }}
              hasMore={Boolean(statesQuery.hasNextPage)}
              isLoading={statesQuery.isLoading}
              isFetchingMore={statesQuery.isFetchingNextPage}
              error={error?.message}
              disabled={!countryId}
              readOnly={readOnly}
              searchPlaceholder="Search state..."
            />
          )}
        />

        <FormField
          control={control}
          name="district"
          label="District"
          placeholder="Enter district"
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="city"
          label="City"
          placeholder="Enter city"
          required
          readOnly={readOnly}
        />

        <FormField
          control={control}
          name="postal_code"
          label="Postal Code"
          placeholder="Enter postal code"
          maxLength={10}
          required
          readOnly={readOnly}
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  fields: {
    gap: spacing.md,
  },
});
