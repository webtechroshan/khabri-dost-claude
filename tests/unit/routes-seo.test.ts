// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { parseRoute, buildPath, legacyRedirect } from '../../src/utils/routes';
import { headFor, renderHead, injectHead, buildSitemap, buildNewsSitemap, buildRss, buildRobots, jsonLd } from '../../server/seo';
import { applySeo } from '../../src/utils/head';
import { themeOf } from '../../src/utils/themeOptions';
import { toArticle, type PublicArticle } from '../../server/content';
import { isArticlePubliclyVisible } from '../../src/utils/articleVisibility';

describe('routes', () => {
  it.each([
    ['/', 'home'],
    ['/sports', 'category'],
    ['/unknown', 'not-found'],
    ['/article/art_1', 'article'],
    ['/author/राहुल%20शर्मा', 'author'],
    ['/tag/चुनाव', 'tag'],
    ['/search', 'search'],
    ['/live', 'live'],
    ['/epaper', 'epaper'],
    ['/privacy-policy', 'policy'],
    ['/editorial-policy', 'policy'],
    ['/nope/nope', 'not-found'],
    ['/article', 'not-found'],
  ])('%s → %s', (path, page) => {
    expect(parseRoute(path).page).toBe(page);
  });

  it('round-trips paths', () => {
    for (const p of ['/', '/sports', '/article/art_1', '/live', '/epaper', '/about', '/privacy-policy', '/terms']) {
      expect(buildPath(parseRoute(p))).toBe(p);
    }
    expect(buildPath(parseRoute('/sports', '?page=3'))).toBe('/sports?page=3');
    expect(buildPath(parseRoute('/author/A%20B'))).toBe('/author/A%20B');
  });

  it('decodes author names and search queries', () => {
    expect(parseRoute('/author/%E0%A4%B0%E0%A4%BE%E0%A4%AE').value).toBe('राम');
    expect(parseRoute('/search', '?q=बजट').value).toBe('बजट');
  });

  it.each([
    ['/', '?article=abc', '', '/article/abc'],
    ['/', '', '#epaper-2026-10-21', '/epaper'],
    ['/', '', '#live', '/live'],
    ['/', '', '#corrections', '/corrections-policy'],
    ['/', '', '#category/sports', '/sports'],
    ['/live-feed', '', '', '/live'],
    ['/category/sports', '?page=2', '', '/sports?page=2'],
    ['/category/state/up', '', '', '/state/up'],
    ['/terms-of-service', '', '', '/terms'],
    ['/', '', '', null],
    ['/about', '', '', null],
  ])('legacy %s%s%s → %s', (p, s, h, out) => {
    expect(legacyRedirect(p, s, h)).toBe(out);
  });
});

const sample: PublicArticle = {
  id: 'art_1',
  title: 'बजट 2026: <किसानों> के लिए "नई" योजना',
  summary: 'सरकार ने किसानों के लिए नई योजना की घोषणा की।',
  category: 'business',
  imageUrl: 'https://cdn.example/a.jpg',
  imageAltText: 'संसद भवन',
  authorName: 'राम कुमार',
  tags: ['बजट'],
  seoTitle: '',
  seoDescription: '',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  isBreaking: false,
  videoUrl: '',
  authorRole: '',
  authorUid: '',
  subcategory: '',
};

describe('head tags', () => {
  it('article head has escaped title, canonical, OG and NewsArticle JSON-LD', () => {
    const h = headFor(parseRoute('/article/art_1'), sample);
    const html = renderHead(h);
    expect(html).toContain('<link rel="canonical" href="https://khabridost.com/business/art_1" />');
    expect(html).toContain('&lt;किसानों&gt;');
    expect(html).not.toContain('<किसानों>');
    expect(html).toContain('<meta property="og:type" content="article" />');
    expect(html).toContain('max-image-preview:large');
    const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const article = ld.find((d) => d['@type'] === 'NewsArticle');
    expect(article.author[0]).toMatchObject({ name: 'राम कुमार', url: 'https://khabridost.com/author/%E0%A4%B0%E0%A4%BE%E0%A4%AE%20%E0%A4%95%E0%A5%81%E0%A4%AE%E0%A4%BE%E0%A4%B0' });
    expect(article.image).toEqual(['https://cdn.example/a.jpg']);
    expect(ld.some((d) => d['@type'] === 'BreadcrumbList')).toBe(true);
  });

  it('JSON-LD cannot close the script tag', () => {
    expect(jsonLd({ x: '</script><script>alert(1)</script>' })).not.toContain('</script><script>');
  });

  it('search and 404 pages are noindex; 404 has no canonical', () => {
    expect(renderHead(headFor(parseRoute('/search', '?q=x')))).toContain('noindex');
    const nf = renderHead(headFor({ page: 'not-found' }));
    expect(nf).toContain('noindex');
    expect(nf).not.toContain('rel="canonical"');
  });

  it('every page type gets a distinct title', () => {
    const paths = ['/', '/sports', '/live', '/epaper', '/about', '/contact', '/privacy-policy', '/terms', '/archive', '/submit-news'];
    const titles = paths.map((p) => headFor(parseRoute(p)).title);
    expect(new Set(titles).size).toBe(paths.length);
  });

  it('injects between markers', () => {
    const t = '<head><!--kd:head--><title>old</title><!--/kd:head--></head>';
    expect(injectHead(t, '<title>new</title>')).toBe('<head><!--kd:head-->\n    <title>new</title>\n    <!--/kd:head--></head>');
  });
});

describe('feeds', () => {
  const parse = (xml: string) => new DOMParser().parseFromString(xml, 'application/xml');
  it('sitemap, news sitemap and RSS are well-formed XML with escaped titles', () => {
    for (const xml of [buildSitemap([sample]), buildNewsSitemap([sample]), buildRss([sample])]) {
      const doc = parse(xml);
      expect(doc.getElementsByTagName('parsererror').length).toBe(0);
    }
    expect(buildRss([sample])).toContain('&lt;किसानों&gt;');
  });
  it('news sitemap only lists the last 48 hours', () => {
    const old = { ...sample, id: 'old', createdAt: new Date(Date.now() - 72 * 3600_000).toISOString() };
    const xml = buildNewsSitemap([sample, old]);
    expect(xml).toContain('/business/art_1');
    expect(xml).not.toContain('/business/old');
  });
});

describe('content mapping and visibility', () => {
  it('only published Firestore documents become public articles', () => {
    const doc = (status?: string) => ({
      name: 'projects/p/databases/d/documents/articles/a1',
      fields: { title: { stringValue: 'शीर्षक' }, ...(status ? { status: { stringValue: status } } : {}) },
    });
    expect(toArticle(doc('published'))?.id).toBe('a1');
    expect(toArticle(doc('draft'))).toBeNull();
    expect(toArticle(doc())).toBeNull();
  });
  it('isArticlePubliclyVisible hides drafts and future-scheduled articles', () => {
    expect(isArticlePubliclyVisible({ status: 'published' })).toBe(true);
    expect(isArticlePubliclyVisible({ status: 'draft' })).toBe(false);
    expect(isArticlePubliclyVisible({ status: undefined })).toBe(false);
    expect(isArticlePubliclyVisible({ status: 'published', scheduledFor: new Date(Date.now() + 3600_000).toISOString() })).toBe(false);
  });
});

import { parseRoute as parseR, buildPath as buildP } from '../../src/utils/routes';

describe('sub-category routes', () => {
  it('parses and builds /state/up, and rejects unknown subs', () => {
    expect(parseR('/state/up', '?page=2')).toMatchObject({ page: 'category', value: 'state', sub: 'up', pageNumber: 2 });
    expect(buildP({ page: 'category', value: 'state', sub: 'up', pageNumber: 2 })).toBe('/state/up?page=2');
    // Not a section: read as a story's words under /state (404 from the server when there is none).
    expect(parseR('/state/goa', '')).toMatchObject({ page: 'article', value: 'goa', category: 'state' });
    expect(parseR('/state/goa/x', '').page).toBe('not-found');
    expect(parseR('/state/west-bengal', '')).toMatchObject({ page: 'category', sub: 'west-bengal' });
    expect(parseR('/sports/up/x', '').page).toBe('not-found');
  });
});

describe('Settings → SEO & feeds', () => {
  const th = (o: Record<string, unknown>) => themeOf({ themeOptions: o } as any);
  const art = (id: string): PublicArticle => toArticle({ name: `x/${id}`, fields: { title: { stringValue: id }, status: { stringValue: 'published' }, createdAt: { stringValue: new Date().toISOString() } } })!;

  it('changes nothing with default settings', () => {
    const h = headFor(parseRoute('/sports'));
    expect(applySeo(h, parseRoute('/sports'), th({}))).toEqual(h);
  });

  it('applies homepage title, separator, share image, X handle, App ID and hide', () => {
    const o = th({ seoHomeTitle: ' Home T ', seoHomeDesc: 'Home D', seoSep: '-', seoShareImg: '/share.jpg', seoX: '@kd_news', seoFbApp: '123456', seoHide: true });
    const home = applySeo(headFor({ page: 'home' }), { page: 'home' }, o, '', 'https://ex.com');
    expect(home).toMatchObject({ title: 'Home T', description: 'Home D', image: 'https://ex.com/share.jpg', twitterSite: '@kd_news', fbAppId: '123456', robots: 'noindex, nofollow' });
    const cat = applySeo(headFor(parseRoute('/sports')), parseRoute('/sports'), o);
    expect(cat.title.endsWith(' - खबरी दोस्त')).toBe(true);
    const html = renderHead(home);
    expect(html).toContain('<meta name="twitter:site" content="@kd_news" />');
    expect(html).toContain('<meta property="fb:app_id" content="123456" />');
  });

  it('rejects unsafe or malformed values and falls back to the logo', () => {
    const o = th({ seoShareImg: 'javascript:alert(1)', seoX: 'bad handle!', seoFbApp: 'abc' });
    const h = applySeo(headFor({ page: 'home' }), { page: 'home' }, o, 'https://cdn.ex/logo.png');
    expect(h.image).toBe('https://cdn.ex/logo.png');
    expect(h.twitterSite).toBeUndefined();
    expect(h.fbAppId).toBeUndefined();
    expect(applySeo(headFor({ page: 'home' }), { page: 'home' }, o, '//evil.ex/x.png').image).toBeUndefined();
  });

  it('feeds, sitemap and robots follow the options', () => {
    const list = Array.from({ length: 60 }, (_, i) => art(`a${i}`));
    expect((buildRss(list, 20).match(/<item>/g) || []).length).toBe(20);
    expect(buildNewsSitemap(list, Date.now(), 'My Paper')).toContain('<news:name>My Paper</news:name>');
    expect(buildSitemap(list, false)).not.toContain('/sports<');
    expect(buildSitemap(list)).toContain('/sports<');
    // Hidden: pages stay crawlable so the noindex tag is seen; no sitemap is advertised.
    expect(buildRobots(true)).not.toMatch(/Disallow: \/\n/);
    expect(buildRobots(true)).not.toContain('Sitemap:');
    expect(buildRobots()).toContain('Allow: /');
    expect(th({ pageSize: '24' }).pageSize).toBe('24');
    expect(th({ pageSize: '7' }).pageSize).toBe('20');
  });
});
