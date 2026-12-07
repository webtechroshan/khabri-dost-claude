/**
 * Reader data from this site's own server (server/publicData.ts), so readers never download the
 * Firebase SDK just to read. The newsroom and forms still use Firebase; `loadNewsService()` loads it
 * on demand.
 */
import type { AuthorProfile, LiveBlogEvent, NewsArticle, PortalSettings } from '../types/news';
import { DEFAULT_PORTAL_SETTINGS } from '../data/portalDefaults';

/** The Firebase-backed service, loaded only when a page needs it (newsroom, forms, live page). */
export const loadNewsService = () => import('./newsService');
export type NewsService = Awaited<ReturnType<typeof loadNewsService>>;

/** Start a Firebase listener without loading Firebase up front; returns the usual unsubscribe. */
export function lazySubscribe(start: (s: NewsService) => () => void): () => void {
  let stop: (() => void) | null = null;
  let dead = false;
  loadNewsService()
    .then((s) => {
      if (!dead) stop = start(s);
    })
    .catch((e) => console.warn('Could not load the data service:', e));
  return () => {
    dead = true;
    stop?.();
  };
}

/** How often an open reader page re-reads the article list. */
export const PUBLIC_REFRESH_MS = 5 * 60_000;

const getJson = async <T,>(url: string): Promise<T> => {
  const res = await fetch(url);
  if (!res.ok) throw Object.assign(new Error(`${url}: ${res.status}`), { status: res.status });
  return res.json() as Promise<T>;
};

export interface PublicFeed {
  articles: NewsArticle[];
  settings: PortalSettings | null;
  live: LiveBlogEvent[];
}

/** Newest published articles, site settings and live blogs in one request. */
export async function fetchPublicFeed(): Promise<PublicFeed> {
  const j = await getJson<{ articles?: NewsArticle[]; settings?: (PortalSettings & { id?: string }) | null; live?: LiveBlogEvent[] }>(
    '/api/public/feed'
  );
  let settings: PortalSettings | null = null;
  if (j.settings) {
    const { id: _id, ...rest } = j.settings;
    settings = { ...DEFAULT_PORTAL_SETTINGS, ...rest };
  }
  return { articles: j.articles || [], settings, live: j.live || [] };
}

let firstFeed: Promise<PublicFeed> | null = null;
let bootData: PublicFeed | null = null;
/** The first feed of this page view (index.html preloads /api/public/feed, so it is usually ready at once). */
export const startFeed = () => (firstFeed ||= fetchPublicFeed().then((f) => (bootData = f)));
/** The first feed if it already arrived: the first render then shows real content, with nothing jumping in later. */
export const bootFeed = () => bootData;

/** One published article; null when it is missing or not public. Throws when the server cannot answer. */
export async function fetchPublicArticle(id: string): Promise<NewsArticle | null> {
  try {
    return (await getJson<{ article: NewsArticle }>(`/api/public/article/${encodeURIComponent(id)}`)).article;
  } catch (e: any) {
    if (e?.status === 404) return null;
    throw e;
  }
}

export async function fetchPublicAuthor(uid: string): Promise<AuthorProfile | null> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid || '')) return null;
  try {
    return (await getJson<{ author: AuthorProfile | null }>(`/api/public/author/${uid}`)).author;
  } catch {
    return null;
  }
}

export async function fetchPublicAuthors(): Promise<AuthorProfile[]> {
  const j = await getJson<{ authors: AuthorProfile[] }>('/api/public/authors');
  return j.authors.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name, 'hi'));
}

/** Run after the page has settled, so optional work (view counter, poll counts) never delays reading. */
export function whenIdle(fn: () => void, timeout = 4000) {
  const ric = (window as any).requestIdleCallback as ((cb: () => void, o?: { timeout: number }) => number) | undefined;
  const go = () => (ric ? ric(fn, { timeout }) : setTimeout(fn, 1500));
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}
