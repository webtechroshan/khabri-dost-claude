import { describe, it, expect } from 'vitest';
import { categoryCss, readableCategoryColor } from '../../src/utils/categoryStyle';
import { editionsOf } from '../../src/components/site/SiteHeader';
import { buildSitemap } from '../../server/seo';

describe('category colours', () => {
  it('accepts only colours readable on white', () => {
    expect(readableCategoryColor('#1d4ed8')).toBe(true);
    expect(readableCategoryColor('#facc15')).toBe(false);
    expect(readableCategoryColor('blue')).toBe(false);
  });

  it('writes rules only for safe ids and readable colours', () => {
    const css = categoryCss({ sports: '#15803d', tech: '#fde047', 'x"]{}*{color:red': '#000000', world: 'red;}' });
    expect(css).toContain('[data-kd-cat="sports"]{border-color:#15803d}');
    expect(css).toContain('a.kd-kicker:is([href="/category/sports"],[href^="/category/sports/"]){color:#15803d}');
    expect(css).not.toContain('tech');
    expect(css).not.toContain('red');
  });
});


describe('editions and writer pages', () => {
  it('shows an edition only with a name and an https link', () => {
    expect(editionsOf({ ed1Name: 'English', ed1Url: 'https://example.test/en', ed2Name: 'Bad', ed2Url: 'javascript:alert(1)' })).toEqual([
      { name: 'English', url: 'https://example.test/en' },
    ]);
  });

  it('leaves /team out of the sitemap when writer pages are off', () => {
    expect(buildSitemap([], true, true)).toContain('/team<');
    expect(buildSitemap([], true, false)).not.toContain('/team<');
  });
});
