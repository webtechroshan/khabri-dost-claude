/** "Find a setting": searches the settings inventory and points at the newsroom page that shows each match. */
import { SETTINGS_INVENTORY, type InventoryItem } from './settingsInventory';

export interface PageLink {
  label: string;
  screen: string;
  arg?: string;
}
export interface SettingHit {
  item: InventoryItem;
  to: PageLink;
}

const norm = (s: string) => s.toLowerCase().normalize('NFKC');

/**
 * Settings whose label, group, page, menu or stored name contain every word of `q`, best first
 * (label matches before group or page matches). Only pages present in `menus` are returned,
 * so staff never see settings they cannot open.
 */
export function findSettings(q: string, menus: Array<{ label: string; items: PageLink[] }>, limit = 8): SettingHit[] {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits: Array<SettingHit & { score: number }> = [];
  const seen = new Set<string>();
  for (const item of SETTINGS_INVENTORY) {
    const to = menus.find((m) => m.label === item.menu)?.items.find((i) => i.label === item.page);
    if (!to) continue;
    const label = norm(item.label);
    const hay = `${label} ${norm(item.group)} ${norm(item.page)} ${norm(item.menu)} ${norm(item.path)}`;
    if (!words.every((w) => hay.includes(w))) continue;
    const key = `${item.page}|${item.group}|${item.label}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const score = words.filter((w) => label.includes(w)).length * 2 + (label.startsWith(words[0]) ? 1 : 0);
    hits.push({ item, to, score });
  }
  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item, to }) => ({ item, to }));
}
