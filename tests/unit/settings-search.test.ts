import { describe, it, expect } from 'vitest';
import { findSettings } from '../../src/utils/settingsSearch';
import { newsroomMenus, visibleMenus } from '../../src/components/newsroom/menu';
import { SETTINGS_INVENTORY } from '../../src/utils/settingsInventory';

const admin = visibleMenus(newsroomMenus(), () => true);
const editor = visibleMenus(newsroomMenus(), (n) => n !== 'admin');

describe('find a setting', () => {
  it('every setting can be found and opens a real menu page', () => {
    for (const item of SETTINGS_INVENTORY) {
      const hits = findSettings(`${item.label} ${item.group}`, admin, 500);
      expect(hits.some((h) => h.item === item || (h.item.label === item.label && h.item.page === item.page)), item.path).toBe(true);
    }
  });
  it('puts label matches first and needs every word', () => {
    const hits = findSettings('logo', admin);
    expect(hits[0].item.label.toLowerCase()).toContain('logo');
    expect(hits[0].to).toMatchObject({ screen: 'settings', arg: 'branding' });
    expect(findSettings('logo xyzzy', admin)).toEqual([]);
    expect(findSettings('   ', admin)).toEqual([]);
  });
  it('finds by stored name too', () => {
    expect(findSettings('rssCount', admin)[0].item.path).toBe('themeOptions.rssCount');
  });
  it('shows editors only the pages they can open', () => {
    const hits = findSettings('e', editor, 500);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.item.page === 'E-paper')).toBe(true);
  });
});
