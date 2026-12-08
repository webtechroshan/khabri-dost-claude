import { describe, expect, it } from 'vitest';
import { dayKeysBetween, istDayKey, istMonthKey, istToday, lastDayKeys, prevMonthKey, sumRanks } from '../../src/utils/viewStats';

describe('view stats keys (India time)', () => {
  it('rolls the day over at midnight IST, not UTC', () => {
    expect(istDayKey(Date.parse('2026-12-07T18:29:00Z'))).toBe(20261207);
    expect(istDayKey(Date.parse('2026-12-07T18:31:00Z'))).toBe(20261208);
    expect(istMonthKey(Date.parse('2026-12-31T19:00:00Z'))).toBe(202701);
  });
  it('lists the last days and the previous month', () => {
    expect(lastDayKeys(3, Date.parse('2026-03-01T06:00:00Z'))).toEqual([20260301, 20260228, 20260227]);
    expect(prevMonthKey(Date.parse('2026-01-10T06:00:00Z'))).toBe(202512);
    expect(prevMonthKey(Date.parse('2026-12-10T06:00:00Z'))).toBe(202611);
  });
  it('adds per-day rows into one ranking', () => {
    expect(sumRanks([{ articleId: 'a', n: 2 }, { articleId: 'b', n: 5 }, { articleId: 'a', n: 4 }, { articleId: '', n: 9 }])).toEqual([
      { articleId: 'a', n: 6 },
      { articleId: 'b', n: 5 },
    ]);
  });
});

describe('custom date range', () => {
  it('lists the days in order, either way round, capped at 31', () => {
    expect(dayKeysBetween('2026-02-27', '2026-03-02')).toEqual([20260227, 20260228, 20260301, 20260302]);
    expect(dayKeysBetween('2026-03-02', '2026-02-27')).toHaveLength(4);
    expect(dayKeysBetween('2026-01-01', '2026-12-31')).toHaveLength(31);
    expect(dayKeysBetween('bad', '2026-01-01')).toEqual([]);
    expect(istToday(Date.parse('2026-12-07T19:00:00Z'))).toBe('2026-12-08');
  });
});
