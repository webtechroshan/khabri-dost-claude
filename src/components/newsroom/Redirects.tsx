import React, { useMemo, useState } from 'react';
import { useNewsroom, Field, useSettingsSave, ConflictNote, reloadable, fmtDate } from './context';
import { MAX_REDIRECTS, normalizePath, redirectProblem, type RedirectRule, type RedirectType } from '../../utils/redirects';
import { articleHref } from '../site/format';

const TYPE_LABELS: Record<RedirectType, string> = {
  301: '301 Moved for good',
  302: '302 Moved for now',
  410: '410 Deleted (gone)',
};

const empty = { from: '', to: '', type: 301 as RedirectType, note: '' };

/** SEO → Redirects: send old or deleted story links to another page (like the WordPress Redirection plugin). Admins only. */
const RedirectsForm: React.FC<{ reload: () => void }> = ({ reload }) => {
  const { settings, articles, me, notify } = useNewsroom();
  const rules: RedirectRule[] = useMemo(() => (Array.isArray(settings.redirects) ? settings.redirects : []), [settings.redirects]);
  const [draft, setDraft] = useState(empty);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const { save, conflict } = useSettingsSave(false, reload);

  const titleOf = useMemo(() => {
    const m = new Map(articles.map((a) => [normalizePath(articleHref(a)), a.title]));
    return (p: string) => m.get(normalizePath(p));
  }, [articles]);
  const covered = useMemo(() => new Set(rules.map((r) => normalizePath(r.from))), [rules]);
  // Stories readers can no longer open: good candidates for a redirect.
  const gone = useMemo(
    () => articles.filter((a) => (a.status === 'trash' || a.status === 'archived') && !covered.has(normalizePath(articleHref(a)))).slice(0, 20),
    [articles, covered]
  );
  const live = useMemo(() => articles.filter((a) => a.status === 'published').slice(0, 300), [articles]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [...rules].reverse();
    return q ? list.filter((r) => `${r.from} ${r.to} ${r.note || ''} ${titleOf(r.from) || ''} ${titleOf(r.to) || ''}`.toLowerCase().includes(q)) : list;
  }, [rules, query, titleOf]);

  if (!me.isAdmin) return null;

  const store = async (next: RedirectRule[], done: string, force = false) => {
    setBusy(true);
    try {
      if (await save({ redirects: next }, force)) notify(done);
    } catch {
      notify('Could not save. Check your connection and role.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const add = async () => {
    const rule: RedirectRule = {
      from: draft.from.trim(),
      to: draft.type === 410 ? '' : draft.to.trim(),
      type: draft.type,
      ...(draft.note.trim() ? { note: draft.note.trim().slice(0, 120) } : {}),
      at: new Date().toISOString(),
    };
    const problem = redirectProblem(rule, rules);
    if (problem) return notify(problem, 'error');
    if (rules.length >= MAX_REDIRECTS) return notify(`Up to ${MAX_REDIRECTS} redirects. Remove old ones first.`, 'error');
    await store([...rules, rule], 'Redirect added. It works straight away.');
    setDraft(empty);
  };

  const remove = (r: RedirectRule) => window.confirm(`Remove the redirect from ${r.from}?`) && store(rules.filter((x) => x !== r), 'Redirect removed.');

  return (
    <section className="kd-panel kd-form" aria-labelledby="seo-redirects">
      <h2 id="seo-redirects">Redirects ({rules.length})</h2>
      <p className="kd-panel__note">
        Send an old or deleted story link to another page. Use 301 when a story moved or was replaced, 302 for a short time, and 410 when it was
        removed for good. Search engines and readers follow it at once.
      </p>
      {conflict && <ConflictNote keys={conflict} onReload={reload} onOverwrite={() => store(rules, 'Saved.', true)} />}

      {gone.length > 0 && (
        <div>
          <p className="kd-help">Trashed or archived stories without a redirect:</p>
          <ul className="kd-checklist">
            {gone.map((a) => (
              <li key={a.id}>
                <span lang="hi">{a.title}</span>
                <button type="button" className="kd-link" onClick={() => setDraft({ ...empty, from: articleHref(a) })}>
                  Redirect…
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="kd-form kd-form--2">
        <Field label="From (path on this site)" id="rd-from" help="e.g. /article/abc123 or /old-page. Story links match with or without their readable words.">
          <input id="rd-from" className="kd-input" list="rd-stories" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} placeholder="/article/…" lang="en" />
        </Field>
        <Field label="Type" id="rd-type">
          <select id="rd-type" className="kd-select" value={draft.type} onChange={(e) => setDraft({ ...draft, type: Number(e.target.value) as RedirectType })}>
            {([301, 302, 410] as RedirectType[]).map((t) => (
              <option key={t} value={t}>
                {TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </Field>
        {draft.type !== 410 && (
          <Field label="To" id="rd-to" help="A path on this site (pick a story) or a full https:// address.">
            <input id="rd-to" className="kd-input" list="rd-live" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} placeholder="/article/… or /national" lang="en" />
          </Field>
        )}
        <Field label="Note (optional, staff only but stored in public settings)" id="rd-note">
          <input id="rd-note" className="kd-input" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} maxLength={120} />
        </Field>
      </div>
      <datalist id="rd-stories">
        {articles.slice(0, 300).map((a) => (
          <option key={a.id} value={articleHref(a)}>
            {a.title}
          </option>
        ))}
      </datalist>
      <datalist id="rd-live">
        {live.map((a) => (
          <option key={a.id} value={articleHref(a)}>
            {a.title}
          </option>
        ))}
      </datalist>
      <div>
        <button type="button" className="kd-btn kd-btn--primary" onClick={add} disabled={busy || !draft.from.trim() || (draft.type !== 410 && !draft.to.trim())}>
          {busy ? 'Saving…' : 'Add redirect'}
        </button>
      </div>

      {rules.length > 0 && (
        <>
          <Field label="Search redirects" id="rd-q">
            <input id="rd-q" className="kd-input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
          </Field>
          <div className="kd-table-wrap">
            <table className="kd-table">
              <thead>
                <tr>
                  <th scope="col">From</th>
                  <th scope="col">To</th>
                  <th scope="col">Type</th>
                  <th scope="col">Added</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.from + r.at}>
                    <td className="kd-table__title">
                      <a href={r.from} target="_blank" rel="noopener noreferrer">
                        {r.from}
                      </a>
                      {titleOf(r.from) && (
                        <div className="kd-help" lang="hi">
                          {titleOf(r.from)}
                        </div>
                      )}
                      {r.note && <div className="kd-help">{r.note}</div>}
                    </td>
                    <td>
                      {r.type === 410 ? '—' : r.to}
                      {r.type !== 410 && titleOf(r.to) && (
                        <div className="kd-help" lang="hi">
                          {titleOf(r.to)}
                        </div>
                      )}
                    </td>
                    <td>{r.type}</td>
                    <td>{r.at ? fmtDate(r.at) : ''}</td>
                    <td>
                      <button type="button" className="kd-btn kd-btn--danger kd-btn--sm" onClick={() => remove(r)} disabled={busy}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
};

export const Redirects = reloadable(RedirectsForm);
