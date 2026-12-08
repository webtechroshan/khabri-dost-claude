import { describe, expect, it } from 'vitest';
import { menuLinksOf } from '../../src/utils/menuLinks';

describe('menu links', () => {
  it('keeps only named links to this site or https, at most 8', () => {
    const out = menuLinksOf([
      { label: ' चुनाव ', url: '/tag/चुनाव' },
      { label: 'Partner', url: 'https://example.com' },
      { label: 'Bad', url: 'javascript:alert(1)' },
      { label: 'Proto', url: '//evil.example' },
      { label: '', url: '/x' },
    ]);
    expect(out).toEqual([
      { label: 'चुनाव', url: '/tag/चुनाव', external: false },
      { label: 'Partner', url: 'https://example.com', external: true },
    ]);
    expect(menuLinksOf(Array.from({ length: 12 }, (_, i) => ({ label: `L${i}`, url: '/a' }))).length).toBe(8);
    expect(menuLinksOf('junk')).toEqual([]);
  });
});
