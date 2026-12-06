import type { NewsArticle, TrendingSectionConfig } from '../types/news';
import { publishedTime } from './articleVisibility';

export type TrendingStyle = TrendingSectionConfig['displayStyle'];
export const TRENDING_STYLES: Array<{ id: TrendingStyle; label: string }> = [
  { id: 'hero_grid', label: 'One big story + list' },
  { id: 'grid', label: 'Grid of cards' },
  { id: 'ranked_list', label: 'Numbered list' },
  { id: 'carousel', label: 'Sideways scrolling row' },
];

export const trendingSettings = (c?: Partial<TrendingSectionConfig>) => ({
  enabled: c?.enabled !== false,
  style: (TRENDING_STYLES.some((s) => s.id === c?.displayStyle) ? c!.displayStyle : 'hero_grid') as TrendingStyle,
  count: Math.min(8, Math.max(3, Math.round(Number(c?.itemCount) || 5))),
  title: c?.title?.trim() || 'ट्रेंडिंग ख़बरें',
});

/**
 * Trending = stories the editor marked "trending", then the most-read stories of the last 7 days.
 * Only real read counts: a story nobody has read is never "trending".
 */
export function pickTrending(sorted: NewsArticle[], count: number, now = Date.now()): NewsArticle[] {
  const weekAgo = now - 7 * 86400_000;
  const recent = (a: NewsArticle) => (Date.parse(publishedTime(a)) || 0) >= weekAgo;
  const picked = sorted.filter((a) => a.isTrending && recent(a));
  const read = sorted
    .filter((a) => !a.isTrending && (a.viewsCount || 0) > 0 && recent(a))
    .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
  return [...picked, ...read].slice(0, count);
}
