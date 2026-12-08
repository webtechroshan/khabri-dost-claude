import { describe, expect, it } from 'vitest';
import { indiaDateTime } from '../../src/components/site/SiteHeader';

describe('top strip date and time', () => {
  const d = new Date('2026-12-08T20:33:15Z'); // 2:03 am on 9 December in India
  it('uses India time and the chosen formats', () => {
    expect(indiaDateTime(d, 'short', null)).toBe('09/12/2026');
    expect(indiaDateTime(d, 'short', '24')).toBe('09/12/2026 · 02:03 IST');
    expect(indiaDateTime(d, 'en', '12')).toMatch(/^Wednesday, 9 December 2026 · 2:03 am IST$/);
    expect(indiaDateTime(d, 'bogus', '12s')).toMatch(/2:03:15 am IST$/);
  });
});
