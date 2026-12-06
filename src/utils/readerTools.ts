import type { PortalPopupConfig } from '../types/news';

/** Split text into sentence chunks of at most `max` characters (long single utterances stall in some browsers). */
export function speechChunks(text: string, max = 220): string[] {
  const sentences = text.replace(/\s+/g, ' ').trim().split(/(?<=[।.!?])\s+/);
  const out: string[] = [];
  let cur = '';
  for (const s of sentences) {
    if (!s) continue;
    if ((cur + ' ' + s).trim().length <= max) {
      cur = (cur + ' ' + s).trim();
      continue;
    }
    if (cur) out.push(cur);
    // A single sentence longer than `max` is cut at word boundaries.
    let rest = s;
    while (rest.length > max) {
      const cut = rest.lastIndexOf(' ', max);
      const at = cut > 0 ? cut : max;
      out.push(rest.slice(0, at).trim());
      rest = rest.slice(at).trim();
    }
    cur = rest;
  }
  if (cur) out.push(cur);
  return out;
}

/** A Hindi voice if the device has one; without it the "सुनें" button stays hidden. */
export const hindiVoice = (voices: Array<Pick<SpeechSynthesisVoice, 'lang'>>) => voices.find((v) => /^hi([-_]|$)/i.test(v.lang));

export const safeLink = (u?: string) => !!u && /^(https:\/\/|\/(?!\/))/.test(u.trim());

/** The homepage popup to show, or null: needs to be on, have a title, and use only https or on-site links. */
export function popupToShow(cfg?: Partial<PortalPopupConfig> | null): PortalPopupConfig | null {
  if (!cfg?.enabled || !(cfg.title || '').trim()) return null;
  if (cfg.imageUrl && !safeLink(cfg.imageUrl)) return null;
  if (cfg.ctaLink && !safeLink(cfg.ctaLink)) return null;
  return {
    enabled: true,
    type: cfg.type || 'breaking_alert',
    title: cfg.title!.trim(),
    description: (cfg.description || '').trim(),
    imageUrl: cfg.imageUrl || '',
    ctaText: (cfg.ctaText || '').trim(),
    ctaLink: cfg.ctaLink || '',
    delaySeconds: Math.min(30, Math.max(0, Number(cfg.delaySeconds) || 0)),
    showFrequency: cfg.showFrequency === 'every_visit' ? 'every_visit' : 'once_session',
  };
}

export const POPUP_KICKERS: Record<PortalPopupConfig['type'], string> = {
  breaking_alert: 'ब्रेकिंग',
  newsletter_subscribe: 'न्यूज़लेटर',
  special_coverage: 'विशेष कवरेज',
  festive_greeting: 'शुभकामनाएँ',
  app_install: 'ऐप',
};
