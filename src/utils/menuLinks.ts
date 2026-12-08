import type { MenuLink } from '../types/news';

export const MAX_MENU_LINKS = 8;

/** A path on this site or an https:// address; nothing else is ever linked. */
export const menuUrlOk = (u: string) => /^\/(?!\/)\S*$/.test(u) || /^https:\/\/\S+$/i.test(u);

/** Staff-typed menu links that are safe to show (named, valid address), at most MAX_MENU_LINKS. */
export const menuLinksOf = (list: unknown): Array<MenuLink & { external: boolean }> =>
  (Array.isArray(list) ? (list as MenuLink[]) : [])
    .map((l) => ({ label: String(l?.label || '').trim().slice(0, 30), url: String(l?.url || '').trim() }))
    .filter((l) => l.label && menuUrlOk(l.url))
    .slice(0, MAX_MENU_LINKS)
    .map((l) => ({ ...l, external: l.url.startsWith('https://') }));
