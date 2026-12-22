import React from 'react';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';

import { AppInput, AppInputProps } from '@/components/ui';

export interface FormFieldProps<T extends FieldValues>
  extends Omit<AppInputProps, 'value' | 'onChangeText' | 'onBlur' | 'error'> {
  control: Control<T>;
  name: Path<T>;
  transformText?: (text: string) => string;
}

export function FormField<T extends FieldValues>({
  control,
  name,
  transformText,
  ...inputProps
}: FormFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <AppInput
          value={typeof value === 'string' ? value : value == null ? '' : String(value)}
          onChangeText={(text) => onChange(transformText ? transformText(text) : text)}
          onBlur={onBlur}
          error={error?.message}
          {...inputProps}
        />
      )}
    />
  );
}
