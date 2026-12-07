import { describe, it, expect } from 'vitest';
import { mergeFeed } from '../../server/publicData';

describe('reader feed from the server', () => {
  it('keeps published articles only, newest publish date first, without duplicates', () => {
    const byPublish = [
      { id: 'a', status: 'published', publishedAt: '2026-12-07T10:00:00Z', createdAt: '2026-11-01T00:00:00Z' },
      { id: 'b', status: 'published', publishedAt: '2026-12-06T10:00:00Z' },
    ];
    const byCreated = [
      { id: 'c', status: 'published', createdAt: '2026-12-06T12:00:00Z' },
      { id: 'a', status: 'published', publishedAt: '2026-12-07T10:00:00Z' },
      { id: 'd', status: 'draft', createdAt: '2026-12-08T00:00:00Z' },
    ];
    expect(mergeFeed([byPublish, byCreated]).map((x) => x.id)).toEqual(['a', 'c', 'b']);
  });

  it('caps the list', () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ id: `x${i}`, status: 'published', createdAt: new Date(2026, 0, 1 + i).toISOString() }));
    const out = mergeFeed([many], 60);
    expect(out).toHaveLength(60);
    expect(out[0].id).toBe('x79');
  });
});
