import React, { useMemo, useState } from 'react';
import { useNewsroom, Field, useSettingsSave, ConflictNote, reloadable } from './context';
import { MAX_PAGE_SEO, PAGE_DESC_MAX, PAGE_TITLE_MAX, pageSeoProblem, type PageSeoRule } from '../../utils/pageSeo';
import { normalizePath } from '../../utils/redirects';
import { POLICY_PATHS } from '../../utils/routes';
import { storyCategories, subcategoriesOf } from '../../utils/subcategories';
import { categoryLabel } from '../site/format';

const empty = { path: '', title: '', description: '', noIndex: false };

/** Every public page a rule can target, with a readable name for the picker. */
// A function: categories come from settings, which load after this module.
const pages = (): Array<{ path: string; name: string }> => [
  { path: '/', name: 'Homepage' },
  ...storyCategories().flatMap((c) => [
    { path: `/${c}`, name: `Category: ${categoryLabel(c)}` },
    ...subcategoriesOf(c).map((s) => ({ path: `/${c}/${s.id}`, name: `${categoryLabel(c)} › ${s.label}` })),
  ]),
  ...['/live', '/epaper', '/archive', '/videos', '/shorts', '/about', '/team', '/contact', '/submit-news', '/search'].map((p) => ({ path: p, name: `Page: ${p}` })),
  ...Object.values(POLICY_PATHS).map((p) => ({ path: p, name: `Policy: ${p}` })),
];

/** SEO → Page and category SEO: search title, description and "hide from Google" for pages that are not stories. Admins only. */
const PageSeoForm: React.FC<{ reload: () => void }> = ({ reload }) => {
  const { settings, me, notify } = useNewsroom();
  const rules: PageSeoRule[] = useMemo(() => (Array.isArray(settings.pageSeo) ? settings.pageSeo : []), [settings.pageSeo]);
  const [draft, setDraft] = useState(empty);
  const [busy, setBusy] = useState(false);
  const { save, conflict } = useSettingsSave(false, reload);
  const PAGES = useMemo(pages, [settings.headerFooter]);
  const nameOf = useMemo(() => new Map(PAGES.map((p) => [normalizePath(p.path), p.name])), [PAGES]);

  if (!me.isAdmin) return null;

  const store = async (next: PageSeoRule[], done: string, force = false) => {
    setBusy(true);
    try {
      if (await save({ pageSeo: next }, force)) notify(done);
    } catch {
      notify('Could not save. Check your connection and role.', 'error');
    } finally {
      setBusy(false);
    }
  };

  // Picking a page that already has settings loads them, so saving edits that page.
  const pick = (path: string) => {
    const old = rules.find((r) => normalizePath(r.path) === normalizePath(path));
    setDraft(old ? { path: old.path, title: old.title || '', description: old.description || '', noIndex: !!old.noIndex } : { ...draft, path });
  };

  const add = async () => {
    const rule: PageSeoRule = {
      path: draft.path.trim(),
      ...(draft.title.trim() ? { title: draft.title.trim() } : {}),
      ...(draft.description.trim() ? { description: draft.description.trim() } : {}),
      ...(draft.noIndex ? { noIndex: true } : {}),
    };
    const others = rules.filter((r) => normalizePath(r.path) !== normalizePath(rule.path));
    const problem = pageSeoProblem(rule, others);
    if (problem) return notify(problem, 'error');
    if (others.length >= MAX_PAGE_SEO) return notify(`Up to ${MAX_PAGE_SEO} pages. Remove old ones first.`, 'error');
    await store([...others, rule], 'Saved. Search engines see it on their next visit.');
    setDraft(empty);
  };

  const remove = (r: PageSeoRule) =>
    window.confirm(`Remove the search settings for ${r.path}? The page goes back to its automatic title and description.`) &&
    store(rules.filter((x) => x !== r), 'Removed.');

  return (
    <section className="kd-panel kd-form" aria-labelledby="seo-pages">
      <h2 id="seo-pages">Page and category SEO ({rules.length})</h2>
      <p className="kd-panel__note">
        Your own search title and description for the homepage, a category, a state or any other page. Leave a box empty to keep the automatic
        text. Stories have these settings in the editor, under Search and sharing.
      </p>
      {conflict && <ConflictNote keys={conflict} onReload={reload} onOverwrite={() => store(rules, 'Saved.', true)} />}

      <div className="kd-form kd-form--2">
        <Field label="Page" id="ps-path" help="Pick from the list or type a path, e.g. /sports, /state/bihar, /tag/चुनाव.">
          <input id="ps-path" className="kd-input" list="ps-pages" value={draft.path} onChange={(e) => pick(e.target.value)} placeholder="/sports" />
        </Field>
        <Field label={`Search title (${draft.title.length}/${PAGE_TITLE_MAX})`} id="ps-title" help="Best between 30 and 60 characters.">
          <input id="ps-title" className="kd-input kd-input--hi" value={draft.title} maxLength={PAGE_TITLE_MAX} onChange={(e) => setDraft({ ...draft, title: e.target.value })} lang="hi" />
        </Field>
        <Field label={`Search description (${draft.description.length}/${PAGE_DESC_MAX})`} id="ps-desc" span help="Best between 70 and 160 characters.">
          <textarea
            id="ps-desc"
            className="kd-input kd-input--hi"
            rows={2}
            value={draft.description}
            maxLength={PAGE_DESC_MAX}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            lang="hi"
          />
        </Field>
      </div>
      <label className="kd-check">
        <input type="checkbox" checked={draft.noIndex} onChange={(e) => setDraft({ ...draft, noIndex: e.target.checked })} />
        <span>Hide this page from Google (noindex; also left out of the sitemap)</span>
      </label>
      <datalist id="ps-pages">
        {PAGES.map((p) => (
          <option key={p.path} value={p.path}>
            {p.name}
          </option>
        ))}
      </datalist>
      <div>
        <button type="button" className="kd-btn kd-btn--primary" onClick={add} disabled={busy || !draft.path.trim()}>
          {busy ? 'Saving…' : 'Save page settings'}
        </button>
      </div>

      {rules.length > 0 && (
        <div className="kd-table-wrap">
          <table className="kd-table">
            <thead>
              <tr>
                <th scope="col">Page</th>
                <th scope="col">Search title and description</th>
                <th scope="col">Google</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.path}>
                  <td className="kd-table__title">
                    <a href={r.path} target="_blank" rel="noopener noreferrer">
                      {r.path}
                    </a>
                    {nameOf.get(normalizePath(r.path)) && <div className="kd-help">{nameOf.get(normalizePath(r.path))}</div>}
                  </td>
                  <td lang="hi">
                    {r.title || <span className="kd-help">Automatic title</span>}
                    {r.description && <div className="kd-help">{r.description}</div>}
                  </td>
                  <td>{r.noIndex ? 'Hidden' : 'Shown'}</td>
                  <td>
                    <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => pick(r.path)} disabled={busy}>
                      Edit
                    </button>{' '}
                    <button type="button" className="kd-btn kd-btn--danger kd-btn--sm" onClick={() => remove(r)} disabled={busy}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export const PageSeo = reloadable(PageSeoForm);
