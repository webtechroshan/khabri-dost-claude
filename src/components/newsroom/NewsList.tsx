import React, { useMemo, useState } from 'react';
import { useNewsroom, PageHead, StatusPill, fmtDate, STATUS_LABELS } from './context';
import { categoryLabel } from '../site/format';
import type { ScreenId } from './NewsroomApp';
import type { NewsArticle } from '../../types/news';
import { ScheduleAgenda } from './Workflow';
import { expiredTrash, TRASH_DAYS, waiting } from '../../utils/workflow';

const TABS = ['all', 'draft', 'pending_review', 'scheduled', 'published', 'archived', 'none', 'trash'] as const;
/** "All" leaves out the trash. */
const inTab = (a: NewsArticle, t: string) => (t === 'all' ? a.status !== 'trash' : t === 'none' ? !a.status : a.status === t);
const PAGE = 50;

export const NewsList: React.FC<{ initialTab?: string; go: (s: ScreenId, arg?: string) => void }> = ({ initialTab, go }) => {
  const { articles, saveArticle, deleteArticle, me, viewArticle, notify } = useNewsroom();
  const [tab, setTab] = useState<string>(TABS.includes(initialTab as any) ? (initialTab as string) : 'all');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [shown, setShown] = useState(PAGE);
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
        // Review queue: oldest submission first. Scheduled: soonest first. Otherwise newest change first.
        tab === 'pending_review'
          ? (Date.parse(a.updatedAt || a.createdAt) || 0) - (Date.parse(b.updatedAt || b.createdAt) || 0)
          : tab === 'scheduled'
            ? (Date.parse(a.scheduledFor || '') || 0) - (Date.parse(b.scheduledFor || '') || 0)
            : (Date.parse(b.updatedAt || b.createdAt) || 0) - (Date.parse(a.updatedAt || a.createdAt) || 0)
      );
  }, [articles, tab, q, cat, mineOnly, me.uid]);

  const count = (t: string) => articles.filter((a) => inTab(a, t)).length;

  const setStatus = async (a: NewsArticle, status: NewsArticle['status']) => {
    try {
      await saveArticle({ ...a, status, ...(status === 'published' && !a.publishedAt ? { publishedAt: new Date().toISOString() } : {}) });
      notify(`“${a.title.slice(0, 40)}” is now ${STATUS_LABELS[status || ''] || status}.`);
    } catch {
      /* saveArticle already reported the error */
    }
  };
  const visible = list.slice(0, shown);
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
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => (setTab(t), setShown(PAGE))}>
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
        <input id="nl-q" className="kd-input" type="search" placeholder="Search title or author" value={q} onChange={(e) => setQ(e.target.value)} />
        <label htmlFor="nl-cat" className="sr-only">
          Category
        </label>
        <select id="nl-cat" className="kd-select" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {cats.map((c) => (
            <option key={c} value={c}>
              {categoryLabel(c)}
            </option>
          ))}
        </select>
        {me.isEditor && (
          <label className="kd-check">
            <input type="checkbox" checked={mineOnly} onChange={(e) => (setMineOnly(e.target.checked), setShown(PAGE))} /> Only my articles
          </label>
        )}
      </div>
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
                <th scope="col">Status</th>
                <th scope="col">Category</th>
                <th scope="col">Updated</th>
                <th scope="col">Views</th>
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
                    <td>
                      <StatusPill status={a.status} />
                    </td>
                    <td>{categoryLabel(a.category)}</td>
                    <td className="kd-td-date">{fmtDate(a.updatedAt || a.createdAt)}</td>
                    <td className="kd-td-views">{a.viewsCount || 0}</td>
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
      {shown < list.length && (
        <div className="kd-more">
          <button type="button" className="kd-btn kd-btn--secondary" onClick={() => setShown((n) => n + PAGE)}>
            Show more ({list.length - shown})
          </button>
        </div>
      )}
    </div>
  );
};
