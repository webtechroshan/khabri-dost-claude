import { describe, it, expect } from 'vitest';
import { buildFile, checkFile, pickParts, fileName, valueAt, EXPORT_PARTS } from '../../src/utils/settingsTransfer';

const current = {
  headerFooter: { siteTitleHindi: 'पुराना नाम', primaryBrandColor: '#dc2626', socialLinks: { youtube: 'https://youtube.com/@old' } },
  themeOptions: { annOn: false, rssCount: '50' },
  sidebarWidgets: { goldRate24k: 70000 },
  epaperSettings: { editionsList: [] },
  apiConfig: { activeAiProvider: 'gemini' },
};

describe('settings export', () => {
  it('exports settings only: no widgets, e-paper or apiConfig', () => {
    const parts = pickParts(current);
    expect(Object.keys(parts).sort()).toEqual(['headerFooter', 'themeOptions']);
    expect(EXPORT_PARTS).not.toContain('sidebarWidgets');
    expect(EXPORT_PARTS).not.toContain('epaperSettings');
    expect(EXPORT_PARTS).not.toContain('apiConfig' as any);
  });

  it('round-trips with a matching checksum and finds no changes', async () => {
    const file = await buildFile(pickParts(current), 'example.test', new Date('2026-12-07T10:00:00Z'));
    expect(fileName('example.test', new Date('2026-12-07T10:00:00Z'))).toBe('settings-example.test-2026-12-07.json');
    const r = await checkFile(JSON.stringify(file), current);
    expect(r.ok).toBe(true);
    expect(r.checksumOk).toBe(true);
    expect(r.parts.every((p) => p.errors.length === 0 && p.changes.length === 0)).toBe(true);
  });
});

describe('settings import checks', () => {
  const file = async (parts: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
    JSON.stringify({ ...(await buildFile(parts as any, 'other.test')), ...extra });

  it('refuses files that are not settings files', async () => {
    expect((await checkFile('not json', current)).fatal).toMatch(/not valid JSON/);
    expect((await checkFile('{"a":1}', current)).fatal).toMatch(/not a settings file/);
    expect((await checkFile(await file({}, { version: 99 }), current)).fatal).toMatch(/format 99/);
    expect((await checkFile('x'.repeat(1024 * 1024 + 1), current)).fatal).toMatch(/larger than 1 MB/);
  });

  it('lists the changes and reports unknown parts instead of dropping them silently', async () => {
    const r = await checkFile(await file({ headerFooter: { ...current.headerFooter, siteTitleHindi: 'नया नाम' }, sidebarWidgets: { x: 1 }, secretStuff: 1 }), current);
    expect(r.parts.find((p) => p.part === 'headerFooter')!.changes).toEqual(['headerFooter.siteTitleHindi']);
    expect(r.skipped.sort()).toEqual(['secretStuff', 'sidebarWidgets']);
  });

  it('flags a hand-edited file', async () => {
    const f = JSON.parse(await file({ themeOptions: { annOn: true } }));
    f.parts.themeOptions.annOn = false;
    expect((await checkFile(JSON.stringify(f), current)).checksumOk).toBe(false);
  });

  it('blocks unsafe links, bad colours and bad Google IDs', async () => {
    const r = await checkFile(
      await file({
        headerFooter: { logoUrl: 'javascript:alert(1)', primaryBrandColor: 'red', socialLinks: { x: '//evil.example' } },
        sidebarAdsConfig: { headerSlot: { bannerLink: 'data:text/html,x' } },
        googleServices: { adsenseClientId: '<script>', googleAnalyticsId: 'G-ABC123' },
      }),
      current
    );
    const errs = (p: string) => r.parts.find((x) => x.part === p)!.errors;
    expect(errs('headerFooter')).toHaveLength(3);
    expect(errs('sidebarAdsConfig')).toHaveLength(1);
    expect(errs('googleServices')).toHaveLength(1);
    expect(r.parts.find((x) => x.part === 'headerFooter')!.changes).toEqual([]);
  });

  it('corrects theme values the site does not accept and says so', async () => {
    const r = await checkFile(await file({ themeOptions: { rssCount: '999', annOn: 'yes', made_up: 1, homeOrder: ['videos'] } }), current);
    const t = r.parts[0];
    expect(t.errors).toEqual([]);
    expect((t.value as any).rssCount).toBe('50');
    expect((t.value as any).annOn).toBe(false);
    expect((t.value as any).made_up).toBeUndefined();
    expect((t.value as any).homeOrder).toEqual(['videos']);
    expect(t.warnings.join(' ')).toMatch(/not allowed.*not allowed.*Unknown option made_up/s);
  });

  it('warns that site paths must exist on the new site', async () => {
    const r = await checkFile(await file({ headerFooter: { logoUrl: '/uploads/logo.webp' } }), current);
    expect(r.parts[0].warnings.join(' ')).toMatch(/must exist here too/);
  });

  it('reads values by path for the preview', () => {
    expect(valueAt(current, 'headerFooter.socialLinks.youtube')).toBe('https://youtube.com/@old');
    expect(valueAt(current, 'headerFooter.nope.x')).toBeUndefined();
  });
});
