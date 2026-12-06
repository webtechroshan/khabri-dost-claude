import type { NewsArticle } from '../types/news';

/** "#Delhi  Police" and "delhi police" are the same tag. */
export const normTag = (t: string) => t.trim().replace(/^#+/, '').trim().replace(/\s+/g, ' ').toLowerCase();

/** Every tag on the given stories with the stories that carry it, most used first. */
export function tagIndex(articles: Pick<NewsArticle, 'id' | 'tags'>[]) {
  const map = new Map<string, string[]>();
  for (const a of articles) for (const t of new Set((a.tags || []).map((x) => x.trim()).filter(Boolean))) map.set(t, [...(map.get(t) || []), a.id]);
  return Array.from(map, ([tag, ids]) => ({ tag, ids, twins: [] as string[] }))
    .map((row, _i, all) => ({ ...row, twins: all.filter((o) => o.tag !== row.tag && normTag(o.tag) === normTag(row.tag)).map((o) => o.tag) }))
    .sort((a, b) => b.ids.length - a.ids.length || a.tag.localeCompare(b.tag));
}

/** A story's tags with `from` renamed to `to` (merged when `to` is already there); an empty `to` removes it. */
export function renameTag(tags: string[], from: string, to: string): string[] {
  const out: string[] = [];
  for (const t of tags) {
    const next = t === from ? to.trim() : t;
    if (next && !out.includes(next)) out.push(next);
  }
  return out;
}
