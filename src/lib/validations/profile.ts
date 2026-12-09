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

export const PREFERENCE_OPTIONS = {
  theme: ['light', 'dark', 'system'],
  language: ['en', 'es', 'fr', 'de'],
  dateFormat: ['mdy', 'dmy', 'ymd'],
  currency: ['usd', 'eur', 'gbp', 'jpy'],
  timezone: ['pst', 'mst', 'cst', 'est'],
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
  timezone: z.enum(PREFERENCE_OPTIONS.timezone).optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
export type PreferencesUpdate = z.infer<typeof preferencesUpdateSchema>;
