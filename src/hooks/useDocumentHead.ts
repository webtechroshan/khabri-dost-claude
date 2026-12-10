import { useEffect } from 'react';
import { applyPageSeo } from '../utils/pageSeo';
import { applySeo, clip, headFor, type HeadArticle } from '../utils/head';
import { parseRoute, type Route } from '../utils/routes';
import type { NewsArticle } from '../types/news';

const setMeta = (attr: 'name' | 'property', key: string, value?: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!value) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
};

/** SITE_URL as the server wrote it in the first page's canonical link, so both build the same URLs; else this page's origin. */
const SITE_BASE = (() => {
  if (typeof document === 'undefined') return '';
  try {
    const href = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    return new URL(href || window.location.href).origin;
  } catch {
    return window.location.origin;
  }
})();

const setCanonical = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
};

export const toHeadArticle = (a: NewsArticle): HeadArticle => ({
  id: a.id,
  title: a.title,
  summary: a.summary || '',
  category: a.category,
  imageUrl: a.imageUrl || '',
  imageAltText: a.imageAltText || '',
  authorName: a.authorName || '',
  tags: a.tags || [],
  seoTitle: a.seoTitle || '',
  seoDescription: a.seoDescription || '',
  createdAt: a.publishedAt || a.createdAt,
  updatedAt: a.updatedAt || a.publishedAt || a.createdAt,
  videoUrl: a.videoUrl || '',
  urlSlug: a.urlSlug || '',
  ogImage: a.ogImage || '',
  noIndex: a.noIndex === true,
});

/**
 * Keeps <title>, description, robots and canonical in step with in-app navigation, using the same
 * rules as the server (`src/utils/head.ts`). `path` is null for a page that keeps the typed URL (404).
 */
export function useDocumentHead(
  path: string | null,
  article: NewsArticle | null,
  notFound: boolean,
  categoryDescriptions?: Record<string, string>,
  theme: Record<string, unknown> = {},
  logoUrl = '',
  pageSeo?: unknown,
  /** Changes when the site name or categories change, so the tags are rebuilt. */
  siteKey = ''
) {
  useEffect(() => {
    const url = new URL(path || window.location.pathname + window.location.search, window.location.origin);
    const route = notFound ? ({ page: 'not-found' } as const) : parseRoute(url.pathname, url.search);
    const origin = SITE_BASE;
    let h = headFor(route, route.page === 'article' && article ? toHeadArticle(article) : null, origin);
    // Same as the server: an editor-written category description replaces the generic one.
    const catDesc = route.page === 'category' && !route.sub ? (categoryDescriptions?.[route.value || ''] || '').trim() : '';
    if (catDesc) h.description = clip(catDesc, 160);
    h = applySeo(h, route, theme, logoUrl, origin);
    h = applyPageSeo(h, pageSeo, url.pathname, (route as Route).pageNumber);
    document.title = h.title;
    setMeta('name', 'description', h.description);
    setMeta('name', 'robots', h.robots);
    setCanonical(h.canonical);
    setMeta('property', 'og:title', h.title);
    setMeta('property', 'og:description', h.description);
    setMeta('property', 'og:url', h.canonical);
    setMeta('property', 'og:type', h.ogType);
    setMeta('property', 'og:image', h.image);
  }, [path, article?.id, article?.title, notFound, categoryDescriptions, theme, logoUrl, pageSeo, siteKey]);
}
