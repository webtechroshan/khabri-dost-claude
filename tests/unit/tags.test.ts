import { describe, expect, it } from 'vitest';
import { normTag, renameTag, tagIndex } from '../../src/utils/tags';

describe('tags', () => {
  it('lists tags by use and spots near-duplicates', () => {
    const rows = tagIndex([
      { id: '1', tags: ['दिल्ली', 'Delhi Police'] },
      { id: '2', tags: ['दिल्ली', '#delhi  police', 'दिल्ली'] },
      { id: '3', tags: [] },
    ]);
    expect(rows.map((r) => [r.tag, r.ids.length])).toEqual([
      ['दिल्ली', 2],
      ['#delhi  police', 1],
      ['Delhi Police', 1],
    ]);
    expect(rows[1].twins).toEqual(['Delhi Police']);
    expect(normTag(' #Delhi   Police ')).toBe('delhi police');
  });
  it('renames, merges and removes', () => {
    expect(renameTag(['a', 'b'], 'a', 'c')).toEqual(['c', 'b']);
    expect(renameTag(['a', 'b'], 'a', 'b')).toEqual(['b']);
    expect(renameTag(['a', 'b'], 'a', '')).toEqual(['b']);
  });
});
