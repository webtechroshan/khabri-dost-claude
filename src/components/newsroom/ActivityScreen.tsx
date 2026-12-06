import React, { useEffect, useMemo, useState } from 'react';
import { useNewsroom, PageHead, Denied, fmtDate } from './context';
import { subscribeActivity, type ActivityEntry } from '../../services/newsService';
import { ACTIVITY_LABELS } from '../../utils/activity';
import type { ScreenId } from './NewsroomApp';

/** Activity log (administrators): who published, edited, trashed or deleted what, and when. Entries cannot be changed. */
export const ActivityScreen: React.FC<{ go: (s: ScreenId, arg?: string) => void }> = ({ go }) => {
  const { me, articles } = useNewsroom();
  const [entries, setEntries] = useState<ActivityEntry[] | null>(null);
  const [who, setWho] = useState('');
  const [what, setWhat] = useState('');
  const [find, setFind] = useState('');
  useEffect(() => (me.isAdmin ? subscribeActivity(setEntries, () => setEntries([])) : undefined), [me.isAdmin]);
  const people = useMemo(() => Array.from(new Map((entries || []).map((e) => [e.byUid, e.byName])).entries()), [entries]);
  const shown = (entries || []).filter(
    (e) => (!who || e.byUid === who) && (!what || e.action === what) && (!find.trim() || `${e.target} ${e.byName}`.toLowerCase().includes(find.trim().toLowerCase()))
  );
  if (!me.isAdmin) return <Denied what="the activity log" />;

  return (
    <div className="kd-nr__page">
      <PageHead
        title="Activity log"
        sub="The newest 300 actions taken in this newsroom. Entries are written by the newsroom when a member acts, and nobody can change or delete them."
      />
      <div className="kd-toolbar">
        <label htmlFor="ac-who" className="sr-only">
          Person
        </label>
        <select id="ac-who" className="kd-select" value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="">Everyone</option>
          {people.map(([uid, name]) => (
            <option key={uid} value={uid}>
              {name}
            </option>
          ))}
        </select>
        <label htmlFor="ac-what" className="sr-only">
          Action
        </label>
        <select id="ac-what" className="kd-select" value={what} onChange={(e) => setWhat(e.target.value)}>
          <option value="">All actions</option>
          {Object.entries(ACTIVITY_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <label htmlFor="ac-find" className="sr-only">
          Find a story or person
        </label>
        <input id="ac-find" className="kd-input" type="search" placeholder="Find a story or person" value={find} onChange={(e) => setFind(e.target.value)} />
      </div>
      {entries === null ? (
        <p className="kd-meta">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="kd-denied">{entries.length ? 'Nothing matches these filters.' : 'No activity yet.'}</p>
      ) : (
        <div className="kd-table-wrap">
          <table className="kd-table">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Who</th>
                <th scope="col">What</th>
                <th scope="col">Item</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((e) => {
                const story = e.targetId && articles.find((a) => a.id === e.targetId);
                return (
                  <tr key={e.id}>
                    <td>{fmtDate(new Date(e.at).toISOString())}</td>
                    <td lang="hi">{e.byName}</td>
                    <td>{ACTIVITY_LABELS[e.action as keyof typeof ACTIVITY_LABELS] || e.action}</td>
                    <td lang="hi">
                      {story ? (
                        <button type="button" className="kd-link" onClick={() => go('editor', story.id)}>
                          {e.target || story.title}
                        </button>
                      ) : (
                        e.target || '—'
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
