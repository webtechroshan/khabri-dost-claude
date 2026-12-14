import { isCategory, isSubcategory } from './subcategories';
/** Per-story search settings: readable URL, focus keyword checks. Shared by the editor, the site and the server. */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX = 80;

/** "Gold Rate Today: ₹72,000!" → "gold-rate-today-72-000". Latin letters and digits only, so links stay short. */
export const slugify = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX)
    .replace(/-+$/, '');

export const validSlug = (s?: string): s is string => !!s && s.length <= SLUG_MAX && SLUG_RE.test(s);

export interface ArticleAddress {
  id: string;
  urlSlug?: string;
  category?: string;
  subcategory?: string;
}

/**
 * A story's address: /<category>[/<section>]/<readable-words>, like a WordPress site. Without readable words
 * (Hindi-only titles) the id stands in for them. A story outside the site's categories keeps /article/<id>.
 */
export function articlePath(a: ArticleAddress): string {
  const cat = a.category && isCategory(a.category) ? a.category : '';
  if (!cat) return `/article/${encodeURIComponent(a.id)}${validSlug(a.urlSlug) ? `/${a.urlSlug}` : ''}`;
  const sub = a.subcategory && isSubcategory(cat, a.subcategory) ? a.subcategory : '';
  // Words equal to a section id would open the section page instead, so the id is used then.
  const key = validSlug(a.urlSlug) && !isSubcategory(cat, a.urlSlug) ? a.urlSlug : a.id;
  return `/${cat}${sub ? `/${sub}` : ''}/${encodeURIComponent(key)}`;
}

export interface FocusCheck {
  label: string;
  ok: boolean;
}

/** Rank Math-style checklist for one focus keyword (Hindi or English, case-insensitive). */
export function focusChecks(o: { keyword: string; title: string; seoTitle: string; desc: string; firstPara: string; slug: string; tags: string[]; words: number }): FocusCheck[] {
  const k = o.keyword.trim().toLowerCase();
  if (!k) return [];
  const has = (s: string) => s.toLowerCase().includes(k);
  const kSlug = slugify(k);
  const metaTitle = (o.seoTitle || o.title).trim();
  return [
    { label: 'In the headline or search title', ok: has(o.title) || has(o.seoTitle) },
    { label: 'In the search description', ok: has(o.desc) },
    { label: 'In the first paragraph', ok: has(o.firstPara) },
    // A Hindi keyword cannot appear in a Latin URL, so that check is skipped for it.
    ...(kSlug ? [{ label: 'In the readable URL', ok: o.slug.includes(kSlug) }] : []),
    { label: 'One of the tags', ok: o.tags.some((t) => t.trim().toLowerCase() === k) },
    { label: 'Search title 30–65 characters', ok: metaTitle.length >= 30 && metaTitle.length <= 65 },
    { label: 'Search description 70–160 characters', ok: o.desc.trim().length >= 70 && o.desc.trim().length <= 160 },
    { label: 'Story has 300+ words', ok: o.words >= 300 },
  ];
}
