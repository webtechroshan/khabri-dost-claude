/**
 * Settings export and import (Settings › Backup & move). A file holds the parts below. Daily widgets
 * and e-paper are content, not settings, and are never exported; secrets are never in settings.
 */
import { THEME_FIELDS, themeOf } from './themeOptions';
import { changedPaths, linkOk, partLabel } from './settingsSave';
import { verifyToken } from './head';

export const FORMAT = 'khabri-dost-settings';
export const VERSION = 1;
export const MAX_FILE_BYTES = 1024 * 1024;
export const EXPORT_PARTS = ['headerFooter', 'themeOptions', 'articleMetaSettings', 'trendingConfig', 'trendingTopics', 'popupConfig', 'sidebarAdsConfig', 'googleServices'] as const;
export type Part = (typeof EXPORT_PARTS)[number];
export type Parts = Partial<Record<Part, unknown>>;

export interface SettingsFile {
  format: typeof FORMAT;
  version: number;
  exportedAt: string;
  site: string;
  /** SHA-256 of JSON.stringify(parts), to spot a damaged or hand-edited file. */
  checksum: string;
  parts: Parts;
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** The exportable parts of the stored settings. */
export function pickParts(settings: Record<string, unknown>, only: readonly string[] = EXPORT_PARTS): Parts {
  const out: Parts = {};
  for (const k of EXPORT_PARTS) if (only.includes(k) && settings[k] !== undefined) out[k] = JSON.parse(JSON.stringify(settings[k]));
  return out;
}

export async function buildFile(parts: Parts, site: string, now = new Date()): Promise<SettingsFile> {
  return { format: FORMAT, version: VERSION, exportedAt: now.toISOString(), site, checksum: await sha256(JSON.stringify(parts)), parts };
}

export const fileName = (site: string, now = new Date()) => `settings-${site.replace(/[^a-z0-9.-]+/gi, '-') || 'site'}-${now.toISOString().slice(0, 10)}.json`;

export interface PartReport {
  part: Part;
  label: string;
  value: unknown;
  /** Settings this part would change, e.g. "themeOptions.annOn". */
  changes: string[];
  /** Problems that stop this part from being imported. */
  errors: string[];
  /** Values that were corrected or need attention; the part can still be imported. */
  warnings: string[];
}
export interface ImportReport {
  ok: boolean;
  /** Why the whole file was refused. */
  fatal?: string;
  checksumOk: boolean;
  site?: string;
  exportedAt?: string;
  parts: PartReport[];
  /** Keys in the file that are not settings this site imports. */
  skipped: string[];
}

const isMap = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const show = (v: unknown) => (typeof v === 'string' ? `“${v.length > 40 ? `${v.slice(0, 40)}…` : v}”` : JSON.stringify(v));
const THEME_EXTRA = new Set(['homeOrder', 'homeOn', 'homeTitle']);
const GOOGLE: Record<string, [RegExp | ((v: string) => boolean), string]> = {
  googleAnalyticsId: [/^G-[A-Z0-9]{4,20}$/i, 'G- followed by letters and digits'],
  googleTagManagerId: [/^GTM-[A-Z0-9]{4,12}$/i, 'GTM- followed by letters and digits'],
  adsenseClientId: [/^ca-pub-\d{10,20}$/, 'ca-pub- followed by 10–20 digits'],
  searchConsoleVerification: [(v) => !!verifyToken(v), 'a verification code'],
  bingVerification: [(v) => !!verifyToken(v), 'a verification code'],
};
const LINK_KEYS: Partial<Record<Part, string[]>> = {
  headerFooter: ['logoUrl', 'mobileLogoUrl', 'footerLogoUrl', 'faviconUrl', 'footerBrandingPartnerUrl'],
  popupConfig: ['imageUrl', 'ctaLink'],
  themeOptions: ['annLink', 'seoShareImg', 'ed1Url', 'ed2Url'],
};

/** Every link a part holds, with where it sits. */
function linksOf(part: Part, v: Record<string, unknown>): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const k of LINK_KEYS[part] || []) if (typeof v[k] === 'string') out.push([k, v[k] as string]);
  if (part === 'headerFooter') {
    for (const group of ['socialLinks', 'categoryImages'])
      if (isMap(v[group])) for (const [k, u] of Object.entries(v[group] as Record<string, unknown>)) if (typeof u === 'string') out.push([`${group}.${k}`, u]);
  }
  if (part === 'sidebarAdsConfig') {
    for (const [slot, cfg] of Object.entries(v))
      if (isMap(cfg)) for (const k of ['bannerUrl', 'bannerUrlMobile', 'bannerLink']) if (typeof cfg[k] === 'string') out.push([`${slot}.${k}`, cfg[k] as string]);
  }
  return out;
}

/** Check one part; returns the value to import (theme values corrected to what the site accepts). */
function checkPart(part: Part, raw: unknown, current: unknown): PartReport {
  const r: PartReport = { part, label: partLabel(part), value: raw, changes: [], errors: [], warnings: [] };
  if (part === 'trendingTopics') {
    if (!Array.isArray(raw) || raw.some((t) => typeof t !== 'string')) r.errors.push('Must be a list of words.');
    else if (raw.length > 12) r.warnings.push(`Has ${raw.length} tags; only the first 12 are kept.`), (r.value = raw.slice(0, 12));
  } else if (!isMap(raw)) {
    r.errors.push('Must be a group of settings ({ … }).');
  } else {
    const v: Record<string, unknown> = { ...raw };
    for (const [where, u] of linksOf(part, v)) {
      if (!linkOk(u.trim())) r.errors.push(`${where}: ${show(u)} is not an https:// link or a /path on the site.`);
      else if (u.startsWith('/')) r.warnings.push(`${where} points to ${u} on this site; that file must exist here too.`);
    }
    if (part === 'headerFooter') {
      if (v.primaryBrandColor !== undefined && !/^#[0-9a-f]{6}$/i.test(String(v.primaryBrandColor))) r.errors.push(`Brand colour ${show(v.primaryBrandColor)} must look like #dc2626.`);
      if (isMap(v.categoryColors))
        for (const [k, c] of Object.entries(v.categoryColors)) if (c && !/^#[0-9a-f]{6}$/i.test(String(c))) r.errors.push(`Colour of category ${k} (${show(c)}) must look like #1d4ed8.`);
    }
    if (part === 'googleServices') {
      for (const [k, [rule, what]] of Object.entries(GOOGLE)) {
        const s = typeof v[k] === 'string' ? (v[k] as string).trim() : '';
        if (s && !(typeof rule === 'function' ? rule(s) : rule.test(s))) r.errors.push(`${k}: ${show(s)} is not ${what}.`);
      }
    }
    if (part === 'themeOptions') {
      const known = new Map(THEME_FIELDS.map((f) => [f.key, f]));
      for (const k of Object.keys(v)) {
        const f = known.get(k);
        if (!f) {
          if (!THEME_EXTRA.has(k)) r.warnings.push(`Unknown option ${k} is skipped.`), delete v[k];
          continue;
        }
        const fixed = themeOf({ themeOptions: { [k]: v[k] } } as any)[k];
        const empty = f.type === 'text' && (v[k] === '' || v[k] === undefined);
        if (!empty && fixed !== v[k]) {
          const allowed = f.type === 'num' ? `${f.min}–${f.max}` : f.type === 'select' ? f.options.map((o) => o[0]).join(', ') : f.type === 'bool' ? 'true or false' : `text up to ${f.max} characters`;
          r.warnings.push(`${f.label}: ${show(v[k])} is not allowed (${allowed}); ${show(fixed)} is used.`);
          v[k] = fixed;
        }
      }
    }
    r.value = v;
  }
  r.changes = r.errors.length ? [] : changedPaths({ [part]: current }, { [part]: r.value });
  return r;
}

/** Read and check an uploaded settings file against the current settings. Never throws. */
export async function checkFile(text: string, current: Record<string, unknown>): Promise<ImportReport> {
  const fail = (fatal: string): ImportReport => ({ ok: false, fatal, checksumOk: false, parts: [], skipped: [] });
  if (new TextEncoder().encode(text).length > MAX_FILE_BYTES) return fail('The file is larger than 1 MB, so it is not a settings file from this site.');
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    return fail('The file is not valid JSON.');
  }
  if (!isMap(data) || data.format !== FORMAT) return fail('This is not a settings file exported from Settings › Backup & move.');
  if (data.version !== VERSION) return fail(`This file uses settings format ${show(data.version)}; this site reads format ${VERSION}.`);
  if (!isMap(data.parts)) return fail('The file has no settings in it.');
  const checksumOk = typeof data.checksum === 'string' && data.checksum === (await sha256(JSON.stringify(data.parts)));
  const given = data.parts as Record<string, unknown>;
  const skipped = Object.keys(given).filter((k) => !(EXPORT_PARTS as readonly string[]).includes(k));
  const parts = EXPORT_PARTS.filter((k) => k in given).map((k) => checkPart(k, given[k], current[k]));
  return { ok: true, checksumOk, site: String(data.site || ''), exportedAt: String(data.exportedAt || ''), parts, skipped };
}

/** A value from a settings path, for the preview table. */
export function valueAt(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((o, k) => (isMap(o) ? o[k] : undefined), obj);
}
