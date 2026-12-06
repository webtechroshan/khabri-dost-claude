import { describe, expect, it } from 'vitest';
import { pickTrending, trendingSettings } from '../../src/utils/homeSections';

const now = Date.parse('2026-12-06T12:00:00Z');
const day = 86400_000;
const art = (id: string, ageDays: number, views: number, isTrending = false) =>
  ({ id, publishedAt: new Date(now - ageDays * day).toISOString(), viewsCount: views, isTrending }) as any;

describe('homepage trending', () => {
  it('editor picks first, then real reads of the last 7 days; never unread or old stories', () => {
    const list = [art('new-unread', 0, 0), art('pick', 1, 0, true), art('read-5', 2, 5), art('read-9', 3, 9), art('old', 10, 99), art('old-pick', 9, 0, true)];
    expect(pickTrending(list, 5, now).map((a) => a.id)).toEqual(['pick', 'read-9', 'read-5']);
    expect(pickTrending(list, 2, now).map((a) => a.id)).toEqual(['pick', 'read-9']);
  });
  it('settings default to on, hero_grid, 5 stories, clamped to 3–8', () => {
    expect(trendingSettings()).toMatchObject({ enabled: true, style: 'hero_grid', count: 5 });
    expect(trendingSettings({ displayStyle: 'nope' as any, itemCount: 50 })).toMatchObject({ style: 'hero_grid', count: 8 });
    expect(trendingSettings({ enabled: false, displayStyle: 'carousel', itemCount: 1 })).toMatchObject({ enabled: false, style: 'carousel', count: 3 });
  });
});
