import type { NewsArticle } from '../types/news';

/** A marker older than this is ignored (the tab was closed without clearing it). */
export const MARKER_FRESH_MS = 3 * 60_000;
export const TRASH_DAYS = 30;

/** Someone else has this story open right now. */
export const otherEditor = (m: { uid: string; at: number } | null, myUid: string, now = Date.now()) =>
  !!m && m.uid !== myUid && m.at > 0 && now - m.at < MARKER_FRESH_MS;

/** "40 min", "5 h", "2 days" since a time. */
export function waiting(iso: string | undefined, now = Date.now()): string {
  const t = Date.parse(iso || '');
  if (Number.isNaN(t)) return '';
  const min = Math.max(0, Math.round((now - t) / 60_000));
  if (min < 60) return `${min} min`;
  if (min < 48 * 60) return `${Math.floor(min / 60)} h`;
  return `${Math.floor(min / 1440)} days`;
}

/** India date key, e.g. "2026-12-06", so days split at IST midnight. */
const istDay = (t: number) => new Date(t + 5.5 * 3600_000).toISOString().slice(0, 10);

/** Scheduled stories grouped by IST day for the next `days` days (today first). Empty days are kept. */
export function agendaDays(articles: NewsArticle[], now = Date.now(), days = 14) {
  const out = Array.from({ length: days }, (_, i) => ({ day: istDay(now + i * 86_400_000), items: [] as NewsArticle[] }));
  const index = new Map(out.map((d, i) => [d.day, i]));
  articles
    .filter((a) => a.status === 'scheduled' && a.scheduledFor)
    .sort((a, b) => Date.parse(a.scheduledFor!) - Date.parse(b.scheduledFor!))
    .forEach((a) => {
      const i = index.get(istDay(Date.parse(a.scheduledFor!)));
      if (i !== undefined) out[i].items.push(a);
    });
  return out;
}

/** Trashed stories older than TRASH_DAYS (or with no trash date). */
export const expiredTrash = (articles: NewsArticle[], now = Date.now()) =>
  articles.filter((a) => a.status === 'trash' && !(now - (Date.parse(a.trashedAt || '') || 0) < TRASH_DAYS * 86_400_000));
