import React, { useMemo, useRef, useState } from 'react';
import { useNewsroom, PageHead, Denied, Field, useSettingsSave, ConflictNote, reloadable } from './context';
import { categoryLabel } from '../site/format';
import { CATEGORY_IDS, taxonomyFrom, storyCategories, subcategoriesOf, isCategorySlug, isSubSlug, toSlug, SLUG_MAX_LEN, type SubCategory } from '../../utils/subcategories';
import type { ScreenId } from './NewsroomApp';
import type { HeaderFooterSettings, NewsArticle, PortalSettings } from '../../types/news';

const SLUG_HELP = 'Part of the web address: lower-case English letters, digits and hyphens (e.g. lucknow). It cannot be changed later.';

/**
 * Categories (editors): stories per category, open its stories, move every story to another category.
 * Admins also add, rename and remove categories and their sections (sub-categories); removing one first moves its stories.
 * Order and visibility are edited in Appearance › Menus & categories.
 */
const CategoriesForm: React.FC<{ go: (s: ScreenId, arg?: string) => void; reload: () => void }> = ({ go, reload }) => {
  const { articles, settings, saveArticle, notify, me } = useNewsroom();
  const [moveTo, setMoveTo] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [newCat, setNewCat] = useState({ label: '', id: '' });
  const [subCat, setSubCat] = useState('');
  const [newSub, setNewSub] = useState({ label: '', id: '' });
  const { save, conflict } = useSettingsSave(false, reload);
  const lastPatch = useRef<Partial<PortalSettings> | null>(null);
  const hf = (settings.headerFooter || {}) as HeaderFooterSettings & Record<string, any>;
  const tax = useMemo(() => taxonomyFrom(hf), [hf]);
  const labels = (hf.customCategoryLabels || {}) as Record<string, string>;
  const hidden = new Set((hf.disabledCategories as string[]) || []);
  const known = storyCategories(tax);
  const saved = ((hf.navCategoryOrder as string[]) || []).filter((c) => known.includes(c));
  const order = [...saved, ...known.filter((c) => !saved.includes(c))];
  const sectionsOf = subCat && known.includes(subCat) ? subCat : known.find((c) => subcategoriesOf(c, tax).length) || known[0] || '';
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
  // Stories whose category is not one of the site's categories (old imports, removed categories): readers cannot reach them by category.
  const stray = Object.keys(counts).filter((c) => !known.includes(c));
  if (!me.isEditor) return <Denied what="managing categories" />;

  /** Save the given headerFooter changes; false when nothing was saved. */
  const store = async (patch: Partial<HeaderFooterSettings> & Record<string, unknown>, done: string, force = false) => {
    const full = { headerFooter: { ...hf, ...patch } } as Partial<PortalSettings>;
    lastPatch.current = full;
    try {
      const ok = await save(full, force);
      if (ok) notify(done);
      return ok;
    } catch {
      notify('Could not save. Check your connection and role.', 'error');
      return false;
    }
  };

  /** Save each story with a change; returns how many saved. */
  const resave = async (list: NewsArticle[], change: (a: NewsArticle) => NewsArticle) => {
    let ok = 0;
    for (const a of list) await saveArticle(change(a)).then(() => ok++, () => undefined);
    return ok;
  };

  const move = async (from: string) => {
    const to = moveTo[from];
    const list = articles.filter((a) => a.category === from && a.status !== 'trash');
    if (!to || !list.length || !window.confirm(`Move ${list.length} stories from “${categoryLabel(from, labels)}” to “${categoryLabel(to, labels)}”?`)) return;
    setBusy(true);
    const ok = await resave(list, (a) => ({ ...a, category: to, subcategory: undefined }));
    setBusy(false);
    notify(ok === list.length ? `Moved ${ok} stories.` : `Moved ${ok} of ${list.length} stories; the rest could not be saved.`, ok === list.length ? 'ok' : 'error');
  };

  const addCategory = async () => {
    const label = newCat.label.trim();
    const id = (newCat.id || toSlug(label)).trim();
    if (!label) return notify('Type the name readers will see.', 'error');
    if (!isCategorySlug(id)) return notify(`“${id || '(empty)'}” cannot be used as an address. ${SLUG_HELP}`, 'error');
    if (known.includes(id) || id === 'trending') return notify(`There is already a category with the address /${id}.`, 'error');
    setBusy(true);
    const removed = ((hf.removedCategories as string[]) || []).filter((c) => c !== id);
    const extra = (hf.extraCategories as string[]) || [];
    const isBuiltIn = (CATEGORY_IDS as readonly string[]).includes(id);
    const ok = await store(
      { extraCategories: isBuiltIn ? extra : [...extra, id], removedCategories: removed, customCategoryLabels: { ...labels, [id]: label } },
      `Added “${label}” (/${id}).`
    );
    setBusy(false);
    if (ok) setNewCat({ label: '', id: '' });
  };

  const renameCategory = async (id: string) => {
    const label = window.prompt(`New name for /${id} (the address stays the same):`, categoryLabel(id, labels))?.trim();
    if (!label || label === categoryLabel(id, labels)) return;
    setBusy(true);
    await store({ customCategoryLabels: { ...labels, [id]: label } }, `Renamed to “${label}”.`);
    setBusy(false);
  };

  const removeCategory = async (id: string) => {
    const name = categoryLabel(id, labels);
    // Trashed stories move too, so restoring one never brings back a story with no category.
    const list = articles.filter((a) => a.category === id);
    const to = moveTo[id];
    if (list.length && !to) return notify(`“${name}” has ${list.length} stories. Choose where to move them (“Move all stories to…”), then remove it.`, 'error');
    const question = list.length
      ? `Move ${list.length} stories to “${categoryLabel(to, labels)}” and remove “${name}”? Its page /${id} will stop working.`
      : `Remove “${name}”? Its page /${id} will stop working.`;
    if (!window.confirm(question)) return;
    setBusy(true);
    const ok = await resave(list, (a) => ({ ...a, category: to, subcategory: undefined }));
    if (ok < list.length) {
      setBusy(false);
      return notify(`Moved ${ok} of ${list.length} stories; “${name}” was kept so nothing is left without a category. Try again.`, 'error');
    }
    const extra = (hf.extraCategories as string[]) || [];
    const removed = (hf.removedCategories as string[]) || [];
    await store(
      extra.includes(id) ? { extraCategories: extra.filter((c) => c !== id) } : { removedCategories: [...new Set([...removed, id])] },
      `Removed “${name}”${list.length ? ` and moved ${ok} stories` : ''}.`
    );
    setBusy(false);
  };

  const storeSubs = (cat: string, next: SubCategory[], done: string) =>
    store({ subcategories: { ...((hf.subcategories as Record<string, SubCategory[]>) || {}), [cat]: next } }, done);

  const addSub = async () => {
    const label = newSub.label.trim();
    const id = (newSub.id || toSlug(label)).trim();
    const subs = subcategoriesOf(sectionsOf, tax);
    if (!sectionsOf) return;
    if (!label) return notify('Type the name readers will see.', 'error');
    if (!isSubSlug(id)) return notify(`“${id || '(empty)'}” cannot be used as an address. ${SLUG_HELP}`, 'error');
    if (subs.some((s) => s.id === id)) return notify(`/${sectionsOf}/${id} already exists.`, 'error');
    setBusy(true);
    const ok = await storeSubs(sectionsOf, [...subs, { id, label }], `Added “${label}” (/${sectionsOf}/${id}).`);
    setBusy(false);
    if (ok) setNewSub({ label: '', id: '' });
  };

  const renameSub = async (s: SubCategory) => {
    const label = window.prompt(`New name for /${sectionsOf}/${s.id} (the address stays the same):`, s.label)?.trim();
    if (!label || label === s.label) return;
    setBusy(true);
    await storeSubs(sectionsOf, subcategoriesOf(sectionsOf, tax).map((x) => (x.id === s.id ? { ...x, label } : x)), `Renamed to “${label}”.`);
    setBusy(false);
  };

  const removeSub = async (s: SubCategory) => {
    const list = articles.filter((a) => a.category === sectionsOf && a.subcategory === s.id);
    const cat = categoryLabel(sectionsOf, labels);
    const question = list.length
      ? `Remove “${s.label}”? Its ${list.length} stories stay in “${cat}” without a section. /${sectionsOf}/${s.id} will stop working.`
      : `Remove “${s.label}”? /${sectionsOf}/${s.id} will stop working.`;
    if (!window.confirm(question)) return;
    setBusy(true);
    const ok = await resave(list, (a) => ({ ...a, subcategory: undefined }));
    if (ok < list.length) {
      setBusy(false);
      return notify(`Updated ${ok} of ${list.length} stories; “${s.label}” was kept. Try again.`, 'error');
    }
    await storeSubs(sectionsOf, subcategoriesOf(sectionsOf, tax).filter((x) => x.id !== s.id), `Removed “${s.label}”.`);
    setBusy(false);
  };

  const row = (id: string) => {
    const n = counts[id] || { all: 0, live: 0 };
    const subs = subcategoriesOf(id, tax);
    const site = known.includes(id);
    return (
      <tr key={id}>
        <td lang="hi">
          <b>{categoryLabel(id, labels)}</b>
          <div className="kd-meta">/{id}{subs.length ? ` · ${subs.length} sections` : ''}</div>
        </td>
        <td>{site ? (hidden.has(id) ? 'Hidden' : 'Shown') : 'Not a site category'}</td>
        <td>
          {n.all} <span className="kd-meta">({n.live} published)</span>
        </td>
        <td>
          <div className="kd-table__actions">
            <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={!n.all} onClick={() => go('news', `cat:${id}`)}>
              Stories
            </button>
            {site && (
              <a className="kd-btn kd-btn--ghost kd-btn--sm" href={`/${id}`} target="_blank" rel="noopener">
                View
              </a>
            )}
            <label className="sr-only" htmlFor={`cm-${id}`}>
              Move stories of {id} to
            </label>
            <select id={`cm-${id}`} className="kd-select" value={moveTo[id] || ''} disabled={busy} onChange={(e) => setMoveTo((m) => ({ ...m, [id]: e.target.value }))}>
              <option value="">Move all stories to…</option>
              {known.filter((c) => c !== id).map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c, labels)}
                </option>
              ))}
            </select>
            <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={busy || !n.all || !moveTo[id]} onClick={() => move(id)}>
              Move
            </button>
            {me.isAdmin && site && (
              <>
                <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" disabled={busy} onClick={() => renameCategory(id)}>
                  Rename
                </button>
                <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" disabled={busy || known.length < 2} onClick={() => removeCategory(id)}>
                  Remove
                </button>
              </>
            )}
          </div>
        </td>
      </tr>
    );
  };

  const subs = subcategoriesOf(sectionsOf, tax);
  return (
    <div className="kd-nr__page">
      <PageHead title="Categories" sub="Stories in each category. Moving stories changes their category; their addresses stay the same." />
      {conflict && <ConflictNote keys={conflict} onReload={reload} onOverwrite={() => lastPatch.current && save(lastPatch.current, true)} />}
      {me.isAdmin && (
        <div className="kd-toolbar">
          <button type="button" className="kd-btn kd-btn--secondary" onClick={() => go('settings', 'navigation')}>
            Edit descriptions, order and visibility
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

      {me.isAdmin && (
        <>
          <section className="kd-panel kd-form kd-form--2">
            <h2 className="kd-span">Add a category</h2>
            <Field label="Name readers see" id="cat-new-label">
              <input id="cat-new-label" className="kd-input kd-input--hi" lang="hi" maxLength={60} value={newCat.label} onChange={(e) => setNewCat({ ...newCat, label: e.target.value })} />
            </Field>
            <Field label="Address" id="cat-new-id" help={SLUG_HELP}>
              <input id="cat-new-id" className="kd-input" maxLength={SLUG_MAX_LEN} placeholder={toSlug(newCat.label) || 'education'} value={newCat.id} onChange={(e) => setNewCat({ ...newCat, id: e.target.value.toLowerCase() })} />
            </Field>
            <div className="kd-span">
              <button type="button" className="kd-btn kd-btn--primary" disabled={busy} onClick={addCategory}>
                Add category
              </button>
            </div>
          </section>

          <section className="kd-panel kd-form kd-form--2">
            <h2 className="kd-span">Sections inside a category</h2>
            <p className="kd-span kd-meta">Sections are smaller pages inside a category, such as cities inside a state: /{sectionsOf || 'state'}/lucknow.</p>
            <Field label="Category" id="cat-sub-of" span>
              <select id="cat-sub-of" className="kd-select" value={sectionsOf} onChange={(e) => setSubCat(e.target.value)}>
                {known.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(c, labels)} ({subcategoriesOf(c, tax).length})
                  </option>
                ))}
              </select>
            </Field>
            {subs.length > 0 ? (
              <ul className="kd-span" aria-label={`Sections of ${categoryLabel(sectionsOf, labels)}`}>
                {subs.map((s) => (
                  <li key={s.id} className="kd-table__actions">
                    <span lang="hi">{s.label}</span> <span className="kd-meta">/{sectionsOf}/{s.id}</span>
                    <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" disabled={busy} onClick={() => renameSub(s)}>
                      Rename
                    </button>
                    <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" disabled={busy} onClick={() => removeSub(s)}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="kd-span kd-meta">No sections yet.</p>
            )}
            <Field label="New section name" id="cat-sub-label">
              <input id="cat-sub-label" className="kd-input kd-input--hi" lang="hi" maxLength={80} value={newSub.label} onChange={(e) => setNewSub({ ...newSub, label: e.target.value })} />
            </Field>
            <Field label="Address" id="cat-sub-id" help={SLUG_HELP}>
              <input id="cat-sub-id" className="kd-input" maxLength={SLUG_MAX_LEN} placeholder={toSlug(newSub.label) || 'lucknow'} value={newSub.id} onChange={(e) => setNewSub({ ...newSub, id: e.target.value.toLowerCase() })} />
            </Field>
            <div className="kd-span">
              <button type="button" className="kd-btn kd-btn--primary" disabled={busy || !sectionsOf} onClick={addSub}>
                Add section
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export const CategoriesScreen = reloadable(CategoriesForm);
