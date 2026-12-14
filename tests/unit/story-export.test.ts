import { describe, expect, it } from 'vitest';
import { storiesForExport, storiesToCsv } from '../../src/utils/storyExport';
import type { NewsArticle } from '../../src/types/news';

const story = (p: Partial<NewsArticle>) => ({ id: 'a1', title: 'T', summary: '', content: '', category: 'desh', createdAt: '2026-12-01', viewsCount: 0, ...p }) as NewsArticle;

describe('story export', () => {
  it('quotes commas, quotes and new lines, and starts with a BOM', () => {
    const csv = storiesToCsv([story({ title: 'एक, "दो"\nतीन' })]);
    expect(csv.startsWith('﻿id,title,status')).toBe(true);
    expect(csv).toContain('"एक, ""दो""\nतीन"');
  });

  it('defuses spreadsheet formulas', () => {
    const csv = storiesToCsv([story({ title: '=HYPERLINK("x")', summary: '-1+1' })]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv).toContain(",'-1+1,");
  });

  it('leaves out trash unless asked, newest first', () => {
    const list = [story({ id: 'old', createdAt: '2026-01-01' }), story({ id: 'bin', status: 'trash' }), story({ id: 'new', createdAt: '2026-12-09' })];
    expect(storiesForExport(list, false).map((a) => a.id)).toEqual(['new', 'old']);
    expect(storiesForExport(list, true)).toHaveLength(3);
  });
});
