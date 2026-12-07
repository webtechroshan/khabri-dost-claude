import React, { useEffect, useState } from 'react';
// Firebase loads only when a reader votes or has voted (to show the counts).
const pollStore = () => Promise.all([import('firebase/firestore'), import('../../firebase')]).then(([fs, { db }]) => ({ ...fs, db }));
import type { ArticleSidebarWidgets } from '../../types/news';
import { RASHIS, pollIsReady, pollOptions, ratesAreFresh, rashifalIsToday } from '../../utils/widgets';

const rupees = (n?: number) => (n && n > 0 ? `₹${Math.round(n).toLocaleString('en-IN')}` : '');
const hindiDate = (d: string) => new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });


const RatesWidget: React.FC<{ w: ArticleSidebarWidgets }> = ({ w }) => {
  const rows = [
    ['24 कैरेट', w.goldRate24k],
    ['22 कैरेट', w.goldRate22k],
    ['18 कैरेट', w.goldRate18k],
  ].filter(([, v]) => (v as number) > 0) as Array<[string, number]>;
  return (
    <section className="kd-wbox" aria-labelledby="w-rates">
      <h2 id="w-rates" className="kd-panel-title">
        {w.goldRateWidgetTitle || 'सोने-चांदी का भाव'}
        {w.goldRateCity && <span className="kd-wbox__sub"> · {w.goldRateCity}</span>}
      </h2>
      <table className="kd-rates">
        <caption className="sr-only">सोना प्रति 10 ग्राम, चांदी प्रति किलो</caption>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">सोना {k} <small>/10 ग्राम</small></th>
              <td>{rupees(v)}</td>
            </tr>
          ))}
          {w.silverRate1kg! > 0 && (
            <tr>
              <th scope="row">चांदी <small>/किलो</small></th>
              <td>{rupees(w.silverRate1kg)}</td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="kd-wbox__note">
        अपडेट: {hindiDate(w.goldRateUpdateDate!)}
        {w.goldRateSource && <> · स्रोत: {w.goldRateSource}</>}. ख़रीदने से पहले अपने ज्वैलर से भाव पक्का करें।
      </p>
    </section>
  );
};

const RashifalWidget: React.FC<{ w: ArticleSidebarWidgets }> = ({ w }) => {
  const list = RASHIS.map((r) => ({ ...r, entry: (w.customRashifalList || []).find((e) => e.id === r.id && e.prediction?.trim()) })).filter((r) => r.entry);
  const [pick, setPick] = useState(list[0]?.id);
  const cur = list.find((r) => r.id === pick) || list[0];
  if (!cur) return null;
  return (
    <section className="kd-wbox" aria-labelledby="w-rashi">
      <h2 id="w-rashi" className="kd-panel-title">
        {w.rashifalWidgetTitle || 'दैनिक राशिफल'}
        <span className="kd-wbox__sub"> · {hindiDate(w.rashifalDate!)}</span>
      </h2>
      <div className="kd-rashi__pills" role="group" aria-label="राशि चुनें">
        {list.map((r) => (
          <button key={r.id} type="button" aria-pressed={r.id === cur.id} onClick={() => setPick(r.id)}>
            <span aria-hidden="true">{r.symbol}</span> {r.name}
          </button>
        ))}
      </div>
      <p className="kd-rashi__text" aria-live="polite">
        <strong>{cur.name}:</strong> {cur.entry!.prediction}
      </p>
      {(cur.entry!.luckyNumber > 0 || cur.entry!.luckyColor) && (
        <p className="kd-wbox__note">
          {cur.entry!.luckyNumber > 0 && <>शुभ अंक: {cur.entry!.luckyNumber} </>}
          {cur.entry!.luckyColor && <>· शुभ रंग: {cur.entry!.luckyColor}</>}
        </p>
      )}
      <p className="kd-wbox__note">मनोरंजन हेतु; इसे किसी फ़ैसले का आधार न बनाएँ।</p>
    </section>
  );
};

const PollWidget: React.FC<{ w: ArticleSidebarWidgets }> = ({ w }) => {
  const options = pollOptions(w);
  const id = w.pollId!;
  const storeKey = `kd-poll-${id}`;
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [mine, setMine] = useState<string | null>(() => {
    try {
      return localStorage.getItem(storeKey);
    } catch {
      return null;
    }
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!mine) return;
    pollStore()
      .then(({ getDoc, doc, db }) => getDoc(doc(db, 'poll_votes', id)))
      .then((s) => setCounts((s.data() as Record<string, number>) || {}))
      .catch(() => setCounts({}));
  }, [id, mine]);

  const vote = async (k: string) => {
    setBusy(true);
    setError('');
    try {
      const { setDoc, doc, increment, db } = await pollStore();
      await setDoc(doc(db, 'poll_votes', id), { [k]: increment(1) }, { merge: true });
      try {
        localStorage.setItem(storeKey, k);
      } catch {
        /* private mode: the vote still counts */
      }
      setMine(k);
    } catch {
      setError('वोट दर्ज नहीं हुआ, थोड़ी देर बाद फिर कोशिश करें।');
    } finally {
      setBusy(false);
    }
  };

  const total = counts ? options.reduce((n, o) => n + (counts[o.k] || 0), 0) : 0;
  return (
    <section className="kd-wbox" aria-labelledby="w-poll">
      <h2 id="w-poll" className="kd-panel-title">
        पाठकों की राय
      </h2>
      <p className="kd-poll__q">{w.pollQuestion}</p>
      {!mine ? (
        <div className="kd-poll__opts">
          {options.map((o) => (
            <button key={o.k} type="button" className="kd-btn kd-btn--secondary kd-btn--block" disabled={busy} onClick={() => vote(o.k)}>
              {o.label}
            </button>
          ))}
        </div>
      ) : (
        <ul className="kd-poll__res" aria-live="polite">
          {options.map((o) => {
            const pct = total ? Math.round(((counts?.[o.k] || 0) * 100) / total) : 0;
            return (
              <li key={o.k}>
                <span>
                  {o.label}
                  {o.k === mine && ' (आपका वोट)'}
                </span>
                <span>{counts ? `${pct}%` : '…'}</span>
                <span className="kd-poll__bar" style={{ width: `${pct}%` }} aria-hidden="true" />
              </li>
            );
          })}
        </ul>
      )}
      {error && (
        <p className="kd-field__err" role="alert">
          {error}
        </p>
      )}
      <p className="kd-wbox__note">
        {mine && counts ? `${total.toLocaleString('hi-IN')} वोट · ` : ''}यह पाठकों की राय है, वैज्ञानिक सर्वे नहीं। हर ब्राउज़र से एक वोट।
      </p>
    </section>
  );
};

/** Sidebar widgets; each one appears only when the newsroom has entered real, current data. */
export const SidebarWidgets: React.FC<{ w?: ArticleSidebarWidgets }> = ({ w }) => {
  if (!w) return null;
  return (
    <>
      {pollIsReady(w) && <PollWidget key={w.pollId} w={w} />}
      {ratesAreFresh(w) && <RatesWidget w={w} />}
      {rashifalIsToday(w) && <RashifalWidget w={w} />}
    </>
  );
};
