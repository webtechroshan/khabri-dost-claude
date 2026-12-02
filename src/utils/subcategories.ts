/**
 * Sub-categories (sections inside a category). To add more, add entries here; ids appear in URLs
 * (/category/state/up), so keep them short, lower-case and stable.
 */
export const SUBCATEGORIES: Record<string, Array<{ id: string; label: string }>> = {
  state: [
    { id: 'up', label: 'उत्तर प्रदेश' },
    { id: 'bihar', label: 'बिहार' },
    { id: 'mp', label: 'मध्य प्रदेश' },
    { id: 'rajasthan', label: 'राजस्थान' },
  ],
};

export const subcategoriesOf = (category: string) => SUBCATEGORIES[category] || [];
export const subLabel = (category: string, sub?: string) => (sub ? subcategoriesOf(category).find((s) => s.id === sub)?.label || '' : '');
export const isSubcategory = (category: string, sub: string) => subcategoriesOf(category).some((s) => s.id === sub);
