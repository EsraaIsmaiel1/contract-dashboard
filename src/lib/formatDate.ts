import type { Preferences } from '@/lib/queries/profile';

const LOCALES = { mdy: 'en-US', dmy: 'en-GB' } as const;

/** 'auto' (the default) means the device's own timezone. */
export function resolveTimeZone(timezone?: string) {
  return timezone && timezone !== 'auto' ? timezone : undefined;
}

/**
 * Formats a date by the user's dateFormat preference: Jan 5, 2026 / 5 Jan 2026 / 2026-01-05.
 * Pass timeZone 'UTC' for calendar dates (contract start/end), which are stored as midnight UTC.
 */
export function formatDate(
  value: string | Date,
  dateFormat: Preferences['dateFormat'] = 'mdy',
  timeZone?: string,
) {
  const date = new Date(value);
  if (dateFormat === 'ymd') {
    return new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone,
    }).format(date);
  }
  return date.toLocaleDateString(LOCALES[dateFormat], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone,
  });
}

/** Select options: 'auto' first, then every IANA zone the browser knows, labelled with its current UTC offset. */
export function timeZoneOptions(now = new Date()): Record<string, string> {
  const device = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const options: Record<string, string> = { auto: `Automatic (this device: ${device})` };
  for (const zone of Intl.supportedValuesOf('timeZone')) {
    const offset = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' })
      .formatToParts(now)
      .find((p) => p.type === 'timeZoneName')?.value;
    options[zone] = `${zone.replaceAll('_', ' ')} (${offset})`;
  }
  return options;
}
