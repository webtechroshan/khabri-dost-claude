import { describe, it, expect } from 'vitest';
import { isBreakingNow } from '../../src/utils/breaking';
import { themeOf } from '../../src/utils/themeOptions';

describe('breaking tag', () => {
  const now = Date.parse('2026-12-07T12:00:00Z');
  const story = { isBreaking: true, publishedAt: '2026-12-07T05:00:00Z', createdAt: '2026-12-07T04:00:00Z' };

  it('stays until staff untick it when no end time is set', () => {
    expect(isBreakingNow(story, 0, now)).toBe(true);
    expect(isBreakingNow({ ...story, isBreaking: false }, 0, now)).toBe(false);
  });

  it('ends the chosen number of hours after publishing', () => {
    expect(isBreakingNow(story, 12, now)).toBe(true);
    expect(isBreakingNow(story, 6, now)).toBe(false);
  });

  it('defaults keep today’s look; stored values are clamped to the form', () => {
    const th = themeOf({ themeOptions: { breakingHours: '999', breakingLabel: '  ' } });
    expect(th.breakingHours).toBe('0');
    expect(th.breakingLabel).toBe('ब्रेकिंग');
    expect(th.staffLink).toBe(true);
    expect(th.nfSearch).toBe(true);
    expect(th.toc).toBe(false);
  });
});
