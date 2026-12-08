import { describe, expect, it } from 'vitest';
import { matchRedirect, normalizePath, redirectProblem } from '../../src/utils/redirects';
import { applyPageSeo, hiddenPaths, pageSeoProblem } from '../../src/utils/pageSeo';
import { articlePath, focusChecks, slugify } from '../../src/utils/articleSeo';
import { buildPath, parseRoute } from '../../src/utils/routes';
import { headFor } from '../../src/utils/head';

describe('redirects', () => {
  const rules = [
    { from: '/article/old1', to: '/article/new1', type: 301 as const },
    { from: '/Old-Page/', to: 'https://example.com/x', type: 302 as const },
    { from: '/article/gone', to: '', type: 410 as const },
  ];
  it('matches story links with or without readable words, ignores case, slash and query', () => {
    expect(matchRedirect(rules, '/article/old1/some-words')?.to).toBe('/article/new1');
    expect(matchRedirect(rules, '/old-page')?.type).toBe(302);
    expect(matchRedirect(rules, '/article/gone')?.type).toBe(410);
    expect(matchRedirect(rules, '/article/other')).toBeNull();
    expect(matchRedirect('nonsense', '/x')).toBeNull();
    expect(normalizePath('/National/?page=2')).toBe('/national');
  });
  it('refuses bad rules', () => {
    expect(redirectProblem({ from: '/', to: '/x', type: 301 })).not.toBe('');
    expect(redirectProblem({ from: '/api/x', to: '/x', type: 301 })).not.toBe('');
    expect(redirectProblem({ from: '/a', to: 'javascript:alert(1)', type: 301 })).not.toBe('');
    expect(redirectProblem({ from: '/a', to: '/A/', type: 301 })).not.toBe('');
    expect(redirectProblem({ from: '/article/old1', to: '/b', type: 301 }, rules)).not.toBe('');
    expect(redirectProblem({ from: '/a', to: '', type: 410 })).toBe('');
    expect(redirectProblem({ from: '/a', to: '/b', type: 301 })).toBe('');
  });
});

describe('story search settings', () => {
  it('makes readable URLs and keeps old links working', () => {
    expect(slugify('Gold Rate Today: ₹72,000!')).toBe('gold-rate-today-72-000');
    expect(slugify('सोने का भाव')).toBe('');
    expect(articlePath('abc', 'gold-rate')).toBe('/article/abc/gold-rate');
    expect(articlePath('abc', 'Bad Slug')).toBe('/article/abc');
    const r = parseRoute('/article/abc/gold-rate');
    expect(r).toMatchObject({ page: 'article', value: 'abc', sub: 'gold-rate' });
    expect(buildPath(r)).toBe('/article/abc/gold-rate');
    expect(parseRoute('/article/abc').value).toBe('abc');
  });
  it('uses the readable URL as canonical, the share image, and noindex', () => {
    const a = { id: 'abc', title: 'T', summary: '', category: 'national', imageUrl: '/lead.jpg', imageAltText: '', authorName: '', tags: [], seoTitle: '', seoDescription: '', createdAt: '', updatedAt: '' };
    const h = headFor({ page: 'article', value: 'abc' }, { ...a, urlSlug: 'gold-rate', ogImage: 'https://cdn.example.com/og.jpg', noIndex: true }, 'https://site.in');
    expect(h.canonical).toBe('https://site.in/article/abc/gold-rate');
    expect(h.image).toBe('https://cdn.example.com/og.jpg');
    expect(h.robots).toMatch(/noindex/);
    expect(headFor({ page: 'article', value: 'abc' }, a, 'https://site.in').robots).not.toMatch(/noindex/);
  });
  it('checks the focus keyword like an SEO plugin', () => {
    const c = focusChecks({ keyword: 'gold rate', title: 'Gold rate today', seoTitle: '', desc: 'x', firstPara: 'The gold rate rose', slug: 'gold-rate-today', tags: ['gold rate'], words: 120 });
    const ok = Object.fromEntries(c.map((x) => [x.label, x.ok]));
    expect(ok['In the headline or search title']).toBe(true);
    expect(ok['In the readable URL']).toBe(true);
    expect(ok['In the search description']).toBe(false);
    expect(ok['Story has 300+ words']).toBe(false);
    expect(focusChecks({ keyword: 'सोना', title: '', seoTitle: '', desc: '', firstPara: '', slug: '', tags: [], words: 0 }).some((x) => x.label === 'In the readable URL')).toBe(false);
    expect(focusChecks({ keyword: ' ', title: '', seoTitle: '', desc: '', firstPara: '', slug: '', tags: [], words: 0 })).toEqual([]);
  });
});

describe('page and category SEO', () => {
  const rules = [
    { path: '/Sports/', title: 'Sports news', description: 'All sport', noIndex: false },
    { path: '/about', noIndex: true },
    { path: '/article/x', title: 'not allowed' },
  ];
  const h = { title: 'Auto', description: 'Auto desc', canonical: 'c', robots: 'index, follow', ogType: 'website' as const, structured: [] };
  it('replaces title and description on page 1 only, and hides pages', () => {
    expect(applyPageSeo(h, rules, '/sports')).toMatchObject({ title: 'Sports news', description: 'All sport', robots: 'index, follow' });
    expect(applyPageSeo(h, rules, '/sports', 2).title).toBe('Auto');
    expect(applyPageSeo(h, rules, '/about')).toMatchObject({ title: 'Auto', robots: 'noindex, follow' });
    expect(applyPageSeo({ ...h, robots: 'noindex, nofollow' }, rules, '/about').robots).toBe('noindex, nofollow');
    expect(applyPageSeo(h, rules, '/article/x').title).toBe('Auto');
    expect(applyPageSeo(h, 'junk', '/sports')).toBe(h);
    expect([...hiddenPaths(rules)]).toEqual(['/about']);
  });
  it('refuses story, admin, empty and duplicate rules', () => {
    expect(pageSeoProblem({ path: '/article/abc', title: 't' })).not.toBe('');
    expect(pageSeoProblem({ path: 'sports', title: 't' })).not.toBe('');
    expect(pageSeoProblem({ path: '/sports' })).not.toBe('');
    expect(pageSeoProblem({ path: '/sports', title: 't' }, [{ path: '/SPORTS/', title: 'x' }])).not.toBe('');
    expect(pageSeoProblem({ path: '/', title: 'Home' })).toBe('');
  });
});
