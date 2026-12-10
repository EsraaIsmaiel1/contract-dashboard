import { describe, expect, it } from 'vitest';
import { formatDate } from './formatDate';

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
