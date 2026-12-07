/**
 * Safe settings saves. Each top-level part of settings/portal_config (headerFooter, themeOptions,
 * sidebarAdsConfig, …) carries a revision number in `revisions`. A screen remembers the revisions it
 * opened with; saving checks them, so a stale form never overwrites what someone else saved meanwhile.
 */
export type Revisions = Record<string, number>;

/** Parts that are never written by a settings save (secrets never live in the public document). */
const NEVER = new Set(['apiConfig', 'revisions', 'id']);

export const patchKeys = (patch: Record<string, unknown>) => Object.keys(patch).filter((k) => !NEVER.has(k) && patch[k] !== undefined);

export class SettingsConflict extends Error {
  constructor(public keys: string[]) {
    super(`Changed elsewhere: ${keys.join(', ')}`);
    this.name = 'SettingsConflict';
  }
}

/**
 * The revisions after saving `keys`. Throws SettingsConflict when `base` (what the screen opened with)
 * no longer matches what is stored for any of them. No `base` = save without checking.
 */
export function nextRevisions(stored: Revisions | undefined, keys: string[], base?: Revisions): Revisions {
  const cur = stored || {};
  if (base) {
    const stale = keys.filter((k) => (cur[k] || 0) !== (base[k] || 0));
    if (stale.length) throw new SettingsConflict(stale);
  }
  const next = { ...cur };
  for (const k of keys) next[k] = (cur[k] || 0) + 1;
  return next;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** "themeOptions.annOn, headerFooter.logoUrl" — the settings a patch really changes (for the activity log). */
export function changedPaths(before: Record<string, any>, patch: Record<string, any>): string[] {
  const out: string[] = [];
  for (const k of patchKeys(patch)) {
    const map = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
    const b = patch[k];
    const a = before?.[k] ?? (map(b) ? {} : undefined);
    if (map(a) && map(b)) {
      for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) if (!same(a[f], b[f])) out.push(`${k}.${f}`);
    } else if (!same(a, b)) out.push(k);
  }
  return out;
}

/** Fit a list into the 300-character activity target. */
export function summarize(paths: string[], max = 300): string {
  if (!paths.length) return 'no changes';
  let s = '';
  for (let i = 0; i < paths.length; i++) {
    const rest = paths.length - i - 1;
    const next = (s ? `${s}, ` : '') + paths[i];
    if (next.length + (rest ? ` … and ${rest} more`.length : 0) > max) return `${s} … and ${paths.length - i} more`;
    s = next;
  }
  return s;
}

/** A link or image address a setting may hold: https://… or a path on this site (/…, not //…). Empty is fine. */
export const linkOk = (u?: string) => !u || /^https:\/\/[^\s<>"]+$/i.test(u) || /^\/(?!\/)[^\s<>"]*$/.test(u);

/** Friendly names for the parts, used in messages. */
export const PART_LABELS: Record<string, string> = {
  headerFooter: 'Branding, menus, contact, social and policies',
  themeOptions: 'Appearance and site options',
  articleMetaSettings: 'Article page (byline and sharing)',
  trendingConfig: 'Trending section',
  trendingTopics: 'Trending tags',
  popupConfig: 'Homepage popup',
  sidebarAdsConfig: 'Ad slots',
  googleServices: 'Google services',
  sidebarWidgets: 'Daily widgets',
  epaperSettings: 'E-paper',
};
export const partLabel = (k: string) => PART_LABELS[k] || k;
