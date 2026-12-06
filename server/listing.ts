/**
 * Public article listings beyond the newest articles a browser loads: category, tag, author, video
 * and search pages, page by page. Data comes from the cached list of published articles (content.ts),
 * so no request reads Firestore directly. Staff call /api/content/changed after publishing.
 */
import type { Express, Request, Response } from 'express';
import { listPublishedArticles, clearContentCache, getPublicSettings, type PublicArticle } from './content';
import { themeOf } from '../src/utils/themeOptions';
import { requireRole } from './auth';
import { rateLimiter } from './security';

/** Default stories per page; Settings → Category & search pages can change it. */
export const PAGE_SIZE = 20;
/** How many published articles listings and search cover (newest first). */
export const LISTING_LIMIT = 1000;

export interface ListingQuery {
  category?: string;
  sub?: string;
  tag?: string;
  author?: string;
  q?: string;
  video?: boolean;
  /** YYYY-MM-DD (publish date, India time). */
  date?: string;
}

const norm = (s: string) => s.normalize('NFC').replace(/^#/, '').trim().toLocaleLowerCase('hi');
const istDay = (iso: string) => {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? '' : new Date(t + 330 * 60_000).toISOString().slice(0, 10);
};

export function filterArticles(items: PublicArticle[], f: ListingQuery): PublicArticle[] {
  const tag = f.tag ? norm(f.tag) : '';
  const author = f.author ? norm(f.author) : '';
  const words = f.q ? norm(f.q).split(/\s+/).filter(Boolean).slice(0, 8) : [];
  return items.filter((a) => {
    if (f.category && a.category !== f.category) return false;
    if (f.sub && a.subcategory !== f.sub) return false;
    if (f.video && !a.videoUrl) return false;
    if (tag && !a.tags.some((t) => norm(t) === tag)) return false;
    if (author && norm(a.authorName) !== author) return false;
    if (f.date && istDay(a.createdAt) !== f.date) return false;
    if (words.length) {
      const hay = norm([a.title, a.summary, a.authorName, ...a.tags].join(' '));
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  });
}

const param = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

export function registerListingRoutes(app: Express) {
  app.get('/api/articles', rateLimiter(60, 60_000), async (req: Request, res: Response) => {
    const date = param(req.query.date, 10);
    const query: ListingQuery = {
      category: param(req.query.category, 50) || undefined,
      sub: param(req.query.sub, 40) || undefined,
      tag: param(req.query.tag, 80) || undefined,
      author: param(req.query.author, 120) || undefined,
      q: param(req.query.q, 120) || undefined,
      video: req.query.video === '1',
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined,
    };
    const page = Math.min(500, Math.max(1, Math.floor(Number(req.query.page)) || 1));
    const all = filterArticles(await listPublishedArticles(LISTING_LIMIT), query);
    const size = Number(themeOf((await getPublicSettings()) as any).pageSize) || PAGE_SIZE;
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json({ items: all.slice((page - 1) * size, page * size), total: all.length, page, pageSize: size });
  });

  // The newsroom calls this after publishing, unpublishing or deleting so listings, sitemaps and RSS update.
  app.post('/api/content/changed', requireRole('editor'), rateLimiter(30, 60_000), (_req: Request, res: Response) => {
    clearContentCache();
    res.json({ ok: true });
  });
}
