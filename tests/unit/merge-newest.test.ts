import { describe, expect, it } from 'vitest';
import { mergeNewest } from '../../src/utils/articleVisibility';

describe('mergeNewest', () => {
  it('orders by publish date, falls back to createdAt, removes duplicates and caps the list', () => {
    const scheduled = { id: 'a', createdAt: '2026-10-01T00:00:00Z', publishedAt: '2026-11-30T10:00:00Z' };
    const old = { id: 'b', createdAt: '2026-11-29T00:00:00Z' };
    const older = { id: 'c', createdAt: '2026-11-01T00:00:00Z' };
    const out = mergeNewest([[scheduled], [old, scheduled, older]], 2);
    expect(out.map((x) => x.id)).toEqual(['a', 'b']);
  });
});
