import React, { useMemo, useState } from 'react';
import { useNewsroom, PageHead, Denied } from './context';
import { updateArticleTags } from '../../services/newsService';
import { renameTag, tagIndex } from '../../utils/tags';

/** Tags (editors): rename, merge near-duplicates or remove a tag in every story that carries it. */
export const TagsScreen: React.FC = () => {
  const { articles, notify, me } = useNewsroom();
  const [find, setFind] = useState('');
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const rows = useMemo(() => tagIndex(articles), [articles]);
  const shown = rows.filter((r) => !find.trim() || r.tag.toLowerCase().includes(find.trim().toLowerCase()));
  if (!me.isEditor) return <Denied what="managing tags" />;

  const apply = async (from: string, to: string, ids: string[]) => {
    to = to.trim();
    const what = !to ? `Remove “${from}” from ${ids.length} stories?` : rows.some((r) => r.tag === to) ? `Merge “${from}” into “${to}” in ${ids.length} stories?` : `Rename “${from}” to “${to}” in ${ids.length} stories?`;
    if (!window.confirm(what)) return;
    setBusy(true);
    let done = 0;
    for (const id of ids) {
      const a = articles.find((x) => x.id === id);
      if (!a) continue;
      await updateArticleTags(id, renameTag(a.tags || [], from, to))
        .then(() => done++)
        .catch(() => undefined);
    }
    setBusy(false);
    setEdits((e) => ({ ...e, [from]: '' }));
    notify(`${to ? 'Changed' : 'Removed'} “${from}”: ${done} of ${ids.length} stories done.`, done === ids.length ? 'ok' : 'error');
  };

  return (
    <div className="kd-nr__page">
      <PageHead
        title="Tags"
        sub="Tags on the newest 200 stories. Renaming to a tag that already exists merges the two. Tag changes do not change a story's “Updated on” date."
      />
      <div className="kd-toolbar">
        <label htmlFor="tg-find" className="sr-only">
          Find a tag
        </label>
        <input id="tg-find" className="kd-input" type="search" placeholder="Find a tag" value={find} onChange={(e) => setFind(e.target.value)} />
        <span className="kd-meta">{rows.length} tags</span>
      </div>
      {shown.length === 0 ? (
        <p className="kd-denied">{rows.length ? 'No tag matches.' : 'No story has tags yet.'}</p>
      ) : (
        <div className="kd-table-wrap">
          <table className="kd-table">
            <thead>
              <tr>
                <th scope="col">Tag</th>
                <th scope="col">Stories</th>
                <th scope="col">Rename or merge into</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.tag}>
                  <td lang="hi">
                    {r.tag}
                    {r.twins.length > 0 && <div className="kd-meta">Looks like: {r.twins.join(', ')}</div>}
                  </td>
                  <td>{r.ids.length}</td>
                  <td>
                    <label className="sr-only" htmlFor={`tg-${r.tag}`}>
                      New name for {r.tag}
                    </label>
                    <input
                      id={`tg-${r.tag}`}
                      className="kd-input kd-input--hi"
                      lang="hi"
                      list="tg-all"
                      maxLength={60}
                      value={edits[r.tag] ?? ''}
                      placeholder={r.twins[0] || ''}
                      onChange={(e) => setEdits((x) => ({ ...x, [r.tag]: e.target.value }))}
                    />
                  </td>
                  <td>
                    <div className="kd-table__actions">
                      <button
                        type="button"
                        className="kd-btn kd-btn--secondary kd-btn--sm"
                        disabled={busy || !(edits[r.tag] || '').trim() || (edits[r.tag] || '').trim() === r.tag}
                        onClick={() => apply(r.tag, edits[r.tag] || '', r.ids)}
                      >
                        Apply
                      </button>
                      <button type="button" className="kd-btn kd-btn--danger kd-btn--sm" disabled={busy} onClick={() => apply(r.tag, '', r.ids)}>
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <datalist id="tg-all">
            {rows.map((r) => (
              <option key={r.tag} value={r.tag} />
            ))}
          </datalist>
        </div>
      )}
    </div>
  );
};
