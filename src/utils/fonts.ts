/**
 * Fonts for Settings → Cards and design → Fonts. All are self-hosted (no outside font server); a font's files
 * load only when the site uses it, and only the scripts a page needs (Hindi, English) are downloaded.
 */
export const FONT_CHOICES: Array<[string, string]> = [
  ['noto', 'Noto Sans (default)'],
  ['mukta', 'Mukta'],
  ['hind', 'Hind'],
  ['baloo', 'Baloo 2 (rounded)'],
  ['poppins', 'Poppins'],
];

const FAMILY: Record<string, string> = {
  noto: '"Noto Sans Devanagari Variable", "Noto Sans Variable"',
  mukta: '"Mukta"',
  hind: '"Hind"',
  baloo: '"Baloo 2 Variable"',
  poppins: '"Poppins"',
};

const LOAD: Record<string, () => Promise<unknown>> = {
  mukta: () => Promise.all([import('@fontsource/mukta/400.css'), import('@fontsource/mukta/500.css'), import('@fontsource/mukta/600.css'), import('@fontsource/mukta/700.css'), import('@fontsource/mukta/800.css')]),
  hind: () => Promise.all([import('@fontsource/hind/400.css'), import('@fontsource/hind/500.css'), import('@fontsource/hind/600.css'), import('@fontsource/hind/700.css')]),
  baloo: () => import('@fontsource-variable/baloo-2'),
  poppins: () => Promise.all([import('@fontsource/poppins/400.css'), import('@fontsource/poppins/500.css'), import('@fontsource/poppins/600.css'), import('@fontsource/poppins/700.css'), import('@fontsource/poppins/800.css')]),
};

/** CSS font-family list for a choice; Noto stays as the fallback for any letter the chosen font lacks. */
export const fontStack = (id: string) => `${FAMILY[id] || FAMILY.noto}, "Noto Sans Devanagari Variable", "Noto Sans Variable", system-ui, sans-serif`;

/** Starts downloading a font's styles (Noto is always bundled). */
export const loadFont = (id: string) => void LOAD[id]?.().catch(() => {});
