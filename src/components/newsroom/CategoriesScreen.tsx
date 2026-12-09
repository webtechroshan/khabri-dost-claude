import React, { useMemo, useState } from 'react';
import { useNewsroom, PageHead, Denied } from './context';
import { categoryLabel } from '../site/format';
import { CATEGORY_IDS } from '../../utils/routes';
import { subcategoriesOf } from '../../utils/subcategories';
import type { ScreenId } from './NewsroomApp';
import type { HeaderFooterSettings, NewsCategory } from '../../types/news';

/** Categories (editors): stories per category, open its stories, move every story to another category. Labels, order and visibility are edited in Appearance › Menus & categories. */
export const CategoriesScreen: React.FC<{ go: (s: ScreenId, arg?: string) => void }> = ({ go }) => {
  const { articles, settings, saveArticle, notify, me } = useNewsroom();
  const [moveTo, setMoveTo] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const hf = (settings.headerFooter || {}) as HeaderFooterSettings;
  const labels = (hf.customCategoryLabels || {}) as Record<string, string>;
  const hidden = new Set((hf.disabledCategories as string[]) || []);
  const known = CATEGORY_IDS.filter((c) => c !== 'trending') as string[];
  const saved = ((hf.navCategoryOrder as string[]) || []).filter((c) => known.includes(c));
  const order = [...saved, ...known.filter((c) => !saved.includes(c))];
  const counts = useMemo(() => {
    const out: Record<string, { all: number; live: number }> = {};
    for (const a of articles) {
      if (a.status === 'trash') continue;
      const c = (out[a.category] ||= { all: 0, live: 0 });
      c.all++;
      if (a.status === 'published') c.live++;
    }
    return out;
  }, [articles]);
  // Stories whose category is not one of the site's categories (old imports): readers cannot reach them by category.
  const stray = Object.keys(counts).filter((c) => !known.includes(c));
  if (!me.isEditor) return <Denied what="managing categories" />;

  const move = async (from: string) => {
    const to = moveTo[from];
    const list = articles.filter((a) => a.category === from && a.status !== 'trash');
    if (!to || !list.length || !window.confirm(`Move ${list.length} stories from “${categoryLabel(from, labels)}” to “${categoryLabel(to, labels)}”?`)) return;
    setBusy(true);
    let ok = 0;
    for (const a of list) await saveArticle({ ...a, category: to as NewsCategory, subcategory: undefined }).then(() => ok++, () => undefined);
    setBusy(false);
    notify(ok === list.length ? `Moved ${ok} stories.` : `Moved ${ok} of ${list.length} stories; the rest could not be saved.`, ok === list.length ? 'ok' : 'error');
  };

  const row = (id: string) => {
    const n = counts[id] || { all: 0, live: 0 };
    const subs = subcategoriesOf(id);
    return (
      <tr key={id}>
        <td lang="hi">
          <b>{categoryLabel(id, labels)}</b>
          <div className="kd-meta">/{id}{subs.length ? ` · ${subs.length} sections` : ''}</div>
        </td>
        <td>{known.includes(id) ? (hidden.has(id) ? 'Hidden' : 'Shown') : 'Not a site category'}</td>
        <td>
          {n.all} <span className="kd-meta">({n.live} published)</span>
        </td>
        <td>
          <div className="kd-table__actions">
            <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={!n.all} onClick={() => go('news', `cat:${id}`)}>
              Stories
            </button>
            {known.includes(id) && (
              <a className="kd-btn kd-btn--ghost kd-btn--sm" href={`/${id}`} target="_blank" rel="noopener">
                View
              </a>
            )}
            <label className="sr-only" htmlFor={`cm-${id}`}>
              Move stories of {id} to
            </label>
            <select id={`cm-${id}`} className="kd-select" value={moveTo[id] || ''} disabled={!n.all || busy} onChange={(e) => setMoveTo((m) => ({ ...m, [id]: e.target.value }))}>
              <option value="">Move all stories to…</option>
              {known.filter((c) => c !== id).map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c, labels)}
                </option>
              ))}
            </select>
            <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={busy || !moveTo[id]} onClick={() => move(id)}>
              Move
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="kd-nr__page">
      <PageHead title="Categories" sub="Stories in each category. Moving stories changes their category; their addresses stay the same." />
      {me.isAdmin && (
        <div className="kd-toolbar">
          <button type="button" className="kd-btn kd-btn--secondary" onClick={() => go('settings', 'navigation')}>
            Edit names, descriptions, order and visibility
          </button>
        </div>
      )}
      <div className="kd-table-wrap">
        <table className="kd-table">
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">In the menu</th>
              <th scope="col">Stories</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>{[...order, ...stray].map(row)}</tbody>
        </table>
      </div>
    </div>
  );
};
