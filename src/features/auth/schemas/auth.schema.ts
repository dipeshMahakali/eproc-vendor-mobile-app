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

export type CredentialsSchemaValues = z.infer<typeof credentialsSchema>;
export type RegisterSchemaValues = z.infer<typeof registerSchema>;
export type OtpSchemaValues = z.infer<typeof otpSchema>;
