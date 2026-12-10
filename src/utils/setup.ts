/** First-run setup (newsroom): when to ask, and checking the answers. */
export const HEX = /^#[0-9a-f]{6}$/i;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** A new install: no settings saved yet, or no site name saved (the site would show a plain fallback name). */
export function needsSetup(stored: Record<string, any> | null): boolean {
  const hf = stored?.headerFooter || {};
  const t = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  return !stored || !(t(hf.siteTitleHindi) || t(hf.siteTitleEnglish) || t(hf.siteTitle));
}

export interface SetupForm {
  siteTitleHindi: string;
  siteTitleEnglish: string;
  logoUrl: string;
  faviconUrl: string;
  primaryBrandColor: string;
  contactEmail: string;
}

/** What is wrong with the form, field by field (empty object: ready to save). */
export function setupErrors(f: SetupForm): Partial<Record<keyof SetupForm, string>> {
  const e: Partial<Record<keyof SetupForm, string>> = {};
  if (!f.siteTitleHindi.trim() && !f.siteTitleEnglish.trim()) e.siteTitleHindi = 'Enter the site name (Hindi, English or both).';
  if (f.primaryBrandColor && !HEX.test(f.primaryBrandColor)) e.primaryBrandColor = 'Use a colour like #c81e1e.';
  if (f.contactEmail.trim() && !EMAIL.test(f.contactEmail.trim())) e.contactEmail = 'This does not look like an email address.';
  return e;
}

