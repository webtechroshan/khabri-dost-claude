import { isSubcategory, isCategory, taxonomy, type Taxonomy } from './subcategories';
export { CATEGORY_IDS } from './subcategories';
/**
 * The single URL map for Khabri Dost. Used by the browser app (to read and write the address bar)
 * and by the server (for <head> tags, HTTP status codes and redirects).
 */

export type PageName =
  | 'home'
  | 'category'
  | 'search'
  | 'article'
  | 'live'
  | 'epaper'
  | 'archive'
  | 'about'
  | 'contact'
  | 'submit-news'
  | 'policy'
  | 'author'
  | 'tag'
  | 'videos'
  | 'shorts'
  | 'team'
  | 'not-found';

/** Policy page key → clean path. Keys match the `LegalPolicyPageView` policy names. */
export const POLICY_PATHS = {
  privacy: '/privacy-policy',
  terms: '/terms',
  cookies: '/cookie-policy',
  disclaimer: '/disclaimer',
  grievance: '/grievance-redressal',
  factCheck: '/fact-check-policy',
  ethics: '/editorial-policy',
  corrections: '/corrections-policy',
  dmca: '/dmca',
  ownership: '/ownership-funding',
} as const;

export type PolicyKey = keyof typeof POLICY_PATHS;

const POLICY_ALIASES: Record<string, PolicyKey> = {
  '/terms-of-service': 'terms',
  '/terms-and-conditions': 'terms',
  '/editorial-ethics': 'ethics',
  '/corrections': 'corrections',
  '/dmca-notice': 'dmca',
};

export interface Route {
  page: PageName;
  /** Article id, category id, author name, tag, policy key, or search query depending on page. */
  value?: string;
  /** Sub-category id: of a category page (/state/up) or of the story's section (/state/up/<words>). */
  sub?: string;
  /** Story pages: the category in the address (/politics/<words>); absent for the old /article/<id>. */
  category?: string;
  /** 1-based page number for listings. */
  pageNumber?: number;
  /** Overlay to open on top of the page. */
  overlay?: 'login' | 'admin';
}

/** Old `#hash` links → clean paths. Only meaningful in the browser (servers never see the hash). */
const HASH_TO_PATH: Record<string, string> = {
  '#live': '/live',
  '#live-feed': '/live',
  '#epaper': '/epaper',
  '#about': '/about',
  '#contact': '/contact',
  '#submit-news': '/submit-news',
  '#reporter': '/submit-news',
  '#archive': '/archive',
  '#privacy-policy': '/privacy-policy',
  '#terms-of-service': '/terms',
  '#cookie-policy': '/cookie-policy',
  '#grievance-redressal': '/grievance-redressal',
  '#fact-check-policy': '/fact-check-policy',
  '#editorial-ethics': '/editorial-policy',
  '#disclaimer': '/disclaimer',
  '#corrections': '/corrections-policy',
  '#dmca': '/dmca',
  '#dmca-notice': '/dmca',
  '#admin': '/admin',
  '#/admin': '/admin',
  '#login': '/login',
  '#/login': '/login',
  '#staff': '/login',
};

/** If the URL uses an old form, return the clean URL it should be replaced with; otherwise null. */
export function legacyRedirect(pathname: string, search = '', hash = ''): string | null {
  const params = new URLSearchParams(search);
  const article = params.get('article');
  if (article) return `/article/${encodeURIComponent(article)}`;
  const category = params.get('category');
  if (category && (pathname === '/' || pathname === '')) return `/${encodeURIComponent(category.toLowerCase())}`;
  if ((pathname === '/' || pathname === '') && hash) {
    const h = hash.toLowerCase();
    if (HASH_TO_PATH[h]) return HASH_TO_PATH[h];
    if (h.startsWith('#epaper')) return '/epaper';
    if (h.startsWith('#category/')) return `/${h.slice('#category/'.length)}`;
    if (h.startsWith('#article-')) return `/article/${h.slice('#article-'.length)}`;
  }
  const lower = pathname.toLowerCase().replace(/\/+$/, '');
  // Category pages moved from /category/sports to /sports; the page number (?page=2) is kept.
  const old = /^\/category(\/[^/]+(?:\/[^/]+)?)$/.exec(lower);
  if (old) return old[1] + (params.get('page') ? `?page=${encodeURIComponent(params.get('page')!)}` : '');
  if (lower === '/live-feed') return '/live';
  if (POLICY_ALIASES[lower]) return POLICY_PATHS[POLICY_ALIASES[lower]];
  return null;
}

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Parse a pathname + query into a route. Unknown paths give `not-found`. */
/** Category ids come from `tax` (the site's stored lists by default), so unknown slugs stay 404s. */
export function parseRoute(pathname: string, search = '', tax: Taxonomy = taxonomy()): Route {
  const params = new URLSearchParams(search);
  const pageNumber = Math.max(1, Math.floor(Number(params.get('page')) || 1));
  const path = (pathname || '/').replace(/\/+$/, '') || '/';
  const lower = path.toLowerCase();
  const segs = path.split('/').filter(Boolean);

  if (lower === '/') return { page: 'home', pageNumber };
  if (lower === '/search') return { page: 'search', value: (params.get('q') || '').trim(), pageNumber };
  // Old story addresses: /article/<id> or /article/<id>/<readable-words>. The server answers them with a 301.
  if (segs[0]?.toLowerCase() === 'article' && (segs.length === 2 || segs.length === 3)) return { page: 'article', value: safeDecode(segs[1]) };
  // Category pages /sports, /state/up and stories /politics/<words>, /state/up/<words>
  // (the old /category/… form is still understood; it redirects).
  const cat = segs[0]?.toLowerCase() === 'category' ? segs.slice(1) : segs;
  if (cat.length >= 1 && cat.length <= 3 && isCategory(safeDecode(cat[0]).toLowerCase(), tax)) {
    const id = safeDecode(cat[0]).toLowerCase();
    if (cat.length === 1) return { page: 'category', value: id, pageNumber };
    const second = safeDecode(cat[1]);
    const isSub = isSubcategory(id, second.toLowerCase(), tax);
    if (cat.length === 2) return isSub ? { page: 'category', value: id, sub: second.toLowerCase(), pageNumber } : { page: 'article', value: second, category: id };
    if (!isSub) return { page: 'not-found' };
    return { page: 'article', value: safeDecode(cat[2]), category: id, sub: second.toLowerCase() };
  }
  if ((segs[0]?.toLowerCase() === 'author' || segs[0]?.toLowerCase() === 'tag') && segs.length === 2) {
    const value = safeDecode(segs[1]).trim();
    if (!value) return { page: 'not-found' };
    return { page: segs[0].toLowerCase() as 'author' | 'tag', value, pageNumber };
  }
  switch (lower) {
    case '/live':
    case '/live-feed':
      return { page: 'live' };
    case '/epaper':
      return { page: 'epaper' };
    case '/archive': {
      const date = params.get('date') || '';
      return { page: 'archive', value: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined, pageNumber };
    }
    case '/about':
      return { page: 'about' };
    case '/team':
      return { page: 'team' };
    case '/contact':
    case '/advertise':
      return { page: 'contact' };
    case '/submit-news':
      return { page: 'submit-news' };
    case '/videos':
      return { page: 'videos', pageNumber };
    case '/shorts':
      return { page: 'shorts' };
    case '/login':
      return { page: 'home', overlay: 'login' };
    case '/admin':
      return { page: 'home', overlay: 'admin' };
  }
  const policy = (Object.keys(POLICY_PATHS) as PolicyKey[]).find((k) => POLICY_PATHS[k] === lower) || POLICY_ALIASES[lower];
  if (policy) return { page: 'policy', value: policy };
  return { page: 'not-found' };
}

/** Build the canonical path (with query) for a route. */
export function buildPath(route: Route): string {
  const pageQuery = route.pageNumber && route.pageNumber > 1 ? `page=${route.pageNumber}` : '';
  const withPage = (p: string) => (pageQuery ? `${p}?${pageQuery}` : p);
  switch (route.page) {
    case 'home':
      return withPage('/');
    case 'search':
      return `/search?q=${encodeURIComponent(route.value || '')}${pageQuery ? `&${pageQuery}` : ''}`;
    case 'article':
      return route.category ? `/${route.category}${route.sub ? `/${route.sub}` : ''}/${encodeURIComponent(route.value || '')}` : `/article/${encodeURIComponent(route.value || '')}`;
    case 'category':
      return withPage(`/${route.value}${route.sub ? `/${route.sub}` : ''}`);
    case 'author':
    case 'tag':
      return withPage(`/${route.page}/${encodeURIComponent(route.value || '')}`);
    case 'policy':
      return POLICY_PATHS[(route.value as PolicyKey) || 'privacy'] || '/privacy-policy';
    case 'live':
      return '/live';
    case 'archive': {
      const q = [route.value ? `date=${route.value}` : '', pageQuery].filter(Boolean).join('&');
      return q ? `/archive?${q}` : '/archive';
    }
    case 'not-found':
      return '/404';
    default:
      return `/${route.page}`;
  }
}

/** Pages that must not be indexed. */
export const isNoIndex = (route: Route) => route.page === 'search' || route.page === 'not-found' || !!route.overlay;
