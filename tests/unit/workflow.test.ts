import { describe, expect, it } from 'vitest';
import { agendaDays, expiredTrash, otherEditor, waiting } from '../../src/utils/workflow';
import type { NewsArticle } from '../../src/types/news';

const now = Date.parse('2026-12-06T12:00:00Z'); // 5:30 pm IST
const art = (over: Partial<NewsArticle>) => ({ id: 'x', title: 't', status: 'draft', ...over }) as NewsArticle;

describe('workflow helpers', () => {
  it('flags only a fresh marker from someone else', () => {
    expect(otherEditor({ uid: 'b', at: now - 60_000 }, 'a', now)).toBe(true);
    expect(otherEditor({ uid: 'a', at: now }, 'a', now)).toBe(false);
    expect(otherEditor({ uid: 'b', at: now - 10 * 60_000 }, 'a', now)).toBe(false);
    expect(otherEditor(null, 'a', now)).toBe(false);
  });
  it('says how long a story has waited', () => {
    expect(waiting('2026-12-06T11:20:00Z', now)).toBe('40 min');
    expect(waiting('2026-12-06T07:00:00Z', now)).toBe('5 h');
    expect(waiting('2026-12-03T12:00:00Z', now)).toBe('3 days');
    expect(waiting(undefined, now)).toBe('');
  });
  it('groups scheduled stories by India day', () => {
    const days = agendaDays(
      [
        art({ id: 'late', status: 'scheduled', scheduledFor: '2026-12-06T19:00:00Z' }), // 00:30 IST on Dec 7
        art({ id: 'today', status: 'scheduled', scheduledFor: '2026-12-06T13:00:00Z' }),
        art({ id: 'draft', status: 'draft', scheduledFor: '2026-12-06T13:00:00Z' }),
        art({ id: 'far', status: 'scheduled', scheduledFor: '2027-02-01T13:00:00Z' }),
      ],
      now,
      3
    );
    expect(days.map((d) => d.day)).toEqual(['2026-12-06', '2026-12-07', '2026-12-08']);
    expect(days[0].items.map((a) => a.id)).toEqual(['today']);
    expect(days[1].items.map((a) => a.id)).toEqual(['late']);
  });
  it('finds trash older than 30 days', () => {
    const list = [
      art({ id: 'old', status: 'trash', trashedAt: '2026-10-01T00:00:00Z' }),
      art({ id: 'new', status: 'trash', trashedAt: '2026-12-01T00:00:00Z' }),
      art({ id: 'nodate', status: 'trash' }),
      art({ id: 'live', status: 'published' }),
    ];
    expect(expiredTrash(list, now).map((a) => a.id)).toEqual(['old', 'nodate']);
  });
});
