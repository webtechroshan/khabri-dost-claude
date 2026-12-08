/**
 * Settings → SEO → Page and category SEO (settings.pageSeo; public-read, so no secrets).
 * Custom search title, description and "hide from Google" for any page that is not a story
 * (stories have their own fields in the editor). Applied the same way by the server and the browser.
 */
import { normalizePath } from './redirects';
import type { HeadData } from './head';

export interface PageSeoRule {
  /** Path on this site, e.g. / , /sports, /state/bihar, /about, /tag/चुनाव */
  path: string;
  title?: string;
  description?: string;
  noIndex?: boolean;
}

export const MAX_PAGE_SEO = 300;
export const PAGE_TITLE_MAX = 70;
export const PAGE_DESC_MAX = 170;

/** Why a rule cannot be saved, or '' when it is fine. */
export function pageSeoProblem(r: PageSeoRule, others: PageSeoRule[] = []): string {
  const p = normalizePath(r.path);
  if (!r.path.trim().startsWith('/') || !p) return 'Path must start with /, like /sports or /about.';
  if (/^\/(article|api|admin|login)(\/|$)/.test(p)) return 'Stories have their own search settings in the editor; admin paths are never indexed.';
  if (others.some((o) => normalizePath(o.path) === p)) return 'There are already search settings for this page.';
  if (!(r.title || '').trim() && !(r.description || '').trim() && !r.noIndex) return 'Fill in a title, a description or tick "hide".';
  if ((r.title || '').length > PAGE_TITLE_MAX || (r.description || '').length > PAGE_DESC_MAX) return 'Title or description is too long.';
  return '';
}

/** The rule for this path, if any (only well-formed rules count). */
export function pageSeoFor(rules: unknown, pathname: string): PageSeoRule | null {
  if (!Array.isArray(rules)) return null;
  const p = normalizePath(pathname);
  return (rules as PageSeoRule[]).find((r) => r && typeof r.path === 'string' && normalizePath(r.path) === p && !pageSeoProblem(r)) || null;
}

/** Applies the page's rule. Title and description only on page 1 of a list; "hide" on every page. */
export function applyPageSeo<T extends HeadData>(h: T, rules: unknown, pathname: string, pageNumber = 1): T {
  const r = pageSeoFor(rules, pathname);
  if (!r) return h;
  const first = !(pageNumber > 1);
  return {
    ...h,
    ...(first && r.title?.trim() ? { title: r.title.trim() } : {}),
    ...(first && r.description?.trim() ? { description: r.description.trim() } : {}),
    ...(r.noIndex && !h.robots.startsWith('noindex') ? { robots: 'noindex, follow' } : {}),
  };
}

/** Paths staff marked "hide from Google" (left out of the sitemap). */
export const hiddenPaths = (rules: unknown): Set<string> =>
  new Set(Array.isArray(rules) ? (rules as PageSeoRule[]).filter((r) => r?.noIndex && !pageSeoProblem(r)).map((r) => normalizePath(r.path)) : []);
