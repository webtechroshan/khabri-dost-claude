import React, { useMemo, useState } from 'react';
import { useNewsroom, PageHead, StatusPill, fmtDate, STATUS_LABELS } from './context';
import { categoryLabel } from '../site/format';
import { CATEGORY_IDS } from '../../utils/routes';
import type { ScreenId } from './NewsroomApp';
import type { NewsArticle, NewsCategory } from '../../types/news';
import { ScheduleAgenda } from './Workflow';
import { expiredTrash, TRASH_DAYS, waiting } from '../../utils/workflow';

const TABS = ['all', 'draft', 'pending_review', 'scheduled', 'published', 'archived', 'none', 'trash'] as const;
/** "All" leaves out the trash. */
const inTab = (a: NewsArticle, t: string) => (t === 'all' ? a.status !== 'trash' : t === 'none' ? !a.status : a.status === t);
const PER_PAGE = [10, 20, 50, 100] as const;
const COLUMNS = [
  ['status', 'Status'],
  ['category', 'Category'],
  ['author', 'Author'],
  ['updated', 'Updated'],
  ['published', 'Published'],
  ['views', 'Views'],
] as const;
type Col = (typeof COLUMNS)[number][0];
type SortBy = 'changed' | 'published' | 'views';
interface ListPrefs {
  perPage: number;
  hidden: Col[];
  sort: SortBy;
}
const PREFS_KEY = 'kd-nr-news-list';
/** Screen options are a per-browser preference (like WordPress), kept in localStorage; no personal data. */
const readPrefs = (): ListPrefs => {
  const base: ListPrefs = { perPage: 20, hidden: ['author', 'published'], sort: 'changed' };
  try {
    const v = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    return {
      perPage: PER_PAGE.includes(v.perPage) ? v.perPage : base.perPage,
      hidden: Array.isArray(v.hidden) ? v.hidden.filter((c: string) => COLUMNS.some(([k]) => k === c)) : base.hidden,
      sort: ['changed', 'published', 'views'].includes(v.sort) ? v.sort : base.sort,
    };
  } catch {
    return base;
  }
};
const time = (s?: string) => Date.parse(s || '') || 0;

export const NewsList: React.FC<{ initialTab?: string; go: (s: ScreenId, arg?: string) => void }> = ({ initialTab, go }) => {
  const { articles, saveArticle, deleteArticle, me, viewArticle, notify } = useNewsroom();
  const [tab, setTab] = useState<string>(TABS.includes(initialTab as any) ? (initialTab as string) : 'all');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(initialTab?.startsWith('cat:') ? initialTab.slice(4) : 'all');
  const [newCat, setNewCat] = useState('');
  const [prefs, setPrefsState] = useState<ListPrefs>(readPrefs);
  const setPrefs = (p: Partial<ListPrefs>) =>
    setPrefsState((old) => {
      const next = { ...old, ...p };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        /* private mode: the choice lasts for this visit */
      }
      return next;
    });
  const [page, setPage] = useState(0);
  const show = (c: Col) => !prefs.hidden.includes(c);
  const [mineOnly, setMineOnly] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  const cats = useMemo(() => Array.from(new Set(articles.map((a) => a.category))).sort(), [articles]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return articles
      .filter((a) => inTab(a, tab))
      .filter((a) => cat === 'all' || a.category === cat)
      .filter((a) => !mineOnly || a.authorUid === me.uid)
      .filter((a) => !needle || a.title.toLowerCase().includes(needle) || (a.authorName || '').toLowerCase().includes(needle))
      .sort((a, b) =>
        // Review queue: oldest submission first. Scheduled: soonest first. Otherwise the order from Screen options.
        prefs.sort === 'views' && tab !== 'pending_review' && tab !== 'scheduled'
          ? (b.viewsCount || 0) - (a.viewsCount || 0)
          : prefs.sort === 'published' && tab !== 'pending_review' && tab !== 'scheduled'
            ? time(b.publishedAt || b.createdAt) - time(a.publishedAt || a.createdAt)
            : tab === 'pending_review'
          ? (Date.parse(a.updatedAt || a.createdAt) || 0) - (Date.parse(b.updatedAt || b.createdAt) || 0)
          : tab === 'scheduled'
            ? (Date.parse(a.scheduledFor || '') || 0) - (Date.parse(b.scheduledFor || '') || 0)
            : (Date.parse(b.updatedAt || b.createdAt) || 0) - (Date.parse(a.updatedAt || a.createdAt) || 0)
      );
  }, [articles, tab, q, cat, mineOnly, me.uid, prefs.sort]);

  const count = (t: string) => articles.filter((a) => inTab(a, t)).length;

  const setStatus = async (a: NewsArticle, status: NewsArticle['status']) => {
    try {
      await saveArticle({ ...a, status, ...(status === 'published' && !a.publishedAt ? { publishedAt: new Date().toISOString() } : {}) });
      notify(`“${a.title.slice(0, 40)}” is now ${STATUS_LABELS[status || ''] || status}.`);
    } catch {
      /* saveArticle already reported the error */
    }
  };
  const pages = Math.max(1, Math.ceil(list.length / prefs.perPage));
  const at = Math.min(page, pages - 1);
  const visible = list.slice(at * prefs.perPage, (at + 1) * prefs.perPage);
  const chosen = visible.filter((a) => picked.has(a.id));
  const toggle = (id: string) =>
    setPicked((p) => {
      const n = new Set(p);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  /** Apply one action to every selected article, one at a time, and report how many worked. */
  const bulk = async (label: string, run: (a: NewsArticle) => Promise<unknown>, confirmText?: string) => {
    if (!chosen.length || (confirmText && !window.confirm(confirmText))) return;
    setBusy(true);
    let ok = 0;
    for (const a of chosen) {
      try {
        await run(a);
        ok++;
      } catch {
        /* reported by saveArticle / deleteArticle */
      }
    }
    setBusy(false);
    setPicked(new Set());
    notify(`${label}: ${ok} of ${chosen.length} done.`, ok === chosen.length ? 'ok' : 'error');
  };
  const publishedNow = (a: NewsArticle) =>
    saveArticle({ ...a, status: 'published', ...(a.publishedAt ? {} : { publishedAt: new Date().toISOString() }) });

  const toTrash = (a: NewsArticle) => saveArticle({ ...a, status: 'trash', trashedAt: new Date().toISOString() });
  const restore = (a: NewsArticle) => saveArticle({ ...a, status: 'draft', trashedAt: undefined });
  const remove = async (a: NewsArticle) => {
    if (!window.confirm(`Delete “${a.title}” permanently? This cannot be undone.`)) return;
    await deleteArticle(a.id);
  };
  const expired = expiredTrash(articles);
  const emptyOld = async () => {
    if (!window.confirm(`Permanently delete ${expired.length} stories that have been in the trash for more than ${TRASH_DAYS} days? This cannot be undone.`)) return;
    let ok = 0;
    for (const a of expired) await deleteArticle(a.id).then(() => ok++, () => undefined);
    notify(`Deleted ${ok} of ${expired.length}.`, ok === expired.length ? 'ok' : 'error');
  };

  return (
    <div className="kd-nr__page">
      <PageHead
        title="News"
        sub={me.isEditor ? 'All newsroom articles.' : 'Your articles. Editors publish them after review.'}
        actions={
          <button type="button" className="kd-btn kd-btn--primary" onClick={() => go('editor')}>
            New article
          </button>
        }
      />
      <div className="kd-tabs" role="tablist" aria-label="Filter by status">
        {TABS.filter((t) => t !== 'none' || count('none') > 0).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => (setTab(t), setPage(0))}>
            {t === 'all' ? 'All' : t === 'none' ? 'No status' : STATUS_LABELS[t]} ({count(t)})
          </button>
        ))}
      </div>
      {tab === 'trash' && (
        <p className="kd-panel__note">
          Stories in the trash are hidden from readers. Restore puts a story back as a draft. After {TRASH_DAYS} days an administrator can delete them for good.{' '}
          {me.isAdmin && expired.length > 0 && (
            <button type="button" className="kd-btn kd-btn--danger kd-btn--sm" onClick={emptyOld}>
              Delete {expired.length} older than {TRASH_DAYS} days
            </button>
          )}
        </p>
      )}
      {tab === 'pending_review' && list.length > 0 && <p className="kd-panel__note">Oldest first, so nothing waits too long.</p>}
      {tab === 'scheduled' && <ScheduleAgenda articles={articles} open={(id) => go('editor', id)} />}
      <div className="kd-toolbar">
        <label htmlFor="nl-q" className="sr-only">
          Search
        </label>
        <input id="nl-q" className="kd-input" type="search" placeholder="Search title or author" value={q} onChange={(e) => (setQ(e.target.value), setPage(0))} />
        <label htmlFor="nl-cat" className="sr-only">
          Category
        </label>
        <select id="nl-cat" className="kd-select" value={cat} onChange={(e) => (setCat(e.target.value), setPage(0))}>
          <option value="all">All categories</option>
          {cats.map((c) => (
            <option key={c} value={c}>
              {categoryLabel(c)}
            </option>
          ))}
        </select>
        {me.isEditor && (
          <label className="kd-check">
            <input type="checkbox" checked={mineOnly} onChange={(e) => (setMineOnly(e.target.checked), setPage(0))} /> Only my articles
          </label>
        )}
      </div>
      <details className="kd-screenopts">
        <summary>Screen options</summary>
        <div className="kd-screenopts__body">
          <fieldset>
            <legend>Columns</legend>
            {COLUMNS.map(([k, label]) => (
              <label key={k} className="kd-check">
                <input type="checkbox" checked={show(k)} onChange={(e) => setPrefs({ hidden: e.target.checked ? prefs.hidden.filter((c) => c !== k) : [...prefs.hidden, k] })} /> {label}
              </label>
            ))}
          </fieldset>
          <label className="kd-field">
            <span>Stories per page</span>
            <select className="kd-select" value={prefs.perPage} onChange={(e) => (setPrefs({ perPage: Number(e.target.value) }), setPage(0))}>
              {PER_PAGE.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="kd-field">
            <span>Order</span>
            <select className="kd-select" value={prefs.sort} onChange={(e) => (setPrefs({ sort: e.target.value as SortBy }), setPage(0))}>
              <option value="changed">Last changed first</option>
              <option value="published">Newest published first</option>
              <option value="views">Most views first</option>
            </select>
          </label>
        </div>
      </details>
      {me.isEditor && chosen.length > 0 && (
        <div className="kd-toolbar kd-bulkbar" role="region" aria-label="Selected articles">
          <strong>{chosen.length} selected</strong>
          {tab === 'trash' ? (
            <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={busy} onClick={() => bulk('Restored', restore)}>
              Restore
            </button>
          ) : (
            <>
          <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={busy} onClick={() => bulk('Published', publishedNow)}>
            Publish
          </button>
          <button
            type="button"
            className="kd-btn kd-btn--secondary kd-btn--sm"
            disabled={busy}
            onClick={() => bulk('Unpublished', (a) => saveArticle({ ...a, status: 'archived' }))}
          >
            Unpublish
          </button>
          <label className="sr-only" htmlFor="nl-newcat">
            New category for the selected stories
          </label>
          <select id="nl-newcat" className="kd-select" value={newCat} disabled={busy} onChange={(e) => setNewCat(e.target.value)}>
            <option value="">Change category to…</option>
            {CATEGORY_IDS.filter((c) => c !== 'trending').map((c) => (
              <option key={c} value={c}>
                {categoryLabel(c)}
              </option>
            ))}
          </select>
          <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={busy || !newCat} onClick={() => bulk('Category changed', (a) => saveArticle({ ...a, category: newCat as NewsCategory, subcategory: undefined }))}>
            Apply
          </button>
          <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" disabled={busy} onClick={() => bulk('Moved to trash', toTrash)}>
            Move to trash
          </button>
            </>
          )}
          {me.isAdmin && tab === 'trash' && (
            <button
              type="button"
              className="kd-btn kd-btn--danger kd-btn--sm"
              disabled={busy}
              onClick={() => bulk('Deleted', (a) => deleteArticle(a.id), `Delete ${chosen.length} articles permanently? This cannot be undone.`)}
            >
              Delete forever
            </button>
          )}
          <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" disabled={busy} onClick={() => setPicked(new Set())}>
            Clear selection
          </button>
        </div>
      )}
      {list.length === 0 ? (
        <p className="kd-denied">No articles match.</p>
      ) : (
        <div className="kd-table-wrap">
          <table className="kd-table">
            <thead>
              <tr>
                {me.isEditor && (
                  <th scope="col">
                    <input
                      type="checkbox"
                      aria-label="Select all shown articles"
                      checked={visible.length > 0 && chosen.length === visible.length}
                      onChange={(e) => setPicked(new Set(e.target.checked ? visible.map((a) => a.id) : []))}
                    />
                  </th>
                )}
                <th scope="col">Article</th>
                {show('status') && <th scope="col">Status</th>}
                {show('category') && <th scope="col">Category</th>}
                {show('author') && <th scope="col">Author</th>}
                {show('updated') && <th scope="col">Updated</th>}
                {show('published') && <th scope="col">Published</th>}
                {show('views') && (
                  <th scope="col" className="kd-num">
                    Views
                  </th>
                )}
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((a) => {
                const mine = a.authorUid === me.uid;
                const canEdit = me.isEditor || (mine && (a.status === 'draft' || a.status === 'pending_review' || !a.status));
                return (
                  <tr key={a.id}>
                    {me.isEditor && (
                      <td>
                        <input type="checkbox" aria-label={`Select “${a.title.slice(0, 60)}”`} checked={picked.has(a.id)} onChange={() => toggle(a.id)} />
                      </td>
                    )}
                    <td className="kd-table__title">
                      {a.title}
                      <span className="kd-table__sub">
                        {a.authorName || '—'}
                        {a.status === 'scheduled' && a.scheduledFor ? ` · goes live ${fmtDate(a.scheduledFor)}` : ''}
                        {a.status === 'pending_review' ? ` · waiting ${waiting(a.updatedAt || a.createdAt)}` : ''}
                        {a.status === 'trash' && a.trashedAt ? ` · trashed ${fmtDate(a.trashedAt)}` : ''}
                      </span>
                    </td>
                    {show('status') && (
                      <td>
                        <StatusPill status={a.status} />
                      </td>
                    )}
                    {show('category') && <td>{categoryLabel(a.category)}</td>}
                    {show('author') && <td>{a.authorName || '—'}</td>}
                    {show('updated') && <td className="kd-td-date">{fmtDate(a.updatedAt || a.createdAt)}</td>}
                    {show('published') && <td className="kd-td-date">{a.publishedAt ? fmtDate(a.publishedAt) : '—'}</td>}
                    {show('views') && <td className="kd-td-views kd-num">{(a.viewsCount || 0).toLocaleString('en-IN')}</td>}
                    <td>
                      <div className="kd-table__actions">
                        {a.status === 'trash' ? (
                          <>
                            {me.isEditor && (
                              <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" onClick={() => restore(a).then(() => notify('Restored as a draft.'), () => undefined)}>
                                Restore
                              </button>
                            )}
                            {me.isAdmin && (
                              <button type="button" className="kd-btn kd-btn--danger kd-btn--sm" onClick={() => remove(a)}>
                                Delete forever
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                        {canEdit && (
                          <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" onClick={() => go('editor', a.id)}>
                            Edit
                          </button>
                        )}
                        <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => viewArticle(a)}>
                          View
                        </button>
                        {me.isEditor && a.status !== 'published' && (
                          <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => setStatus(a, 'published')}>
                            Publish
                          </button>
                        )}
                        {me.isEditor && a.status === 'published' && (
                          <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => setStatus(a, 'archived')}>
                            Unpublish
                          </button>
                        )}
                        {me.isEditor && (
                          <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => toTrash(a).then(() => notify('Moved to the trash.'), () => undefined)}>
                            Trash
                          </button>
                        )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {list.length > 0 && (
        <nav className="kd-nr-pager" aria-label="Pages">
          <span className="kd-help">
            {at * prefs.perPage + 1}–{Math.min(list.length, (at + 1) * prefs.perPage)} of {list.length}
          </span>
          <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={at === 0} onClick={() => setPage(at - 1)}>
            ‹ Previous
          </button>
          <span className="kd-help">
            Page {at + 1} of {pages}
          </span>
          <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>
            Next ›
          </button>
        </nav>
      )}
    </div>
  );
};
