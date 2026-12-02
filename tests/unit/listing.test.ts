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
