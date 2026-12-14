/**
 * Public data for reader pages, so a reader's browser never downloads the Firebase SDK just to read.
 * The server reads Firestore over REST without credentials (firestore.rules decide what is public,
 * exactly as for a browser) and caches the answers briefly. Staff keep their live Firestore listeners.
 */
import type { Express, Request, Response } from 'express';
import { base, fromFs, otherCaches, findPublishedIdBySlug } from './content';
import { firebaseProjectId } from './config';
import { rateLimiter } from './security';

/** Same as PUBLIC_ARTICLE_LIMIT in src/services/newsService.ts. */
export const FEED_LIMIT = 60;
const FEED_TTL = 60_000;

type Doc = { name?: string; fields?: Record<string, any>; updateTime?: string };
const plain = (d: Doc): Record<string, any> => ({
  ...((fromFs({ mapValue: { fields: d.fields || {} } }) as Record<string, any>) || {}),
  id: (d.name || '').split('/').pop() || '',
});

const publishedAt = (a: Record<string, any>) => Date.parse(a.publishedAt || a.createdAt || '') || 0;

/** Newest first by publish date; an article without publishedAt counts from createdAt (as in the browser). */
export function mergeFeed(lists: Array<Record<string, any>[]>, max = FEED_LIMIT) {
  const byId = new Map<string, Record<string, any>>();
  for (const list of lists) for (const a of list) if (a.id && a.status === 'published') byId.set(a.id, a);
  return [...byId.values()].sort((a, b) => publishedAt(b) - publishedAt(a)).slice(0, max);
}

async function runQuery(orderBy?: string): Promise<Record<string, any>[]> {
  const res = await fetch(`${base()}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'articles' }],
        where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'published' } } },
        ...(orderBy ? { orderBy: [{ field: { fieldPath: orderBy }, direction: 'DESCENDING' }] } : {}),
        limit: orderBy ? FEED_LIMIT : FEED_LIMIT * 3,
      },
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw Object.assign(new Error(String(res.status)), { status: res.status });
  const rows = (await res.json()) as Array<{ document?: Doc }>;
  return rows.filter((r) => r.document).map((r) => plain(r.document!));
}

let feedCache: { at: number; items: Record<string, any>[] } | null = null;

/** The newest published articles (full documents), as the reader site shows them. */
export async function listFeed(): Promise<Record<string, any>[]> {
  if (feedCache && Date.now() - feedCache.at < FEED_TTL) return feedCache.items;
  if (!firebaseProjectId()) return [];
  try {
    const lists: Record<string, any>[][] = [];
    try {
      lists.push(await runQuery('publishedAt'));
      // Only old articles (without publishedAt) need the second read; skip it when the first one is full.
      if (lists[0].length < FEED_LIMIT) lists.push(await runQuery('createdAt'));
    } catch (e: any) {
      if (e?.status !== 400) throw e;
      lists.push(await runQuery()); // index missing: unordered read
    }
    feedCache = { at: Date.now(), items: mergeFeed(lists) };
    return feedCache.items;
  } catch {
    return feedCache?.items || [];
  }
}

let liveCache: { at: number; items: Record<string, any>[] } | null = null;
async function listLive(): Promise<Record<string, any>[]> {
  if (liveCache && Date.now() - liveCache.at < 30_000) return liveCache.items;
  if (!firebaseProjectId()) return [];
  try {
    const res = await fetch(`${base()}/live_blogs?pageSize=20`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { documents?: Doc[] };
    const t = (b: Record<string, any>) => Date.parse(b.lastUpdatedAt || b.startedAt || '') || 0;
    liveCache = { at: Date.now(), items: (j.documents || []).map(plain).sort((a, b) => t(b) - t(a)) };
    return liveCache.items;
  } catch {
    return liveCache?.items || [];
  }
}

const docCache = new Map<string, { at: number; value: Record<string, any> | null }>();
/** One public document, cached for a minute (found or not); undefined when Firestore cannot be reached. */
async function getDocPlain(path: string): Promise<Record<string, any> | null | undefined> {
  const hit = docCache.get(path);
  if (hit && Date.now() - hit.at < 60_000) return hit.value;
  const value = await readDoc(path);
  if (value !== undefined) {
    if (docCache.size > 2000) docCache.clear();
    docCache.set(path, { at: Date.now(), value });
  }
  return value;
}

async function readDoc(path: string): Promise<Record<string, any> | null | undefined> {
  if (!firebaseProjectId()) return undefined;
  try {
    const res = await fetch(`${base()}/${path}`, { signal: AbortSignal.timeout(3000) });
    // Not public (rules) or missing: both mean "nothing to show".
    if (res.status === 404 || res.status === 403) return null;
    if (!res.ok) return undefined;
    return plain((await res.json()) as Doc);
  } catch {
    return undefined;
  }
}

let authorsCache: { at: number; items: Record<string, any>[] } | null = null;
async function listAuthorDocs() {
  if (authorsCache && Date.now() - authorsCache.at < 10 * 60_000) return authorsCache.items;
  if (!firebaseProjectId()) return [];
  try {
    const res = await fetch(`${base()}/authors?pageSize=200`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { documents?: Doc[] };
    authorsCache = { at: Date.now(), items: (j.documents || []).map((d) => { const a = plain(d); return { ...a, uid: a.id }; }) };
    return authorsCache.items;
  } catch {
    return authorsCache?.items || [];
  }
}

let settingsCache: { at: number; value: Record<string, any> | null } | null = null;
async function getSettings() {
  if (settingsCache && Date.now() - settingsCache.at < FEED_TTL) return settingsCache.value;
  const v = await getDocPlain('settings/portal_config');
  if (v === undefined) return settingsCache?.value ?? null;
  settingsCache = { at: Date.now(), value: v };
  return v;
}

/** Called with clearContentCache: staff saved something public. */
export function clearPublicData() {
  feedCache = null;
  liveCache = null;
  settingsCache = null;
  authorsCache = null;
  docCache.clear();
}
otherCaches.push(clearPublicData);

const okId = (id: string) => /^[A-Za-z0-9_-]{1,128}$/.test(id);

export function registerPublicDataRoutes(app: Express) {
  // Answers come from memory; the limit only stops floods (one mobile IP can be many readers).
  const limiter = rateLimiter(600, 60_000);
  // Short browser cache: readers see edits within a minute; the newsroom reads Firestore directly.
  const send = (res: Response, body: unknown) => {
    res.setHeader('Cache-Control', 'public, max-age=30');
    res.json(body);
  };
  app.get('/api/public/feed', limiter, async (_req: Request, res: Response) => {
    const [articles, settings, live] = await Promise.all([listFeed(), getSettings(), listLive()]);
    send(res, { articles, settings, live });
  });
  app.get('/api/public/live', limiter, async (_req: Request, res: Response) => send(res, { live: await listLive() }));
  app.get('/api/public/article/:id', limiter, async (req: Request, res: Response) => {
    const key = String(req.params.id || '');
    let a = okId(key) ? await getDocPlain(`articles/${key}`) : null;
    // Not an id: the readable words from /<category>/<words>.
    if (a === null) {
      const id = await findPublishedIdBySlug(key);
      a = id === undefined ? undefined : id ? await getDocPlain(`articles/${id}`) : null;
    }
    if (a === undefined) return res.status(503).json({ error: 'unavailable' });
    if (!a || a.status !== 'published') return res.status(404).json({ error: 'not found' });
    send(res, { article: a });
  });
  app.get('/api/public/authors', limiter, async (_req: Request, res: Response) => send(res, { authors: await listAuthorDocs() }));
  app.get('/api/public/author/:uid', limiter, async (req: Request, res: Response) => {
    const uid = String(req.params.uid || '');
    const a = okId(uid) ? await getDocPlain(`authors/${uid}`) : null;
    if (a === undefined) return res.status(503).json({ error: 'unavailable' });
    send(res, { author: a ? { ...a, uid } : null });
  });
}
