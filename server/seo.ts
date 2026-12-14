import { setTaxonomy, taxonomyFrom, taxonomy, storyCategories } from '../src/utils/subcategories';
/**
 * Search and sharing: per-URL <head> tags, HTTP status codes, sitemaps, RSS and robots.txt.
 * Only published articles (read through Firestore rules) are ever listed.
 */
import type { Express, Request, Response } from 'express';
import { parseRoute, legacyRedirect, buildPath, POLICY_PATHS, type Route } from '../src/utils/routes';
import { articlePath, validSlug } from '../src/utils/articleSeo';
import { applyPageSeo, hiddenPaths } from '../src/utils/pageSeo';
import { matchRedirect, normalizePath } from '../src/utils/redirects';
import { headFor as sharedHeadFor, applySeo, verifyToken, SITE_NAME, SITE_NAME_EN, CATEGORY_LABELS, DEFAULT_DESCRIPTION, clip, type HeadData } from '../src/utils/head';
import { siteUrl } from './config';
import { listPublishedArticles, getPublishedArticleByKey, listLiveBlogs, listAuthors, getPublicSettings, type PublicArticle, type PublicLiveBlog, type PublicAuthor } from './content';
import { organizationPolicyLinks } from '../src/utils/policies';
import { themeOf } from '../src/utils/themeOptions';

export const escapeHtml = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const escapeXml = escapeHtml;

/** JSON for a <script type="application/ld+json"> block that cannot break out of the tag. */
export const jsonLd = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

export { SITE_NAME, SITE_NAME_EN, CATEGORY_LABELS, type HeadData };

/** Head data for a route on this site (base URL from SITE_URL). */
export const headFor = (route: Route, article?: PublicArticle | null): HeadData => sharedHeadFor(route, article, siteUrl());

export function renderHead(h: HeadData): string {
  const tags = [
    `<title>${escapeHtml(h.title)}</title>`,
    `<meta name="description" content="${escapeHtml(h.description)}" />`,
    `<meta name="robots" content="${escapeHtml(h.robots)}" />`,
    h.canonical ? `<link rel="canonical" href="${escapeHtml(h.canonical)}" />` : '',
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="hi_IN" />`,
    `<meta property="og:type" content="${h.ogType}" />`,
    `<meta property="og:title" content="${escapeHtml(h.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(h.description)}" />`,
    h.canonical ? `<meta property="og:url" content="${escapeHtml(h.canonical)}" />` : '',
    h.image ? `<meta property="og:image" content="${escapeHtml(h.image)}" />` : '',
    h.image && h.imageAlt ? `<meta property="og:image:alt" content="${escapeHtml(h.imageAlt)}" />` : '',
    h.published ? `<meta property="article:published_time" content="${escapeHtml(h.published)}" />` : '',
    h.modified ? `<meta property="article:modified_time" content="${escapeHtml(h.modified)}" />` : '',
    h.section ? `<meta property="article:section" content="${escapeHtml(h.section)}" />` : '',
    `<meta name="twitter:card" content="${h.image ? 'summary_large_image' : 'summary'}" />`,
    h.twitterSite ? `<meta name="twitter:site" content="${escapeHtml(h.twitterSite)}" />` : '',
    h.fbAppId ? `<meta property="fb:app_id" content="${escapeHtml(h.fbAppId)}" />` : '',
    h.googleVerify ? `<meta name="google-site-verification" content="${escapeHtml(h.googleVerify)}" />` : '',
    h.bingVerify ? `<meta name="msvalidate.01" content="${escapeHtml(h.bingVerify)}" />` : '',
    ...h.structured.map(jsonLd),
  ];
  return tags.filter(Boolean).join('\n    ');
}

/** Replace the block between the head markers in index.html. */
export function injectHead(template: string, headHtml: string): string {
  const re = /<!--kd:head-->[\s\S]*?<!--\/kd:head-->/;
  return re.test(template) ? template.replace(re, `<!--kd:head-->\n    ${headHtml}\n    <!--/kd:head-->`) : template;
}

export interface PageResult {
  status: number;
  redirect?: string;
  head: HeadData;
}

const normName = (s: string) => s.normalize('NFC').trim().toLocaleLowerCase('hi');

/** schema.org Person for a public author profile. */
export function personJsonLd(a: PublicAuthor, base = siteUrl()) {
  return {
    '@type': 'Person',
    name: a.name,
    url: `${base}${buildPath({ page: 'author', value: a.name })}`,
    ...(a.role ? { jobTitle: a.role } : {}),
    ...(a.bio ? { description: clip(a.bio, 300) } : {}),
    ...(a.photoUrl ? { image: a.photoUrl.startsWith('/') ? `${base}${a.photoUrl}` : a.photoUrl } : {}),
    ...(a.expertise.length ? { knowsAbout: a.expertise } : {}),
    ...(a.links.length ? { sameAs: a.links } : {}),
    worksFor: { '@id': `${base}/#organization` },
  };
}

/**
 * Add what only the live data knows to a page's structured data: the publisher's published policies, logo,
 * social profiles and masthead; full Person data for bylines that have a public profile.
 */
export function enrichStructured(structured: HeadData['structured'], settings: Record<string, any> | null, authors: PublicAuthor[], base = siteUrl()) {
  const hf = settings?.headerFooter || {};
  const social = Object.values((hf.socialLinks || {}) as Record<string, unknown>).filter((u): u is string => typeof u === 'string' && /^https?:\/\//.test(u));
  const logo = typeof hf.logoUrl === 'string' && hf.logoUrl ? (hf.logoUrl.startsWith('/') ? `${base}${hf.logoUrl}` : hf.logoUrl) : '';
  const org = (o: Record<string, unknown>) => ({
    ...o,
    ...organizationPolicyLinks(settings as any, base, authors.length > 0),
    ...(logo ? { logo: { '@type': 'ImageObject', url: logo } } : {}),
    ...(social.length ? { sameAs: social } : {}),
  });
  const byName = new Map(authors.map((a) => [normName(a.name), a]));
  return structured.map((item) => {
    const it = item as Record<string, any>;
    if (it['@type'] === 'NewsMediaOrganization') return org(it);
    if (it['@type'] !== 'NewsArticle') return it;
    return {
      ...it,
      publisher: it.publisher ? org(it.publisher) : it.publisher,
      author: Array.isArray(it.author)
        ? it.author.map((p: Record<string, any>) => {
            const a = byName.get(normName(String(p.name || '')));
            return a ? personJsonLd(a, base) : p;
          })
        : it.author,
    };
  });
}

/** Decide status code, redirect and head tags for a page request. */
export async function resolvePage(pathname: string, search: string): Promise<PageResult> {
  // SEO → Redirects (managed by admins) come first, so a moved or deleted story answers 301/302/410.
  const stored = await getPublicSettings();
  // Admin-made categories (settings) decide which /<category> pages exist.
  setTaxonomy(taxonomyFrom(stored?.headerFooter));
  const rule = matchRedirect(stored?.redirects, pathname);
  if (rule?.type === 410) return { status: 410, head: headFor({ page: 'not-found' }) };
  if (rule) return { status: rule.type, redirect: rule.to.trim(), head: headFor({ page: 'home' }) };
  const page = await resolveBasePage(pathname, search);
  if (page.redirect || page.status !== 200) return page;
  const [settings, authors] = await Promise.all([getPublicSettings(), listAuthors()]);
  const route = parseRoute(pathname, search);
  const th = themeOf(settings as any);
  if (!th.writerPages && (route.page === 'author' || route.page === 'team')) return { status: 404, head: headFor({ page: 'not-found' }) };
  // Writer pages off: no links to them in structured data either.
  let head = { ...page.head, structured: enrichStructured(page.head.structured, settings, th.writerPages ? authors : []) };
  // Maintenance mode: tell crawlers the site is down for a short while, so nothing is dropped from the index.
  if (th.maintOn) return { ...page, status: 503, head: { ...head, robots: 'noindex, nofollow' } };
  if (route.page === 'author') {
    const a = authors.find((x) => normName(x.name) === normName(route.value || ''));
    if (a) {
      head = {
        ...head,
        description: clip(a.bio || `${a.name}${a.role ? `, ${a.role}` : ''} — ${SITE_NAME}`, 160),
        image: a.photoUrl ? (a.photoUrl.startsWith('/') ? `${siteUrl()}${a.photoUrl}` : a.photoUrl) : head.image,
        structured: [...head.structured, { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: personJsonLd(a) }],
      };
    }
  }
  const catDesc = route.page === 'category' && !route.sub ? String(settings?.headerFooter?.categoryDescriptions?.[route.value || ''] || '').trim() : '';
  if (catDesc) head = { ...head, description: clip(catDesc, 160) };
  if (route.page === 'category' && route.sub) {
    const any = (await listPublishedArticles()).some((a) => a.category === route.value && a.subcategory === route.sub);
    if (!any) head = { ...head, robots: 'noindex, follow' };
  }
  if (route.page === 'team') head = { ...head, description: `${SITE_NAME} की संपादकीय टीम: रिपोर्टर और संपादक।` };
  const g = settings?.googleServices || {};
  head = { ...head, googleVerify: verifyToken(g.searchConsoleVerification), bingVerify: verifyToken(g.bingVerification) };
  const seo = applySeo(head, route, th, String(settings?.headerFooter?.logoUrl || ''), siteUrl());
  return { ...page, head: applyPageSeo(seo, settings?.pageSeo, pathname, route.pageNumber) };
}

async function resolveBasePage(pathname: string, search: string): Promise<PageResult> {
  const redirect = legacyRedirect(pathname, search);
  if (redirect && redirect !== pathname) return { status: 301, redirect, head: headFor({ page: 'home' }) };
  const route = parseRoute(pathname, search);
  if (route.page === 'not-found') {
    // Old WordPress links (/narendra-modi/<words>/): the last part may be a story's readable words.
    const last = pathname.split('/').filter(Boolean).pop() || '';
    const found = validSlug(last) ? await getPublishedArticleByKey(last) : null;
    if (found?.state === 'found') return { status: 301, redirect: articlePath(found.item), head: headFor({ page: 'home' }) };
    return { status: 404, head: headFor(route) };
  }
  if (route.page === 'article') {
    const result = await getPublishedArticleByKey(route.value || '');
    if (result.state === 'missing') return { status: 404, head: headFor({ page: 'not-found' }) };
    // One address per story: /article/<id>, a renamed or moved story's old address → its current one.
    const own = result.state === 'found' ? articlePath(result.item) : '';
    // Case-sensitive: story ids may hold capitals (normalizePath lower-cases, which would loop).
    const here = (() => { try { return decodeURIComponent(pathname); } catch { return pathname; } })().replace(/\/+$/, '');
    if (own && decodeURIComponent(own) !== here) return { status: 301, redirect: own, head: headFor({ page: 'home' }) };
    return { status: 200, head: headFor(route, result.state === 'found' ? result.item : null) };
  }
  if (route.page === 'live') {
    const blogs = await listLiveBlogs();
    const blog = blogs.find((b) => b.isLive) || blogs[0];
    const head = headFor(route);
    if (!blog) return { status: 200, head };
    return {
      status: 200,
      head: {
        ...head,
        title: `${blog.isLive ? 'LIVE: ' : ''}${clip(blog.title, 80)} | ${SITE_NAME}`,
        description: clip(blog.summary || blog.title, 160),
        image: blog.coverImage || head.image,
        structured: [...head.structured, liveBlogJsonLd(blog)],
      },
    };
  }
  return { status: 200, head: headFor(route) };
}

/** schema.org LiveBlogPosting for the /live page (newest 50 updates). */
export function liveBlogJsonLd(blog: PublicLiveBlog, base = siteUrl()) {
  const url = `${base}/live`;
  return {
    '@context': 'https://schema.org',
    '@type': 'LiveBlogPosting',
    '@id': `${url}#${blog.id}`,
    url,
    headline: clip(blog.title, 110),
    description: clip(blog.summary || blog.title, 300),
    inLanguage: 'hi-IN',
    ...(blog.coverImage ? { image: [blog.coverImage] } : {}),
    coverageStartTime: blog.startedAt || undefined,
    ...(blog.isLive ? {} : { coverageEndTime: blog.lastUpdatedAt || blog.startedAt || undefined }),
    dateModified: blog.lastUpdatedAt || blog.startedAt || undefined,
    publisher: { '@type': 'NewsMediaOrganization', name: SITE_NAME, url: `${base}/` },
    liveBlogUpdate: [...blog.updates]
      .sort((a, b) => Date.parse(b.createdAt || '0') - Date.parse(a.createdAt || '0'))
      .slice(0, 50)
      .map((u) => ({
        '@type': 'BlogPosting',
        headline: clip(u.title || u.content, 110),
        ...(u.createdAt ? { datePublished: u.createdAt } : {}),
        articleBody: clip(u.content, 1000),
      })),
  };
}

const day = (iso: string) => (iso && !Number.isNaN(Date.parse(iso)) ? new Date(iso).toISOString() : new Date().toISOString());

export function buildSitemap(articles: PublicArticle[], categories = true, team = true, hidden: Set<string> = new Set()): string {
  const now = new Date().toISOString();
  const urls: Array<{ loc: string; lastmod: string }> = [
    { loc: `${siteUrl()}/`, lastmod: articles[0]?.updatedAt ? day(articles[0].updatedAt) : now },
    ...(categories ? storyCategories() : []).map((c) => ({ loc: `${siteUrl()}/${c}`, lastmod: now })),
    // Only sub-category pages that have articles (empty ones would look thin to search engines).
    ...storyCategories().map((c) => [c, taxonomy().subs[c] || []] as const).flatMap(([c, subs]) =>
      subs.filter((s) => categories && articles.some((a) => a.category === c && a.subcategory === s.id)).map((s) => ({ loc: `${siteUrl()}/${c}/${s.id}`, lastmod: now }))
    ),
    ...['/live', '/epaper', '/archive', '/shorts', '/about', ...(team ? ['/team'] : []), '/contact', '/submit-news', ...Object.values(POLICY_PATHS)].map((p) => ({
      loc: `${siteUrl()}${p}`,
      lastmod: now,
    })),
    ...articles.filter((a) => !a.noIndex).map((a) => ({ loc: `${siteUrl()}${articlePath(a)}`, lastmod: day(a.updatedAt) })),

  ].filter((u) => !hidden.has(normalizePath(u.loc.slice(siteUrl().length) || '/')));
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${escapeXml(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n') +
    `\n</urlset>\n`
  );
}

export function buildNewsSitemap(articles: PublicArticle[], nowMs = Date.now(), name = SITE_NAME): string {
  const cutoff = nowMs - 48 * 3600_000;
  const recent = articles.filter((a) => !a.noIndex && Date.parse(a.createdAt) >= cutoff).slice(0, 1000);
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" ` +
    `xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n` +
    recent
      .map(
        (a) =>
          `  <url><loc>${escapeXml(`${siteUrl()}${articlePath(a)}`)}</loc><news:news>` +
          `<news:publication><news:name>${escapeXml(name)}</news:name><news:language>hi</news:language></news:publication>` +
          `<news:publication_date>${day(a.createdAt)}</news:publication_date><news:title>${escapeXml(a.title)}</news:title>` +
          `</news:news></url>`
      )
      .join('\n') +
    `\n</urlset>\n`
  );
}

export function buildRss(articles: PublicArticle[], count = 50): string {
  const items = articles.slice(0, count).map((a) => {
    const link = `${siteUrl()}${articlePath(a)}`;
    return (
      `    <item>\n      <title>${escapeXml(a.title)}</title>\n      <link>${escapeXml(link)}</link>\n` +
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>\n` +
      (a.summary ? `      <description>${escapeXml(clip(a.summary, 300))}</description>\n` : '') +
      `      <category>${escapeXml(CATEGORY_LABELS[a.category] || a.category)}</category>\n` +
      `      <pubDate>${new Date(Date.parse(a.createdAt) || Date.now()).toUTCString()}</pubDate>\n    </item>`
    );
  });
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n` +
    `    <title>${escapeXml(SITE_NAME)}</title>\n    <link>${escapeXml(siteUrl())}/</link>\n` +
    `    <description>${escapeXml(DEFAULT_DESCRIPTION)}</description>\n    <language>hi</language>\n` +
    `    <atom:link href="${escapeXml(siteUrl())}/rss.xml" rel="self" type="application/rss+xml" />\n` +
    (items.length ? `${items.join('\n')}\n` : '') +
    `  </channel>\n</rss>\n`
  );
}

/**
 * Hidden site: crawling stays allowed so search engines can read each page's noindex (a robots.txt
 * block would hide that tag and pages could stay listed); only the sitemap lines go.
 * https://developers.google.com/search/docs/crawling-indexing/block-indexing
 */
export const buildRobots = (hide = false) =>
  `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\nDisallow: /search\nDisallow: /api/\n` +
  (hide ? '' : `\nSitemap: ${siteUrl()}/sitemap.xml\nSitemap: ${siteUrl()}/news-sitemap.xml\n`);

/** ads.txt: the Google line from the AdSense publisher ID, then any lines the owner adds for other ad networks. */
export function buildAdsTxt(publisherId = '', extra = ''): string {
  const lines: string[] = [];
  const pub = publisherId.trim().match(/^ca-(pub-\d{10,20})$/)?.[1];
  if (pub) lines.push(`google.com, ${pub}, DIRECT, f08c47fec0942fa0`);
  for (const raw of extra.split(/\r?\n/)) {
    const l = raw.trim();
    if (l && l.length <= 200 && /^[\x20-\x7e]+$/.test(l) && !lines.includes(l)) lines.push(l);
  }
  return lines.length ? `${lines.slice(0, 100).join('\n')}\n` : '';
}

export function registerSeoRoutes(app: Express) {
  const xml = (res: Response, body: string, maxAge: number) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', `public, max-age=${maxAge}`);
    res.status(200).send(body);
  };
  const theme = async () => themeOf((await getPublicSettings()) as any);
  app.get('/sitemap.xml', async (_req: Request, res: Response) => {
    const settings = await getPublicSettings();
    const th = themeOf(settings as any);
    setTaxonomy(taxonomyFrom(settings?.headerFooter));
    xml(res, buildSitemap(await listPublishedArticles(), th.sitemapCats !== false, th.writerPages !== false, hiddenPaths((settings as any)?.pageSeo)), 1800);
  });
  app.get('/news-sitemap.xml', async (_req: Request, res: Response) =>
    xml(res, buildNewsSitemap(await listPublishedArticles(100), Date.now(), String((await theme()).seoNewsName || '') || SITE_NAME), 600)
  );
  app.get('/rss.xml', async (_req: Request, res: Response) => xml(res, buildRss(await listPublishedArticles(100), Number((await theme()).rssCount) || 50), 900));
  app.get('/robots.txt', async (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(buildRobots((await theme()).seoHide === true));
  });
  app.get('/ads.txt', async (_req: Request, res: Response) => {
    const g = ((await getPublicSettings()) || {}).googleServices || {};
    const body = buildAdsTxt(String(g.adsenseClientId || ''), String(g.adsTxtExtra || ''));
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(body ? 200 : 404).send(body || 'No ads.txt lines are set (Newsroom → Google → Services).\n');
  });
}
