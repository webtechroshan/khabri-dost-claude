/**
 * Redirects managed under SEO → Redirects (settings.redirects; public-read, so never put secrets in a note).
 * The server answers with the real status (301/302/410) so search engines move or drop the old address.
 */

export type RedirectType = 301 | 302 | 410;

export interface RedirectRule {
  /** Path on this site, e.g. /article/abc123 or /old-page. */
  from: string;
  /** Path on this site or an https:// address; empty for 410. */
  to: string;
  type: RedirectType;
  note?: string;
  at?: string;
}

export const MAX_REDIRECTS = 500;
const RESERVED = /^\/(api|admin|login|assets|fonts|cmaps)(\/|$)/i;

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Comparable form: decoded, no trailing slash or query, article links reduced to /article/<id>. */
export function normalizePath(input: string): string {
  let p = safeDecode((input || '').trim()).split(/[?#]/)[0];
  try {
    if (/^https?:\/\//i.test(p)) p = new URL(p).pathname;
  } catch {
    return '';
  }
  p = ('/' + p.replace(/^\/+/, '')).replace(/\/+$/, '') || '/';
  const art = /^\/article\/([^/]+)(\/[^/]*)?$/i.exec(p);
  return art ? `/article/${art[1]}` : p.toLowerCase();
}

/** Why a rule cannot be saved, or '' when it is fine. */
export function redirectProblem(r: RedirectRule, others: RedirectRule[] = []): string {
  const from = normalizePath(r.from);
  if (!r.from.trim().startsWith('/') || from === '/') return 'From must be a path on this site, like /article/abc or /old-page (not the homepage).';
  if (RESERVED.test(from)) return 'That path is used by the site itself.';
  if (others.some((o) => normalizePath(o.from) === from)) return 'There is already a redirect from this path.';
  if (r.type === 410) return '';
  const to = r.to.trim();
  if (!(/^\/(?!\/)/.test(to) || /^https:\/\/[^\s]+$/i.test(to))) return 'To must start with / (this site) or https://.';
  if (to.startsWith('/') && normalizePath(to) === from) return 'From and To are the same page.';
  return '';
}

/** The rule for this request path, following at most one hop (no chains or loops). */
export function matchRedirect(rules: unknown, pathname: string): RedirectRule | null {
  if (!Array.isArray(rules)) return null;
  const p = normalizePath(pathname);
  for (const r of rules as RedirectRule[]) {
    if (!r || typeof r.from !== 'string' || ![301, 302, 410].includes(r.type)) continue;
    if (normalizePath(r.from) !== p) continue;
    if (r.type !== 410 && redirectProblem({ ...r }, [])) return null;
    return r;
  }
  return null;
}
