import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { scan } from '../../scripts/settings-inventory.mts';

const rows = scan();
const SAVE_PARTS: Record<string, string[]> = {
  settings: ['headerFooter', 'themeOptions', 'articleMetaSettings', 'trendingConfig', 'trendingTopics', 'popupConfig'],
  ads: ['sidebarAdsConfig'],
  google: ['googleServices'],
  widgets: ['sidebarWidgets'],
  epaper: ['epaperSettings'],
};

describe('admin settings inventory', () => {
  it('keeps every control from the flow chart and counts the ones the chart missed', () => {
    // 271 = the 7 Dec 2026 chart (docs/settings-flow-reference.html). Never lower it without a migration note.
    expect(rows.filter((r) => !r.extra).length).toBe(271);
    expect(rows.length).toBe(300);
  });

  it('has no duplicate storage paths', () => {
    const paths = rows.map((r) => r.path).filter(Boolean);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('is saved by the screen that shows it', () => {
    for (const r of rows.filter((x) => x.path)) {
      expect(SAVE_PARTS[r.save], r.path).toContain(r.path.split('.')[0]);
    }
  });

  it('is really on its screen', () => {
    const src: Record<string, string> = {};
    for (const r of rows.filter((x) => x.path && !x.path.startsWith('themeOptions.'))) {
      const text = (src[r.file] ||= fs.readFileSync(r.file, 'utf8'));
      const leaf = r.path.split('.').filter((p) => p !== '*').pop()!;
      expect(text.includes(leaf), `${r.label} (${r.path}) not found in ${r.file}`).toBe(true);
    }
  });

  it('is used by the public site or the server', () => {
    expect(rows.filter((r) => r.path && !r.consumers.length).map((r) => r.path)).toEqual([]);
  });
});
