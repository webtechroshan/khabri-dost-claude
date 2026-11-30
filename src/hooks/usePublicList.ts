import { useEffect, useState } from 'react';
import type { NewsArticle } from '../types/news';

export interface PublicListResult {
  /** Null while the first answer is loading or when the server could not answer. */
  items: NewsArticle[] | null;
  total: number;
  pageSize: number;
  loading: boolean;
}

/**
 * One page of a public listing from the server (`/api/articles`), covering the newest 1,000 published
 * articles. Items carry the card fields only (no body): opening one loads the full article.
 * `params` null = no request.
 */
export function usePublicList(params: Record<string, string> | null, page: number): PublicListResult {
  const key = params ? new URLSearchParams({ ...params, page: String(page) }).toString() : '';
  const [state, setState] = useState<PublicListResult>({ items: null, total: 0, pageSize: 20, loading: !!key });
  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    setState((s) => ({ ...s, loading: true }));
    fetch(`/api/articles?${key}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { items: Array<Record<string, any>>; total: number; pageSize: number }) => {
        if (cancelled) return;
        const items = j.items.map(
          (a) => ({ ...a, publishedAt: a.createdAt, content: '', status: 'published', location: '', viewsCount: 0, likesCount: 0 }) as unknown as NewsArticle
        );
        setState({ items, total: j.total, pageSize: j.pageSize, loading: false });
      })
      .catch(() => !cancelled && setState({ items: null, total: 0, pageSize: 20, loading: false }));
    return () => {
      cancelled = true;
    };
  }, [key]);
  return state;
}
