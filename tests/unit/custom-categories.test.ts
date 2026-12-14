// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { parseRoute } from '../../src/utils/routes';
import { taxonomyFrom, setTaxonomy, isCategorySlug, toSlug, storyCategories } from '../../src/utils/subcategories';
import { buildSitemap } from '../../server/seo';

const tax = taxonomyFrom({
  extraCategories: ['education', 'BAD ID', 'live', 'up-cities'],
  removedCategories: ['lifestyle', 'trending'],
  subcategories: { 'up-cities': [{ id: 'lucknow', label: 'लखनऊ' }, { id: 'Not Ok', label: 'x' }, { id: 'lucknow', label: 'dup' }], state: [{ id: 'bihar', label: 'बिहार' }] },
  customCategoryLabels: { education: 'शिक्षा' },
});

describe('stored categories', () => {
  afterEach(() => setTaxonomy(taxonomyFrom()));

  it('keeps built-in ids and URLs when nothing is stored', () => {
    expect(parseRoute('/sports').page).toBe('category');
    expect(parseRoute('/state/up')).toMatchObject({ page: 'category', value: 'state', sub: 'up' });
    expect(parseRoute('/category/state/up').page).toBe('category');
    expect(parseRoute('/education').page).toBe('not-found');
  });

  it('accepts admin-added categories and their sections', () => {
    expect(parseRoute('/education', '', tax)).toMatchObject({ page: 'category', value: 'education' });
    expect(parseRoute('/up-cities/lucknow', '?page=2', tax)).toMatchObject({ page: 'category', value: 'up-cities', sub: 'lucknow', pageNumber: 2 });
    expect(parseRoute('/UP-Cities/Lucknow', '', tax).page).toBe('category');
  });

  it('gives 404 for unknown, removed and invalid slugs', () => {
    expect(parseRoute('/nope', '', tax).page).toBe('not-found');
    expect(parseRoute('/up-cities/kanpur/x', '', tax).page).toBe('not-found');
    expect(parseRoute('/up-cities/kanpur', '', tax)).toMatchObject({ page: 'article', value: 'kanpur' });
    expect(parseRoute('/lifestyle', '', tax).page).toBe('not-found');
    expect(parseRoute('/bad%20id', '', tax).page).toBe('not-found');
    // A stored list replaces the built-in one: /state/up is no longer a section, so it is read as a
    // story's words (the server answers 404 when no story has them); /state/bihar stays a section.
    expect(parseRoute('/state/up', '', tax)).toMatchObject({ page: 'article', value: 'up' });
    expect(parseRoute('/state/bihar', '', tax).page).toBe('category');
  });

  it('never lets a category hide a site page, and keeps trending', () => {
    expect(parseRoute('/live', '', tax).page).toBe('live');
    expect(tax.categories).toContain('trending');
    expect(tax.categories).not.toContain('live');
    expect(tax.subs['up-cities']).toEqual([{ id: 'lucknow', label: 'लखनऊ' }]);
  });

  it('uses the site lists by default (browser and server)', () => {
    setTaxonomy(tax);
    expect(parseRoute('/education').page).toBe('category');
    expect(storyCategories()).toContain('education');
    expect(storyCategories()).not.toContain('trending');
  });

  it('validates slugs', () => {
    expect(isCategorySlug('lucknow-news')).toBe(true);
    for (const bad of ['Lucknow', 'a b', '-a', 'a--b', 'search', 'article', '', 'x'.repeat(41)]) expect(isCategorySlug(bad)).toBe(false);
    expect(toSlug(' Uttar Pradesh! ')).toBe('uttar-pradesh');
    expect(toSlug('लखनऊ')).toBe('');
  });

  it('lists new categories and their used sections in the sitemap', () => {
    setTaxonomy(tax);
    const xml = buildSitemap([{ id: 'a1', category: 'up-cities', subcategory: 'lucknow', updatedAt: '2026-12-01T00:00:00Z', createdAt: '2026-12-01T00:00:00Z' } as any]);
    expect(xml).toContain('/education</loc>');
    expect(xml).toContain('/up-cities/lucknow</loc>');
    expect(xml).not.toContain('/lifestyle</loc>');
  });
});
