/**
 * Day and month keys for view counts, in India time (UTC+5:30), matching viewKey() in firestore.rules.
 * Day 20261208, month 202612.
 */
const IST_MS = 330 * 60_000;
const DAY_MS = 86_400_000;

const ist = (ms: number) => new Date(ms + IST_MS);
export const istDayKey = (ms = Date.now()): number => {
  const d = ist(ms);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
};
export const istMonthKey = (ms = Date.now()): number => {
  const d = ist(ms);
  return d.getUTCFullYear() * 100 + d.getUTCMonth() + 1;
};
/** The last `n` India days, today first. */
export const lastDayKeys = (n: number, ms = Date.now()): number[] => Array.from({ length: n }, (_, i) => istDayKey(ms - i * DAY_MS));
/** Last month's key (202611 when this month is 202612). */
export const prevMonthKey = (ms = Date.now()): number => {
  const k = istMonthKey(ms);
  return k % 100 === 1 ? (Math.floor(k / 100) - 1) * 100 + 12 : k - 1;
};

export type RankPeriod = 'today' | 'yesterday' | 'week' | 'month' | 'lastMonth' | 'custom' | 'all';

export const MAX_RANGE_DAYS = 31;
/** Day keys from one YYYY-MM-DD date to another (either order), at most MAX_RANGE_DAYS; [] for bad input. */
export function dayKeysBetween(from: string, to: string): number[] {
  const ok = /^\d{4}-\d{2}-\d{2}$/;
  if (!ok.test(from) || !ok.test(to)) return [];
  let a = Date.parse(`${from}T00:00:00Z`);
  let b = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return [];
  if (a > b) [a, b] = [b, a];
  const out: number[] = [];
  for (let t = a; t <= b && out.length < MAX_RANGE_DAYS; t += DAY_MS) {
    const d = new Date(t);
    out.push(d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate());
  }
  return out;
}
/** Today in India as YYYY-MM-DD (for date inputs). */
export const istToday = (ms = Date.now()): string => {
  const k = String(istDayKey(ms));
  return `${k.slice(0, 4)}-${k.slice(4, 6)}-${k.slice(6)}`;
};

/** Adds up per-day rows ({ articleId, n }) into one ranking, biggest first. */
export function sumRanks(rows: Array<{ articleId: string; n: number }>): Array<{ articleId: string; n: number }> {
  const m = new Map<string, number>();
  for (const r of rows) if (r.articleId) m.set(r.articleId, (m.get(r.articleId) || 0) + (Number(r.n) || 0));
  return [...m].map(([articleId, n]) => ({ articleId, n })).sort((a, b) => b.n - a.n);
}
