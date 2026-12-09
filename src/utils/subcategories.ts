/**
 * The site's categories and sub-categories. Built-in lists below; admins add, rename and remove
 * entries in the newsroom (Categories), stored in settings/portal_config → headerFooter:
 * `extraCategories`, `removedCategories`, `subcategories` (a list per category replaces the built-in one)
 * and `customCategoryLabels`. Ids appear in URLs (/state/up), so they are lower-case slugs and never change.
 */

/** Built-in categories. 'trending' is a listing, not a section editors file stories under. */
export const CATEGORY_IDS = ['national', 'state', 'politics', 'business', 'entertainment', 'tech', 'sports', 'lifestyle', 'world', 'trending'] as const;

export interface SubCategory {
  id: string;
  label: string;
}

export const SUBCATEGORIES: Record<string, SubCategory[]> = {
  state: [
    { id: 'up', label: 'उत्तर प्रदेश' },
    { id: 'bihar', label: 'बिहार' },
    { id: 'mp', label: 'मध्य प्रदेश' },
    { id: 'rajasthan', label: 'राजस्थान' },
    { id: 'delhi', label: 'दिल्ली' },
    { id: 'haryana', label: 'हरियाणा' },
    { id: 'jharkhand', label: 'झारखंड' },
    { id: 'uttarakhand', label: 'उत्तराखंड' },
    { id: 'chhattisgarh', label: 'छत्तीसगढ़' },
    { id: 'himachal', label: 'हिमाचल प्रदेश' },
    { id: 'punjab', label: 'पंजाब' },
    { id: 'maharashtra', label: 'महाराष्ट्र' },
    { id: 'gujarat', label: 'गुजरात' },
    { id: 'west-bengal', label: 'पश्चिम बंगाल' },
  ],
};

export const SLUG_MAX_LEN = 40;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// First path segments the site already uses: a category with one of these names would hide that page.
const RESERVED = new Set([
  'all', 'article', 'category', 'search', 'live', 'live-feed', 'epaper', 'archive', 'about', 'team', 'contact', 'advertise',
  'submit-news', 'videos', 'shorts', 'login', 'admin', 'author', 'tag', 'policy', '404', 'api', 'assets', 'static', 'uploads',
  'media', 'fonts', 'feed', 'rss', 'sitemap', 'robots', 'ads', 'amp', 'news-sitemap', 'privacy-policy', 'terms',
  'terms-of-service', 'terms-and-conditions', 'cookie-policy', 'disclaimer', 'grievance-redressal', 'fact-check-policy',
  'editorial-policy', 'editorial-ethics', 'corrections', 'corrections-policy', 'dmca', 'dmca-notice', 'ownership-funding',
]);

/** A usable id for a sub-category: lower-case letters, digits and single hyphens. */
export const isSubSlug = (id: unknown): id is string => typeof id === 'string' && id.length <= SLUG_MAX_LEN && SLUG.test(id);
/** A usable id for a new top-level category (also must not clash with a page of the site). */
export const isCategorySlug = (id: unknown): id is string => isSubSlug(id) && !RESERVED.has(id);
/** "Uttar Pradesh " → "uttar-pradesh" (Latin letters only; Hindi names need an id typed by hand). */
export const toSlug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, SLUG_MAX_LEN).replace(/-+$/, '');

export interface Taxonomy {
  /** Every category id readers can open, built-in first (includes 'trending'). */
  categories: string[];
  subs: Record<string, SubCategory[]>;
  /** Admin-written labels (customCategoryLabels). */
  labels: Record<string, string>;
}

interface TaxonomySettings {
  extraCategories?: unknown;
  removedCategories?: unknown;
  subcategories?: unknown;
  customCategoryLabels?: unknown;
}

const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Read the stored lists (public settings, so anything malformed is dropped rather than trusted). */
export function taxonomyFrom(hf?: TaxonomySettings | null): Taxonomy {
  const removed = new Set(list(hf?.removedCategories).filter((c) => c !== 'trending'));
  const extra = list(hf?.extraCategories).filter(isCategorySlug);
  const categories = [...new Set<string>([...CATEGORY_IDS, ...extra])].filter((c) => !removed.has(c));
  const subs: Record<string, SubCategory[]> = { ...SUBCATEGORIES };
  const stored = hf?.subcategories && typeof hf.subcategories === 'object' ? (hf.subcategories as Record<string, unknown>) : {};
  for (const [cat, items] of Object.entries(stored)) {
    if (!Array.isArray(items)) continue;
    const seen = new Set<string>();
    subs[cat] = items.flatMap((s) => {
      const id = (s as SubCategory)?.id;
      if (!isSubSlug(id) || seen.has(id)) return [];
      seen.add(id);
      const label = typeof (s as SubCategory).label === 'string' ? (s as SubCategory).label.trim().slice(0, 80) : '';
      return [{ id, label: label || id }];
    });
  }
  const rawLabels = hf?.customCategoryLabels && typeof hf.customCategoryLabels === 'object' ? (hf.customCategoryLabels as Record<string, unknown>) : {};
  const labels = Object.fromEntries(Object.entries(rawLabels).filter(([, v]) => typeof v === 'string' && v.trim())) as Record<string, string>;
  return { categories, subs, labels };
}

// The site's current lists. The browser sets them when settings load (App), the server before each page and sitemap.
let current: Taxonomy = taxonomyFrom();
export const setTaxonomy = (t: Taxonomy) => {
  current = t;
};
export const taxonomy = () => current;

export const isCategory = (id: string, t = current) => t.categories.includes(id);
/** Categories a story can be filed under (all but 'trending'). */
export const storyCategories = (t = current) => t.categories.filter((c) => c !== 'trending');
export const subcategoriesOf = (category: string, t = current) => t.subs[category] || [];
export const subLabel = (category: string, sub?: string, t = current) => (sub ? subcategoriesOf(category, t).find((s) => s.id === sub)?.label || '' : '');
export const isSubcategory = (category: string, sub: string, t = current) => subcategoriesOf(category, t).some((s) => s.id === sub);
