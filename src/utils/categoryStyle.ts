/** Settings → Menus & categories: one colour per category (kicker text, story-page badge, section rules). */

const HEX = /^#[0-9a-f]{6}$/i;

/** Contrast of a colour against white (WCAG). */
export function contrastOnWhite(hex: string): number {
  if (!HEX.test(hex)) return 0;
  const lin = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * lin(1) + 0.7152 * lin(3) + 0.0722 * lin(5);
  return 1.05 / (l + 0.05);
}

/** A colour works as text on white and as a background behind white text (4.5:1 both ways). */
export const readableCategoryColor = (hex: string) => contrastOnWhite(hex) >= 4.5;

/** CSS for the saved colours; colours readers could not read, and unknown ids, are left out. */
export function categoryCss(colors: Record<string, string> | undefined): string {
  return Object.entries(colors || {})
    .filter(([id, c]) => /^[a-z0-9-]{1,40}$/.test(id) && readableCategoryColor(c))
    .map(([id, c]) => {
      const href = `[href="/category/${id}"],[href^="/category/${id}/"]`;
      return (
        `a.kd-kicker:is(${href}){color:${c}}` +
        `a.kd-badge-cat:is(${href}){background:${c}}` +
        `[data-kd-cat="${id}"]{border-color:${c}}`
      );
    })
    .join('');
}
