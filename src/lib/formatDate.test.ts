import { describe, expect, it } from 'vitest';
import { formatDate, resolveTimeZone } from './formatDate';

// Noon UTC so the calendar day is the same in every test timezone.
const d = '2026-01-05T12:00:00.000Z';

describe('formatDate', () => {
  it('defaults to month-day-year', () => {
    expect(formatDate(d)).toBe('Jan 5, 2026');
  });
  it('follows the dmy preference', () => {
    expect(formatDate(d, 'dmy')).toBe('5 Jan 2026');
  });
  it('follows the ymd preference', () => {
    expect(formatDate(d, 'ymd')).toBe('2026-01-05');
  });
});

describe('formatDate timezones', () => {
  // 02:00 UTC on Jan 5 is still Jan 4 in Los Angeles.
  const early = '2026-01-05T02:00:00.000Z';
  it('formats in the given timezone', () => {
    expect(formatDate(early, 'ymd', 'America/Los_Angeles')).toBe('2026-01-04');
    expect(formatDate(early, 'ymd', 'Africa/Cairo')).toBe('2026-01-05');
  });
  it('keeps calendar dates on their day when formatted in UTC', () => {
    expect(formatDate('2026-01-05T00:00:00.000Z', 'mdy', 'UTC')).toBe('Jan 5, 2026');
  });
});

describe('resolveTimeZone', () => {
  it('maps auto and empty to the device timezone', () => {
    expect(resolveTimeZone('auto')).toBeUndefined();
    expect(resolveTimeZone(undefined)).toBeUndefined();
    expect(resolveTimeZone('Africa/Cairo')).toBe('Africa/Cairo');
  });
});
