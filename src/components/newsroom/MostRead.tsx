import React, { useEffect, useMemo, useState } from 'react';
import { fetchViewRanks } from '../../services/newsService';
import { dayKeysBetween, istMonthKey, istToday, lastDayKeys, MAX_RANGE_DAYS, prevMonthKey, sumRanks, type RankPeriod } from '../../utils/viewStats';
import { useNewsroom, Field } from './context';
import { categoryLabel } from '../site/format';
import type { ScreenId } from './NewsroomApp';

const TABS: Array<[RankPeriod, string]> = [
  ['today', 'Today'],
  ['yesterday', 'Yesterday'],
  ['week', 'Last 7 days'],
  ['month', 'This month'],
  ['lastMonth', 'Last month'],
  ['custom', 'Pick dates'],
  ['all', 'All time'],
];
const TOP = 10;
const MAX = 100;

type Row = { articleId: string; n: number };

const sumDays = async (keys: number[]) => sumRanks((await Promise.all(keys.map((k) => fetchViewRanks('viewDays', k, MAX)))).flat()).slice(0, MAX);

async function load(period: RankPeriod, from: string, to: string): Promise<Row[]> {
  const days = lastDayKeys(7);
  switch (period) {
    case 'today':
      return fetchViewRanks('viewDays', days[0], MAX);
    case 'yesterday':
      return fetchViewRanks('viewDays', days[1], MAX);
    case 'week':
      // One small query per day (up to 100 reads each), added up here.
      return sumDays(days);
    case 'custom':
      return sumDays(dayKeysBetween(from, to));
    case 'month':
      return fetchViewRanks('viewMonths', istMonthKey(), MAX);
    case 'lastMonth':
      return fetchViewRanks('viewMonths', prevMonthKey(), MAX);
    default:
      return [];
  }
}

/** Dashboard → Most read: ranking by views for today, yesterday, 7 days, this/last month and all time. */
export const MostRead: React.FC<{ go: (s: ScreenId, arg?: string) => void }> = ({ go }) => {
  const { articles } = useNewsroom();
  const [period, setPeriod] = useState<RankPeriod>('today');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [all, setAll] = useState(false);
  const [from, setFrom] = useState(istToday);
  const [to, setTo] = useState(istToday);

  useEffect(() => {
    if (period === 'all') return;
    let live = true;
    setRows(null);
    setError('');
    load(period, from, to)
      .then((r) => live && setRows(r))
      .catch(() => live && setError('Could not load view counts. Check your connection; a new database index can take a few minutes after the first deploy.'));
    return () => {
      live = false;
    };
  }, [period, from, to]);

  const byId = useMemo(() => new Map(articles.map((a) => [a.id, a])), [articles]);
  const ranked = useMemo(() => {
    const list =
      period === 'all'
        ? articles
            .filter((a) => (a.viewsCount || 0) > 0)
            .map((a) => ({ articleId: a.id, n: a.viewsCount || 0 }))
            .sort((a, b) => b.n - a.n)
            .slice(0, MAX)
        : rows || [];
    return list.filter((r) => byId.has(r.articleId));
  }, [period, rows, articles, byId]);
  const total = ranked.reduce((s, r) => s + r.n, 0);
  const shown = all ? ranked : ranked.slice(0, TOP);
  const loading = period !== 'all' && rows === null && !error;

  return (
    <section className="kd-panel" aria-labelledby="most-read">
      <h2 id="most-read">Most read</h2>
      <div className="kd-tabs" role="tablist" aria-label="Period">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={period === id} onClick={() => (setPeriod(id), setAll(false))}>
            {label}
          </button>
        ))}
      </div>
      {period === 'custom' && (
        <div className="kd-form kd-form--2">
          <Field label="From" id="mr-from" help={`Up to ${MAX_RANGE_DAYS} days at a time.`}>
            <input id="mr-from" type="date" className="kd-input" value={from} max={istToday()} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="To" id="mr-to">
            <input id="mr-to" type="date" className="kd-input" value={to} max={istToday()} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
      )}
      {loading ? (
        <p className="kd-help" aria-busy="true">
          Loading…
        </p>
      ) : error ? (
        <p className="kd-help" role="alert">
          {error}
        </p>
      ) : ranked.length === 0 ? (
        <p className="kd-help">No views counted for this period yet.</p>
      ) : (
        <>
          <p className="kd-help">
            {total.toLocaleString('en-IN')} views on the top {ranked.length} stories. Days run midnight to midnight India time. Counts started with this
            update, so older days are empty.
          </p>
          <div className={`kd-table-wrap${all ? ' kd-table-wrap--scroll' : ''}`}>
            <table className="kd-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Story</th>
                  <th scope="col">Category</th>
                  <th scope="col" className="kd-num">
                    Views
                  </th>
                  {period !== 'all' && (
                    <th scope="col" className="kd-num">
                      All time
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {shown.map((r, i) => {
                  const a = byId.get(r.articleId)!;
                  return (
                    <tr key={r.articleId}>
                      <td>{i + 1}</td>
                      <td className="kd-table__title">
                        <button type="button" className="kd-link" onClick={() => go('editor', a.id)} lang="hi">
                          {a.title}
                        </button>
                      </td>
                      <td lang="hi">{categoryLabel(a.category)}</td>
                      <td className="kd-num">{r.n.toLocaleString('en-IN')}</td>
                      {period !== 'all' && <td className="kd-num">{(a.viewsCount || 0).toLocaleString('en-IN')}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {ranked.length > TOP && (
            <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" onClick={() => setAll(!all)}>
              {all ? `Show top ${TOP}` : `Show all ${ranked.length}`}
            </button>
          )}
        </>
      )}
    </section>
  );
};
