import type { Preferences } from '@/lib/queries/profile';

const LOCALES = { mdy: 'en-US', dmy: 'en-GB' } as const;

/** Formats a date by the user's dateFormat preference: Jan 5, 2026 / 5 Jan 2026 / 2026-01-05. */
export function formatDate(value: string | Date, dateFormat: Preferences['dateFormat'] = 'mdy') {
  const date = new Date(value);
  if (dateFormat === 'ymd') {
    return new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  }
  return date.toLocaleDateString(LOCALES[dateFormat], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
