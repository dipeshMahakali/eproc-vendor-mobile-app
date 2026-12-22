import { z } from 'zod';

export const credentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .email('Enter a valid email address.'),
  password: z
    .string()
    .min(1, 'Password is required.'),
  acceptTerms: z
    .boolean()
    .refine((value) => value === true, {
      message: 'You must agree to the Terms & Conditions.',
    }),
});

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const STRONG_PASSWORD_MESSAGE =
  'Password must be at least 8 characters and include uppercase, lowercase, number and special character.';

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(255, 'Full name is too long.'),
    contact_number: z
      .string()
      .trim()
      .regex(/^\d{10}$/, 'Contact number must be 10 digits.'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required.')
      .email('Enter a valid email address.'),
    password: z
      .string()
      .regex(STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE),
    password_confirmation: z
      .string()
      .min(1, 'Please confirm your password.'),
    acceptTerms: z
      .boolean()
      .refine((value) => value === true, {
        message: 'You must agree to the Terms & Conditions.',
      }),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Passwords do not match.',
    path: ['password_confirmation'],
  });

export const otpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit verification code.'),
});

export const RESET_PASSWORD_SPECIAL_CHARS = '@$!%*#?&';
const RESET_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&]).{8,}$/;

export const RESET_PASSWORD_MESSAGE =
  'Password must be at least 8 characters and include uppercase, lowercase, number, and one of @$!%*#?&.';

export interface PasswordRuleCheck {
  key: 'minLength' | 'lowercase' | 'uppercase' | 'number' | 'special';
  label: string;
  met: boolean;
}

export function getResetPasswordRuleChecks(password: string): PasswordRuleCheck[] {
  return [
    {
      key: 'minLength',
      label: 'At least 8 characters',
      met: password.length >= 8,
    },
    {
      key: 'lowercase',
      label: 'At least 1 lowercase letter (a-z)',
      met: /[a-z]/.test(password),
    },
    {
      key: 'uppercase',
      label: 'At least 1 uppercase letter (A-Z)',
      met: /[A-Z]/.test(password),
    },
    {
      key: 'number',
      label: 'At least 1 number (0-9)',
      met: /\d/.test(password),
    },
    {
      key: 'special',
      label: `At least 1 special character (${RESET_PASSWORD_SPECIAL_CHARS})`,
      met: /[@$!%*#?&]/.test(password),
    },
  ];
}

export const forgotPasswordStep1Schema = z.object({
  login: z
    .string()
    .trim()
    .min(1, 'Email, username, or vendor code is required.'),
  vendor_code: z.string().trim(),
  new_email: z.string().trim(),
});

export const resetPasswordStep3Schema = z
  .object({
    password: z
      .string()
      .regex(RESET_PASSWORD_REGEX, RESET_PASSWORD_MESSAGE),
    password_confirmation: z
      .string()
      .min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Passwords do not match.',
    path: ['password_confirmation'],
  });

export const resetSessionSchema = z.object({
  login: z
    .string()
    .trim()
    .min(1, 'Email, username, or vendor code is required.'),
  password: z
    .string()
    .min(1, 'Current password is required.'),
});

export type CredentialsSchemaValues = z.infer<typeof credentialsSchema>;
export type RegisterSchemaValues = z.infer<typeof registerSchema>;
export type OtpSchemaValues = z.infer<typeof otpSchema>;
export type ForgotPasswordStep1SchemaValues = z.infer<typeof forgotPasswordStep1Schema>;
export type ResetPasswordStep3SchemaValues = z.infer<typeof resetPasswordStep3Schema>;
export type ResetSessionSchemaValues = z.infer<typeof resetSessionSchema>;
