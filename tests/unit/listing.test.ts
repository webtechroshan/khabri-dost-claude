import { describe, expect, it } from 'vitest';
import { filterArticles } from '../../server/listing';
import type { PublicArticle } from '../../server/content';

const art = (over: Partial<PublicArticle>): PublicArticle => ({
  id: 'x', title: '', summary: '', category: 'national', imageUrl: '', imageAltText: '', authorName: '', tags: [],
  seoTitle: '', seoDescription: '', createdAt: '2026-11-30T20:00:00Z', updatedAt: '', isBreaking: false, videoUrl: '', authorRole: '', authorUid: '', subcategory: '', ...over,
});

describe('filterArticles', () => {
  const items = [
    art({ id: 'a', title: 'चुनाव परिणाम घोषित', category: 'politics', tags: ['चुनाव'], authorName: 'राम कुमार' }),
    art({ id: 'b', title: 'क्रिकेट मैच', category: 'sports', videoUrl: 'https://youtu.be/x', createdAt: '2026-11-29T10:00:00Z' }),
  ];
  it('filters by sub-category', () => {
    const list = [art({ id: 's1', category: 'state', subcategory: 'up' }), art({ id: 's2', category: 'state', subcategory: 'bihar' })];
    expect(filterArticles(list, { category: 'state', sub: 'up' }).map((a) => a.id)).toEqual(['s1']);
  });
  it('filters by category, tag, author and video', () => {
    expect(filterArticles(items, { category: 'sports' }).map((a) => a.id)).toEqual(['b']);
    expect(filterArticles(items, { tag: '#चुनाव' }).map((a) => a.id)).toEqual(['a']);
    expect(filterArticles(items, { author: ' राम कुमार ' }).map((a) => a.id)).toEqual(['a']);
    expect(filterArticles(items, { video: true }).map((a) => a.id)).toEqual(['b']);
  });
  it('searches all words in title, summary, author and tags', () => {
    expect(filterArticles(items, { q: 'चुनाव परिणाम' }).map((a) => a.id)).toEqual(['a']);
    expect(filterArticles(items, { q: 'चुनाव क्रिकेट' })).toEqual([]);
  });
  it('matches the publish day in India time', () => {
    // 20:00 UTC on 30 Nov is 01:30 on 1 Dec in India.
    expect(filterArticles(items, { date: '2026-12-01' }).map((a) => a.id)).toEqual(['a']);
    expect(filterArticles(items, { date: '2026-11-29' }).map((a) => a.id)).toEqual(['b']);
  });
});

import { mergeFresh } from '../../server/content';
import { buildSitemap } from '../../server/seo';

describe('cache refresh after an edit', () => {
  it('keeps older articles, replaces the newest part, drops one that was unpublished', () => {
    const old = [art({ id: 'a', createdAt: '2026-12-03T10:00:00Z' }), art({ id: 'gone', createdAt: '2026-12-03T09:00:00Z' }), art({ id: 'b', createdAt: '2026-12-01T00:00:00Z' })];
    const fresh = [art({ id: 'new', createdAt: '2026-12-03T11:00:00Z' }), art({ id: 'a', title: 'सुधरा', createdAt: '2026-12-03T10:00:00Z' }), art({ id: 'c', createdAt: '2026-12-02T00:00:00Z' })];
    const out = mergeFresh(fresh, old);
    expect(out.map((x) => x.id)).toEqual(['new', 'a', 'c', 'b']);
    expect(out[1].title).toBe('सुधरा');
  });
});

describe('sitemap sub-categories', () => {
  it('lists only state pages that have articles', () => {
    const xml = buildSitemap([art({ id: 'x', category: 'state', subcategory: 'bihar' })]);
    expect(xml).toContain('/category/state/bihar<');
    expect(xml).not.toContain('/category/state/up<');
  });
});
