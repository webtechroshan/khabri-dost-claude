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

export const subcategoriesOf = (category: string) => SUBCATEGORIES[category] || [];
export const subLabel = (category: string, sub?: string) => (sub ? subcategoriesOf(category).find((s) => s.id === sub)?.label || '' : '');
export const isSubcategory = (category: string, sub: string) => subcategoriesOf(category).some((s) => s.id === sub);
