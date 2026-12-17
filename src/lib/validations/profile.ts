import { z } from 'zod';

// Empty optional text fields are stored as null.
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null)
    .nullable()
    .optional();

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100).optional(),
  email: z.email('Enter a valid email address').optional(),
  phone: optionalText(40),
  location: optionalText(100),
  bio: optionalText(500),
});

/** 'auto' (the device's timezone) or any IANA zone the runtime knows, e.g. Africa/Cairo. */
export function isValidTimeZone(value: string) {
  if (value === 'auto') return true;
  // ICU also accepts legacy aliases ('est' becomes America/Panama), so require a canonical name.
  if (Intl.supportedValuesOf('timeZone').includes(value)) return true;
  try {
    return (
      new Intl.DateTimeFormat('en-US', { timeZone: value }).resolvedOptions().timeZone === value
    );
  } catch {
    return false;
  }
}

export const PREFERENCE_OPTIONS = {
  theme: ['light', 'dark', 'system'],
  language: ['en', 'es', 'fr', 'de'],
  dateFormat: ['mdy', 'dmy', 'ymd'],
  currency: ['usd', 'eur', 'gbp', 'jpy'],
} as const;

export const preferencesUpdateSchema = z.object({
  emailNotifications: z.boolean().optional(),
  pushNotifications: z.boolean().optional(),
  contractUpdates: z.boolean().optional(),
  weeklyReport: z.boolean().optional(),
  theme: z.enum(PREFERENCE_OPTIONS.theme).optional(),
  language: z.enum(PREFERENCE_OPTIONS.language).optional(),
  dateFormat: z.enum(PREFERENCE_OPTIONS.dateFormat).optional(),
  currency: z.enum(PREFERENCE_OPTIONS.currency).optional(),
  timezone: z.string().refine(isValidTimeZone, 'Unknown timezone').optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
export type PreferencesUpdate = z.infer<typeof preferencesUpdateSchema>;
