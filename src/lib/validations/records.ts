import { z } from 'zod';

// Request bodies for contracts and clients. Each message is shown to the user as is.
const text = (label: string) =>
  z.string(`${label} is required`).trim().min(1, `${label} is required`);

const status = <const T extends [string, ...string[]]>(values: T) =>
  z
    .string('Invalid status')
    .transform((v) => v.toUpperCase())
    .pipe(z.enum(values, 'Invalid status'));

// The forms send YYYY-MM-DD.
const date = (label: string) =>
  z.iso.date(`${label} must be a valid date`).transform((v) => new Date(v));

const contractFields = z.object({
  clientId: text('Client'),
  value: z.number('Value must be a number').positive('Value must be more than 0'),
  status: status(['APPROVED', 'PENDING', 'REJECTED', 'DRAFT']),
  startDate: date('Start date'),
  endDate: date('End date'),
  description: text('Description'),
});

export const contractCreateSchema = contractFields.partial({ status: true });
export const contractUpdateSchema = contractFields.partial();

export function dateOrderError(startDate: Date, endDate: Date) {
  return endDate < startDate ? 'End date cannot be before the start date' : null;
}

const clientFields = z.object({
  name: text('Company name'),
  contactName: text('Contact name'),
  email: z.string('Email is required').trim().pipe(z.email('Enter a valid email address')),
  phone: text('Phone'),
  industry: text('Industry'),
  status: status(['ACTIVE', 'INACTIVE']),
  address: text('Address'),
  // http(s) only: the value becomes a link.
  website: z
    .string()
    .refine(
      (v) => v === '' || z.url({ protocol: /^https?$/ }).safeParse(v).success,
      'Website must start with http:// or https://',
    )
    .transform((v) => v || null),
});

export const clientCreateSchema = clientFields.partial({ status: true, website: true });
export const clientUpdateSchema = clientFields.partial();
