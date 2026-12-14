/**
 * Read-only access to published content for crawlers (head tags, sitemaps, RSS).
 * Uses the Firestore REST API without credentials, so `firestore.rules` only return published articles.
 */
import { firebaseProjectId, firestoreDatabaseId } from './config';
import { validSlug } from '../src/utils/articleSeo';

export interface PublicArticle {
  id: string;
  title: string;
  summary: string;
  category: string;
  imageUrl: string;
  imageAltText: string;
  authorName: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
  isBreaking: boolean;
  videoUrl: string;
  authorRole: string;
  authorUid: string;
  subcategory: string;
  urlSlug?: string;
  ogImage?: string;
  noIndex?: boolean;
}

type FsValue = {
  stringValue?: string;
  booleanValue?: boolean;
  timestampValue?: string;
  integerValue?: string;
  arrayValue?: { values?: FsValue[] };
  mapValue?: { fields?: Record<string, FsValue> };
};

/** FIRESTORE_EMULATOR_HOST (e.g. 127.0.0.1:8085) points the server at the emulator for local testing. */
export const base = () =>
  `${process.env.FIRESTORE_EMULATOR_HOST ? `http://${process.env.FIRESTORE_EMULATOR_HOST}` : 'https://firestore.googleapis.com'}/v1/projects/${firebaseProjectId()}/databases/${encodeURIComponent(firestoreDatabaseId())}/documents`;

const str = (v?: FsValue) => v?.stringValue ?? v?.timestampValue ?? '';

export function toArticle(doc: { name?: string; fields?: Record<string, FsValue>; updateTime?: string }): PublicArticle | null {
  const f = doc.fields || {};
  const id = (doc.name || '').split('/').pop() || '';
  const title = str(f.title).trim();
  if (!id || !title || str(f.status) !== 'published') return null;
  // The date readers and search engines see: when it went live, else when it was created.
  const createdAt = str(f.publishedAt) || str(f.createdAt) || doc.updateTime || '';
  return {
    id,
    title,
    summary: str(f.summary),
    category: str(f.category) || 'national',
    imageUrl: str(f.imageUrl),
    imageAltText: str(f.imageAltText),
    authorName: str(f.authorName),
    tags: (f.tags?.arrayValue?.values || []).map((v) => str(v)).filter(Boolean),
    seoTitle: str(f.seoTitle),
    seoDescription: str(f.seoDescription),
    createdAt,
    updatedAt: str(f.updatedAt) || createdAt,
    isBreaking: f.isBreaking?.booleanValue === true,
    videoUrl: str(f.videoUrl),
    authorRole: str(f.authorRole),
    authorUid: str(f.authorUid),
    subcategory: str(f.subcategory),
    urlSlug: str(f.urlSlug),
    ogImage: str(f.ogImage),
    noIndex: f.noIndex?.booleanValue === true,
  };
}

const listCache = new Map<number, { at: number; items: PublicArticle[] }>();
/** Small lists (RSS, news sitemap) refresh every 10 minutes; the full sitemap hourly (each refresh costs `limit` reads). */
const listTtl = (limit: number) => (limit <= 200 ? 10 : 60) * 60_000;

/** The newest `limit` published articles, newest first. Returns [] (or the last good copy) when Firestore cannot be reached. */
export async function listPublishedArticles(limit = 1000): Promise<PublicArticle[]> {
  const cached = listCache.get(limit);
  // After an edit only the newest 100 are read again (100 reads, not 1,000) and merged in; the hourly refresh redoes it all.
  if (cached && staleLists.has(limit) && limit > 100 && Date.now() - cached.at < listTtl(limit)) {
    staleLists.delete(limit);
    const fresh = await listPublishedArticles(100);
    if (fresh.length) cached.items = mergeFresh(fresh, cached.items);
    return cached.items;
  }
  if (cached && Date.now() - cached.at < listTtl(limit)) return cached.items;
  if (!firebaseProjectId()) return [];
  const run = (ordered: boolean) =>
    fetch(`${base()}:runQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'articles' }],
          where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'published' } } },
          // Uses the (status, createdAt desc) index in firestore.indexes.json.
          ...(ordered ? { orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }] } : {}),
          limit,
        },
      }),
      signal: AbortSignal.timeout(5000),
    });
  try {
    let res = await run(true);
    // Index not deployed yet (FAILED_PRECONDITION): an unordered read keeps sitemaps and listings working.
    if (res.status === 400) res = await run(false);
    if (!res.ok) throw new Error(String(res.status));
    const rows = (await res.json()) as Array<{ document?: Parameters<typeof toArticle>[0] }>;
    const items = rows
      .map((r) => (r.document ? toArticle(r.document) : null))
      .filter((a): a is PublicArticle => !!a)
      .sort((a, b) => Date.parse(b.createdAt || '0') - Date.parse(a.createdAt || '0'));
    listCache.set(limit, { at: Date.now(), items });
    return items;
  } catch {
    return cached?.items || [];
  }
}

export type Lookup = { state: 'found'; item: PublicArticle } | { state: 'missing' } | { state: 'unknown' };

const oneCache = new Map<string, { at: number; result: Lookup }>();
const ONE_CACHE_MAX = 2000;
const FOUND_TTL = 5 * 60_000;
// Short, so an article published from the newsroom stops answering 404 within a minute.
const MISSING_TTL = 60_000;

/**
 * One published article. `missing` means Firestore answered that it does not exist or is not public;
 * `unknown` means Firestore could not be reached (the page is then served without a 404).
 */
export async function getPublishedArticle(id: string): Promise<Lookup> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return { state: 'missing' };
  if (!firebaseProjectId()) return { state: 'unknown' };
  const hit = oneCache.get(id);
  if (hit && Date.now() - hit.at < (hit.result.state === 'found' ? FOUND_TTL : MISSING_TTL)) return hit.result;
  try {
    const res = await fetch(`${base()}/articles/${id}`, { signal: AbortSignal.timeout(3000) });
    let result: Lookup;
    if (res.ok) {
      const item = toArticle(await res.json());
      result = item ? { state: 'found', item } : { state: 'missing' };
    } else if (res.status === 404 || res.status === 403) {
      result = { state: 'missing' };
    } else {
      return { state: 'unknown' };
    }
    oneCache.delete(id);
    if (oneCache.size >= ONE_CACHE_MAX) oneCache.delete(oneCache.keys().next().value as string);
    oneCache.set(id, { at: Date.now(), result });
    return result;
  } catch {
    return { state: 'unknown' };
  }
}

const slugCache = new Map<string, { at: number; id: string | null }>();

/** Id of the published article whose readable URL is `slug`: null when there is none, undefined when Firestore cannot be reached. */
export async function findPublishedIdBySlug(slug: string): Promise<string | null | undefined> {
  if (!validSlug(slug)) return null;
  if (!firebaseProjectId()) return undefined;
  const hit = slugCache.get(slug);
  if (hit && Date.now() - hit.at < (hit.id ? FOUND_TTL : MISSING_TTL)) return hit.id;
  const eq = (fieldPath: string, value: string) => ({ fieldFilter: { field: { fieldPath }, op: 'EQUAL', value: { stringValue: value } } });
  try {
    const res = await fetch(`${base()}:runQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'articles' }],
          where: { compositeFilter: { op: 'AND', filters: [eq('status', 'published'), eq('urlSlug', slug)] } },
          limit: 1,
        },
      }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return undefined;
    const rows = (await res.json()) as Array<{ document?: { name?: string } }>;
    const id = rows.find((r) => r.document)?.document?.name?.split('/').pop() || null;
    if (slugCache.size >= ONE_CACHE_MAX) slugCache.clear();
    slugCache.set(slug, { at: Date.now(), id });
    return id;
  } catch {
    return undefined;
  }
}

/** A story by its id or its readable URL words (/politics/<words>). */
export async function getPublishedArticleByKey(key: string): Promise<Lookup> {
  const byId = await getPublishedArticle(key);
  if (byId.state !== 'missing') return byId;
  const id = await findPublishedIdBySlug(key);
  if (id === undefined) return { state: 'unknown' };
  return id ? getPublishedArticle(id) : byId;
}

const staleLists = new Set<number>();

/**
 * Newest-first merge: `fresh` (the newest articles) replaces the matching part of `old`. Older articles in that
 * time span that are missing from `fresh` were unpublished or deleted, so they go.
 */
export function mergeFresh(fresh: PublicArticle[], old: PublicArticle[]): PublicArticle[] {
  const ids = new Set(fresh.map((a) => a.id));
  const cutoff = Math.min(...fresh.map((a) => Date.parse(a.createdAt) || 0));
  return [...fresh, ...old.filter((a) => !ids.has(a.id) && (Date.parse(a.createdAt) || 0) < cutoff)].sort(
    (a, b) => Date.parse(b.createdAt || '0') - Date.parse(a.createdAt || '0')
  );
}

/** After a publish or edit: small lists reload, big lists refresh their newest part on the next request. */
/** Other public caches (publicData.ts) that must also clear after an edit. */
export const otherCaches: Array<() => void> = [];

export function clearContentCache() {
  otherCaches.forEach((clear) => clear());
  for (const limit of listCache.keys()) (limit > 100 ? staleLists.add(limit) : listCache.delete(limit));
  liveCache = null;
  slowCache.clear();
  oneCache.clear();
  slugCache.clear();
}

/** Test hook. */
export function clearContentCacheForTests() {
  listCache.clear();
  staleLists.clear();
  oneCache.clear();
  slugCache.clear();
}

export interface PublicLiveUpdate {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}
export interface PublicLiveBlog {
  id: string;
  title: string;
  summary: string;
  isLive: boolean;
  startedAt: string;
  lastUpdatedAt: string;
  coverImage: string;
  updates: PublicLiveUpdate[];
}

export function toLiveBlog(d: { name?: string; fields?: Record<string, FsValue> }): PublicLiveBlog | null {
  const f = d.fields || {};
  const id = (d.name || '').split('/').pop() || '';
  const title = str(f.title).trim();
  if (!id || !title) return null;
  const updates = (f.updates?.arrayValue?.values || [])
    .map((u) => u.mapValue?.fields || {})
    .map((u) => ({ id: str(u.id), title: str(u.title), content: str(u.content), createdAt: str(u.createdAt) }))
    .filter((u) => u.title || u.content);
  return {
    id,
    title,
    summary: str(f.summary),
    isLive: f.isLive?.booleanValue === true,
    startedAt: str(f.startedAt),
    lastUpdatedAt: str(f.lastUpdatedAt),
    coverImage: str(f.coverImage),
    updates,
  };
}

let liveCache: { at: number; items: PublicLiveBlog[] } | null = null;

/** Live blogs (public collection), newest first; cached for one minute. */
export async function listLiveBlogs(): Promise<PublicLiveBlog[]> {
  if (liveCache && Date.now() - liveCache.at < 60_000) return liveCache.items;
  if (!firebaseProjectId()) return [];
  try {
    const res = await fetch(`${base()}/live_blogs?pageSize=20`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { documents?: Array<{ name?: string; fields?: Record<string, FsValue> }> };
    const items = (j.documents || [])
      .map(toLiveBlog)
      .filter((b): b is PublicLiveBlog => !!b)
      .sort((a, b) => Date.parse(b.lastUpdatedAt || b.startedAt || '0') - Date.parse(a.lastUpdatedAt || a.startedAt || '0'));
    liveCache = { at: Date.now(), items };
    return items;
  } catch {
    return liveCache?.items || [];
  }
}

/** Firestore REST value → plain JS value (maps, arrays, strings, numbers, booleans). */
export function fromFs(v?: FsValue & { doubleValue?: number; nullValue?: null }): unknown {
  if (!v) return undefined;
  if (v.mapValue) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, fromFs(x)]));
  if (v.arrayValue) return (v.arrayValue.values || []).map((x) => fromFs(x));
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  return v.stringValue ?? v.timestampValue ?? null;
}

const slowCache = new Map<string, { at: number; value: unknown }>();
/** Small public documents that change rarely (settings, author profiles): cached 10 minutes. */
async function cachedGet<T>(key: string, load: () => Promise<T>, fallback: T): Promise<T> {
  const hit = slowCache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60_000) return hit.value as T;
  if (!firebaseProjectId()) return fallback;
  try {
    const value = await load();
    slowCache.set(key, { at: Date.now(), value });
    return value;
  } catch {
    return (hit?.value as T) ?? fallback;
  }
}

export interface PublicAuthor {
  uid: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  expertise: string[];
  links: string[];
}

/** Public author profiles (`authors`), for author pages, the team page and article bylines. */
export function listAuthors(): Promise<PublicAuthor[]> {
  return cachedGet('authors', async () => {
    const res = await fetch(`${base()}/authors?pageSize=200`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { documents?: Array<{ name?: string; fields?: Record<string, FsValue> }> };
    return (j.documents || [])
      .map((d) => {
        const f = (fromFs({ mapValue: { fields: d.fields } }) || {}) as Record<string, unknown>;
        const list = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);
        return {
          uid: (d.name || '').split('/').pop() || '',
          name: String(f.name || '').trim(),
          role: String(f.role || ''),
          bio: String(f.bio || ''),
          photoUrl: String(f.photoUrl || ''),
          expertise: list(f.expertise),
          links: list(f.links).filter((l) => /^https?:\/\//.test(l)),
        };
      })
      .filter((a) => a.uid && a.name);
  }, [] as PublicAuthor[]);
}

/** The public site settings document (only what the head tags need is read from it). */
export function getPublicSettings(): Promise<Record<string, any> | null> {
  return cachedGet('settings', async () => {
    const res = await fetch(`${base()}/settings/portal_config`, { signal: AbortSignal.timeout(3000) });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { fields?: Record<string, FsValue> };
    return fromFs({ mapValue: { fields: j.fields } }) as Record<string, any>;
  }, null);
}
