import { describe, expect, it } from 'vitest';
import { newsroomMenus, visibleMenus, activeOf, type Need } from '../../src/components/newsroom/menu';
import { SETTINGS_SECTIONS } from '../../src/components/newsroom/SettingsScreen';

const role = (admin: boolean, editor: boolean) => (n?: Need) => !n || (n === 'admin' ? admin : editor);

describe('newsroom menu (WordPress style)', () => {
  it('lists every settings page exactly once', () => {
    const args = newsroomMenus().flatMap((m) => m.items.filter((i) => i.screen === 'settings').map((i) => i.arg));
    expect([...args].sort()).toEqual(SETTINGS_SECTIONS.map((s) => s.id).sort());
  });
  it('shows a reporter only what they may open', () => {
    const m = visibleMenus(newsroomMenus(), role(false, false));
    expect(m.map((x) => x.key)).toEqual(['dashboard', 'news', 'media', 'seo', 'users']);
    expect(m.find((x) => x.key === 'users')!.items.map((i) => i.label)).toEqual(['Profile']);
    expect(m.some((x) => x.items.some((i) => i.screen === 'settings'))).toBe(false);
  });
  it('finds the open menu and page', () => {
    const m = visibleMenus(newsroomMenus(), role(true, true));
    expect(activeOf(m, 'settings', 'homepage')).toMatchObject({ menu: 'appearance', item: { label: 'Homepage' } });
    expect(activeOf(m, 'settings').item?.label).toBe('General');
    expect(activeOf(m, 'news').item?.label).toBe('All news');
    expect(activeOf(m, 'editor', 'abc')).toEqual({ menu: 'news' });
    expect(activeOf(m, 'media', 'epaper').item?.label).toBe('E-paper');
  });
});
