import { CategoryItem } from '../types/news';

export const CATEGORIES: CategoryItem[] = [
  { id: 'all', labelHindi: 'ताज़ा ख़बरें', labelEnglish: 'Top Stories' },
  { id: 'trending', labelHindi: 'ट्रेंडिंग 🔥', labelEnglish: 'Trending' },
  { id: 'national', labelHindi: 'देश', labelEnglish: 'National' },
  { id: 'state', labelHindi: 'राज्य', labelEnglish: 'States' },
  { id: 'politics', labelHindi: 'राजनीति', labelEnglish: 'Politics' },
  { id: 'business', labelHindi: 'बिजनेस', labelEnglish: 'Business' },
  { id: 'entertainment', labelHindi: 'मनोरंजन', labelEnglish: 'Entertainment' },
  { id: 'tech', labelHindi: 'टेक', labelEnglish: 'Tech' },
  { id: 'sports', labelHindi: 'खेल', labelEnglish: 'Sports' },
  { id: 'lifestyle', labelHindi: 'लाइफस्टाइल', labelEnglish: 'Lifestyle' },
  { id: 'world', labelHindi: 'दुनिया', labelEnglish: 'World' },
];

export const MAJOR_INDIAN_STATES = [
  'उत्तर प्रदेश',
  'बिहार',
  'दिल्ली NCR',
  'मध्य प्रदेश',
  'राजस्थान',
  'महाराष्ट्र',
  'हरियाणा',
  'गुजरात',
  'पंजाब',
  'उत्तराखंड',
  'झारखंड',
  'छत्तीसगढ़',
  'हिमाचल प्रदेश',
  'पश्चिम बंगाल',
  'ओडिशा',
  'असम',
  'जम्मू-कश्मीर',
  'कर्नाटक',
  'तमिलनाडु',
  'तेलंगाना',
];

export interface StateRegionGroup {
  region: string;
  regionShort: string;
  badgeClass: string;
  dotClass: string;
  cardHoverClass: string;
  states: string[];
}

export const ALL_INDIAN_STATES_BY_REGION: StateRegionGroup[] = [
  {
    region: 'उत्तर भारत (North India)',
    regionShort: 'उत्तर भारत',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
    cardHoverClass: 'hover:border-sky-300 hover:bg-sky-50/50',
    states: ['उत्तर प्रदेश', 'दिल्ली NCR', 'राजस्थान', 'हरियाणा', 'पंजाब', 'उत्तराखंड', 'हिमाचल प्रदेश', 'जम्मू-कश्मीर', 'लद्दाख', 'चंडीगढ़'],
  },
  {
    region: 'मध्य एवं पूर्व भारत (Central & East India)',
    regionShort: 'मध्य व पूर्व',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    cardHoverClass: 'hover:border-amber-300 hover:bg-amber-50/50',
    states: ['बिहार', 'मध्य प्रदेश', 'झारखंड', 'छत्तीसगढ़', 'पश्चिम बंगाल', 'ओडिशा'],
  },
  {
    region: 'पश्चिम भारत (West India)',
    regionShort: 'पश्चिम भारत',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    dotClass: 'bg-purple-500',
    cardHoverClass: 'hover:border-purple-300 hover:bg-purple-50/50',
    states: ['महाराष्ट्र', 'गुजरात', 'गोवा'],
  },
  {
    region: 'दक्षिण भारत (South India)',
    regionShort: 'दक्षिण भारत',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    cardHoverClass: 'hover:border-emerald-300 hover:bg-emerald-50/50',
    states: ['कर्नाटक', 'तेलंगाना', 'आंध्र प्रदेश', 'तमिलनाडु', 'केरल'],
  },
  {
    region: 'पूर्वोत्तर भारत (North-East India)',
    regionShort: 'पूर्वोत्तर भारत',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    cardHoverClass: 'hover:border-rose-300 hover:bg-rose-50/50',
    states: ['असम', 'त्रिपुरा', 'मेघालय', 'मणिपुर', 'नागालैंड', 'सिक्किम', 'अरुणाचल प्रदेश', 'मिजोरम'],
  },
];

/**
 * Avatar for a byline without an uploaded photo: the author's initial on a neutral circle.
 * Never a stock photo of a stranger.
 */
export function getAuthorPhoto(authorName?: string): string {
  const name = (authorName || '').trim();
  const initial = Array.from(name.replace(/^(डॉ\.?|श्री|Dr\.?)\s*/i, ''))[0] || 'ख';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">` +
    `<rect width="96" height="96" rx="48" fill="#fef2f2"/>` +
    `<text x="48" y="60" font-family="Noto Sans Devanagari, Noto Sans, sans-serif" font-size="40" font-weight="700" fill="#b91c1c" text-anchor="middle">${initial
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
