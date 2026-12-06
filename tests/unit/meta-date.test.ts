import { describe, expect, it } from 'vitest';
import { metaDate } from '../../src/components/site/format';

describe('metaDate', () => {
  // 14:33 UTC = 8:03 PM in India
  const iso = '2026-12-06T14:33:00Z';
  it('formats English in IST', () => {
    expect(metaDate(iso, 'en')).toBe('Dec 06, 2026 8:03 PM IST');
  });
  it('formats Hindi in IST', () => {
    const s = metaDate(iso, 'hi');
    expect(s).toContain('दिसंबर 2026');
    expect(s).toMatch(/8:03/);
    expect(s.endsWith(' IST')).toBe(true);
  });
  it('returns empty for a bad date', () => {
    expect(metaDate(undefined)).toBe('');
    expect(metaDate('nope', 'en')).toBe('');
  });
});
