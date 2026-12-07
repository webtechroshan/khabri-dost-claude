import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { findSettings, type PageLink, type SettingHit } from '../../utils/settingsSearch';

/** "Find a setting" box at the top of the newsroom menu: type a word, pick a setting, its page opens with the setting marked. */
export const SettingsSearch: React.FC<{ menus: Array<{ label: string; items: PageLink[] }>; onOpen: (hit: SettingHit) => void }> = ({ menus, onOpen }) => {
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const hits = useMemo(() => findSettings(q, menus), [q, menus]);
  const open = q.trim().length > 0;
  const pick = (h?: SettingHit) => {
    if (!h) return;
    setQ('');
    onOpen(h);
  };
  return (
    <div className="kd-nr__find">
      <label htmlFor="kd-find" className="sr-only">
        Find a setting
      </label>
      <Search size={16} aria-hidden="true" />
      <input
        id="kd-find"
        className="kd-input"
        type="search"
        placeholder="Find a setting"
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls="kd-find-list"
        aria-activedescendant={open && hits[at] ? `kd-find-${at}` : undefined}
        value={q}
        onChange={(e) => (setQ(e.target.value), setAt(0))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') (e.preventDefault(), setAt((i) => Math.min(i + 1, hits.length - 1)));
          else if (e.key === 'ArrowUp') (e.preventDefault(), setAt((i) => Math.max(i - 1, 0)));
          else if (e.key === 'Enter') (e.preventDefault(), pick(hits[at]));
          else if (e.key === 'Escape') setQ('');
        }}
      />
      {open && (
        <ul id="kd-find-list" role="listbox" className="kd-nr__find-list" aria-label="Matching settings">
          {hits.length === 0 && <li className="kd-nr__find-none">No setting matches “{q.trim()}”.</li>}
          {hits.map((h, i) => (
            <li
              key={`${h.item.page}|${h.item.group}|${h.item.label}`}
              id={`kd-find-${i}`}
              role="option"
              aria-selected={i === at}
              onMouseDown={(e) => (e.preventDefault(), pick(h))}
              onMouseEnter={() => setAt(i)}
            >
              <b>{h.item.label}</b>
              <span>
                {h.item.menu} › {h.item.page} › {h.item.group}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/** After the page opens: scroll to the setting, mark it for a moment and put the cursor in it. */
export function revealSetting(hit: SettingHit, tries = 20) {
  const main = document.querySelector('.kd-nr__main');
  if (!main) return;
  const key = hit.item.path.startsWith('themeOptions.') ? hit.item.path.slice('themeOptions.'.length) : '';
  const want = hit.item.label.replace(/\s*\(.*$/, '').trim().toLowerCase();
  const byText = (sel: string, ok: (t: string) => boolean) =>
    [...main.querySelectorAll<HTMLElement>(sel)].find((el) => ok((el.textContent || '').trim().toLowerCase()));
  const target =
    (key && main.querySelector<HTMLElement>(`#th-${CSS.escape(key)}`)?.closest<HTMLElement>('.kd-field, .kd-check')) ||
    byText('.kd-field > label, .kd-field__label, .kd-check > span, legend', (t) => t.startsWith(want))?.closest<HTMLElement>('.kd-field, .kd-check, fieldset') ||
    byText('h2', (t) => t === hit.item.group.toLowerCase())?.closest<HTMLElement>('section');
  if (!target) {
    if (tries > 0) setTimeout(() => revealSetting(hit, tries - 1), 100);
    return;
  }
  target.scrollIntoView({ block: 'center' });
  target.classList.add('kd-found');
  setTimeout(() => target.classList.remove('kd-found'), 2500);
  target.querySelector<HTMLElement>('input:not([type=hidden]):not([type=file]), select, textarea')?.focus({ preventScroll: true });
}
