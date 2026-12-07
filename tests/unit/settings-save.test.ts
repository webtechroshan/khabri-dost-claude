import { describe, it, expect } from 'vitest';
import { nextRevisions, SettingsConflict, changedPaths, summarize, patchKeys, linkOk } from '../../src/utils/settingsSave';

describe('safe settings saves', () => {
  it('bumps only the saved parts', () => {
    expect(nextRevisions({ headerFooter: 2, sidebarAdsConfig: 5 }, ['headerFooter'], { headerFooter: 2 })).toEqual({ headerFooter: 3, sidebarAdsConfig: 5 });
    expect(nextRevisions(undefined, ['themeOptions'], {})).toEqual({ themeOptions: 1 });
  });

  it('refuses a stale save of the same part, not of other parts', () => {
    // The settings form opened at headerFooter 2; another admin saved it (3) meanwhile.
    expect(() => nextRevisions({ headerFooter: 3 }, ['headerFooter', 'themeOptions'], { headerFooter: 2 })).toThrow(SettingsConflict);
    try {
      nextRevisions({ headerFooter: 3 }, ['headerFooter'], { headerFooter: 2 });
    } catch (e) {
      expect((e as SettingsConflict).keys).toEqual(['headerFooter']);
    }
    // Ads were saved elsewhere: the settings form does not touch them, so no conflict.
    expect(nextRevisions({ headerFooter: 2, sidebarAdsConfig: 9 }, ['headerFooter'], { headerFooter: 2, sidebarAdsConfig: 4 }).headerFooter).toBe(3);
    // No base = "save mine anyway".
    expect(nextRevisions({ headerFooter: 3 }, ['headerFooter']).headerFooter).toBe(4);
  });

  it('never writes secrets or bookkeeping keys', () => {
    expect(patchKeys({ apiConfig: {}, revisions: {}, id: 'x', themeOptions: {}, popupConfig: undefined })).toEqual(['themeOptions']);
  });

  it('lists the settings a save really changes', () => {
    const before = { themeOptions: { annOn: false, rssCount: '50' }, trendingTopics: ['a'] };
    expect(changedPaths(before, { themeOptions: { annOn: true, rssCount: '50' }, trendingTopics: ['a'] })).toEqual(['themeOptions.annOn']);
    expect(changedPaths(before, { trendingTopics: ['b'] })).toEqual(['trendingTopics']);
    expect(changedPaths({}, { googleServices: { adsenseClientId: 'ca-pub-1234567890' } })).toEqual(['googleServices.adsenseClientId']);
  });

  it('fits the change list into the activity log', () => {
    expect(summarize([])).toBe('no changes');
    const long = Array.from({ length: 60 }, (_, i) => `themeOptions.field${i}`);
    const s = summarize(long);
    expect(s.length).toBeLessThanOrEqual(300);
    expect(s).toMatch(/… and \d+ more$/);
  });

  it('accepts only https:// links or paths on this site', () => {
    for (const ok of ['', undefined, 'https://example.com/a?b=1', '/category/desh', '/']) expect(linkOk(ok)).toBe(true);
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', '//evil.example', 'http://example.com', 'https://a b', 'ftp://x']) expect(linkOk(bad)).toBe(false);
  });
});
