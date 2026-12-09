import type { ScreenId } from './NewsroomApp';
import { SETTINGS_SECTIONS } from './SettingsScreen';

export type Need = 'editor' | 'admin';
export type SubItem = { label: string; screen: ScreenId; arg?: string; badge?: number; need?: Need };
export type Menu = { key: string; label: string; badge?: number; need?: Need; items: SubItem[] };

const sec = (id: string, label?: string): SubItem => ({ label: label || SETTINGS_SECTIONS.find((s) => s.id === id)?.label || id, screen: 'settings', arg: id, need: 'admin' });

/**
 * The newsroom side menu, grouped like WordPress (Posts, Media, Appearance, Users, Settings):
 * each menu opens its first page, and its pages are listed under it. Every settings page appears exactly once.
 */
export function newsroomMenus(review = 0, inbox = 0): Menu[] {
  return [
    { key: 'dashboard', label: 'Dashboard', items: [{ label: 'Dashboard', screen: 'dashboard' }] },
    {
      key: 'news',
      label: 'News',
      badge: review || undefined,
      items: [
        { label: 'All news', screen: 'news' },
        { label: 'Add news', screen: 'editor' },
        { label: 'Waiting for review', screen: 'news', arg: 'pending_review', badge: review || undefined },
        { label: 'Categories', screen: 'categories', need: 'editor' },
        { label: 'Tags', screen: 'tags', need: 'editor' },
      ],
    },
    { key: 'live', label: 'Live coverage', need: 'editor', items: [{ label: 'Live coverage', screen: 'live' }] },
    {
      key: 'media',
      label: 'Media',
      items: [{ label: 'Library', screen: 'media' }, { label: 'E-paper', screen: 'media', arg: 'epaper' }, sec('media', 'Upload settings')],
    },
    {
      key: 'inbox',
      label: 'Inbox',
      badge: inbox || undefined,
      need: 'editor',
      items: [{ label: 'Reader news', screen: 'inbox' }, { label: 'Contact messages', screen: 'inbox', arg: 'contact' }, sec('readers')],
    },
    {
      key: 'appearance',
      label: 'Appearance',
      need: 'admin',
      items: [sec('homepage'), sec('header'), sec('navigation', 'Menus & categories'), sec('sidebar'), sec('listings'), sec('article'), sec('design'), sec('footer'), { label: 'Daily widgets', screen: 'widgets', need: 'admin' }],
    },
    { key: 'ads', label: 'Advertisements', need: 'admin', items: [{ label: 'Ad slots', screen: 'ads', need: 'admin' }, sec('adsx')] },
    { key: 'seo', label: 'SEO', items: [{ label: 'SEO check & sitemaps', screen: 'seo' }, sec('seo', 'SEO & feeds settings')] },
    {
      key: 'google',
      label: 'Google',
      need: 'admin',
      items: [{ label: 'Services', screen: 'google' }, { label: 'Speed check', screen: 'speed' }],
    },
    {
      key: 'users',
      label: 'Users',
      items: [
        { label: 'All users', screen: 'users', need: 'admin' },
        { label: 'Audience', screen: 'audience', need: 'admin' },
        { label: 'Profile', screen: 'profile' },
        { label: 'Activity log', screen: 'activity', need: 'admin' },
      ],
    },
    { key: 'settings', label: 'Settings', need: 'admin', items: [sec('branding', 'General'), sec('notices'), sec('contact'), sec('social'), sec('policies'), { label: 'Backup & move', screen: 'backup', need: 'admin' }] },
  ];
}

/** Menus and pages this person may open; a menu left with one page shows that page's name (WordPress: "Profile"). */
export function visibleMenus(menus: Menu[], may: (need?: Need) => boolean): Menu[] {
  return menus.filter((m) => may(m.need)).map((m) => ({ ...m, items: m.items.filter((i) => may(i.need)) })).filter((m) => m.items.length > 0);
}

/** The page matching the current screen, and the menu to keep open (the screen's menu even when no page matches exactly, e.g. editing a story). */
export function activeOf(menus: Menu[], screen: ScreenId, arg?: string): { menu?: string; item?: SubItem } {
  const cur = screen === 'settings' ? arg || 'branding' : screen === 'media' && arg !== 'epaper' ? '' : arg || '';
  for (const m of menus) for (const i of m.items) if (i.screen === screen && (i.arg || '') === cur) return { menu: m.key, item: i };
  return { menu: menus.find((m) => m.items.some((i) => i.screen === screen))?.key };
}
