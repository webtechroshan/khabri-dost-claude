import type { NewsArticle } from '../../types/news';
import { CATEGORY_LABELS } from '../../utils/head';
import { taxonomy } from '../../utils/subcategories';
import { articlePath } from '../../utils/articleSeo';

export const articleHref = (a: Pick<NewsArticle, 'id'> & { urlSlug?: string; category?: string; subcategory?: string }) => articlePath(a);
export const categoryHref = (id: string) => (id === 'all' ? '/' : `/${id}`);
export const authorHref = (name: string) => `/author/${encodeURIComponent(name)}`;
export const tagHref = (tag: string) => `/tag/${encodeURIComponent(tag.replace(/^#/, ''))}`;

export const categoryLabel = (id: string, custom?: Record<string, string>) => custom?.[id] || taxonomy().labels[id] || CATEGORY_LABELS[id] || id;

/** "5 मिनट पहले", "3 घंटे पहले", "2 दिन पहले", else a date like "5 नवंबर 2026". */
export function timeAgo(iso?: string, now = Date.now()): string {
  const t = Date.parse(iso || '');
  if (Number.isNaN(t)) return '';
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return 'अभी';
  if (s < 3600) return `${Math.floor(s / 60)} मिनट पहले`;
  if (s < 86400) return `${Math.floor(s / 3600)} घंटे पहले`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} दिन पहले`;
  return fullDate(iso);
}

export function fullDate(iso?: string, withTime = false): string {
  const t = Date.parse(iso || '');
  if (Number.isNaN(t)) return '';
  return new Date(t).toLocaleString('hi-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
    timeZone: 'Asia/Kolkata',
  });
}

/**
 * Article date in India time with an "IST" suffix.
 * hi: "6 दिसंबर 2026, 8:03 pm IST"; en: "Dec 06, 2026 8:03 PM IST".
 */
export function metaDate(iso: string | undefined, lang: 'hi' | 'en' = 'hi', hour12 = true): string {
  const t = Date.parse(iso || '');
  if (Number.isNaN(t)) return '';
  const d = new Date(t);
  const tz = 'Asia/Kolkata';
  const locale = lang === 'en' ? 'en-US' : 'hi-IN';
  const date = d.toLocaleDateString(locale, lang === 'en' ? { month: 'short', day: '2-digit', year: 'numeric', timeZone: tz } : { day: 'numeric', month: 'long', year: 'numeric', timeZone: tz });
  const time = d.toLocaleTimeString(locale, { hour: hour12 ? 'numeric' : '2-digit', minute: '2-digit', hour12, timeZone: tz });
  return lang === 'en' ? `${date} ${time} IST` : `${date}, ${time} IST`;
}

/** Image URL usable in a card; drops stock-photo placeholders and empty values. */
export const cardImage = (a: Pick<NewsArticle, 'imageUrl'>) => (a.imageUrl && a.imageUrl.trim() ? a.imageUrl : '');
