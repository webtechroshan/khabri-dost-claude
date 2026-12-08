import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
// Firebase loads only when a reader votes or has voted (to show the counts).
const pollStore = () => Promise.all([import('firebase/firestore'), import('../../firebase')]).then(([fs, { db }]) => ({ ...fs, db }));
import type { ArticleSidebarWidgets } from '../../types/news';
import { RASHIS, pollIsReady, pollOptions, ratesAreFresh, rashifalIsToday } from '../../utils/widgets';

const rupees = (n?: number) => (n && n > 0 ? `₹${Math.round(n).toLocaleString('en-IN')}` : '');
const hindiDate = (d: string) => new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });


/** One card at a time, moving on by itself every `ms`; it holds still while the pointer or keyboard focus is on it. */
const useSlide = (n: number, ms: number) => {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (n < 2 || held) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), ms);
    return () => clearTimeout(t);
  }, [i, n, ms, held]);
  const hold = { onMouseEnter: () => setHeld(true), onMouseLeave: () => setHeld(false), onFocus: () => setHeld(true), onBlur: () => setHeld(false) };
  return { i: Math.min(i, Math.max(n - 1, 0)), go: (k: number) => setI(((k % n) + n) % n), hold };
};

const Slides: React.FC<{ i: number; children: React.ReactNode[] }> = ({ i, children }) => (
  <div className="kd-wslide">
    <div className="kd-wslide__track" style={{ transform: `translateX(-${i * 100}%)` }}>
      {children.map((c, k) => (
        <div key={k} className="kd-wslide__item" aria-hidden={k !== i || undefined} inert={k !== i || undefined}>
          {c}
        </div>
      ))}
    </div>
  </div>
);

const SlideNav: React.FC<{ n: number; i: number; go: (k: number) => void; label: string }> = ({ n, i, go, label }) =>
  n > 1 ? (
    <div className="kd-wslide__nav" role="group" aria-label={label}>
      <button type="button" onClick={() => go(i - 1)} aria-label="पिछला">
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <span className="kd-wslide__dots">
        {Array.from({ length: n }, (_, k) => (
          <button key={k} type="button" aria-label={`${k + 1} / ${n}`} aria-current={k === i || undefined} onClick={() => go(k)} />
        ))}
      </span>
      <button type="button" onClick={() => go(i + 1)} aria-label="अगला">
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  ) : null;

const RatesWidget: React.FC<{ w: ArticleSidebarWidgets }> = ({ w }) => {
  const rows = [
    ['सोना 24 कैरेट', w.goldRate24k, 'प्रति 10 ग्राम', 'gold'],
    ['सोना 22 कैरेट', w.goldRate22k, 'प्रति 10 ग्राम', 'gold'],
    ['सोना 18 कैरेट', w.goldRate18k, 'प्रति 10 ग्राम', 'gold'],
    ['चांदी', w.silverRate1kg, 'प्रति किलो', 'silver'],
  ].filter(([, v]) => (v as number) > 0) as Array<[string, number, string, string]>;
  const { i, go, hold } = useSlide(rows.length, 3500);
  return (
    <section className="kd-wbox" aria-labelledby="w-rates" {...hold}>
      <h2 id="w-rates" className="kd-panel-title">
        {w.goldRateWidgetTitle || 'सोने-चांदी का भाव'}
        {w.goldRateCity && <span className="kd-wbox__sub"> · {w.goldRateCity}</span>}
      </h2>
      {/* Screen readers get the full table; the moving cards are for the eye. */}
      <table className="sr-only">
        <caption>सोना प्रति 10 ग्राम, चांदी प्रति किलो</caption>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{rupees(v)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-hidden="true">
        <Slides i={i}>
          {rows.map(([k, v, unit, kind]) => (
            <div key={k} className={`kd-rate kd-rate--${kind}`}>
              <span className="kd-rate__name">{k}</span>
              <strong className="kd-rate__price">{rupees(v)}</strong>
              <span className="kd-rate__unit">{unit}</span>
            </div>
          ))}
        </Slides>
      </div>
      <SlideNav n={rows.length} i={i} go={go} label="भाव बदलें" />
      <p className="kd-wbox__note">
        अपडेट: {hindiDate(w.goldRateUpdateDate!)}
        {w.goldRateSource && <> · स्रोत: {w.goldRateSource}</>}. ख़रीदने से पहले अपने ज्वैलर से भाव पक्का करें।
      </p>
    </section>
  );
};

const RashifalWidget: React.FC<{ w: ArticleSidebarWidgets }> = ({ w }) => {
  const list = RASHIS.map((r) => ({ ...r, entry: (w.customRashifalList || []).find((e) => e.id === r.id && e.prediction?.trim()) })).filter((r) => r.entry);
  const { i, go, hold } = useSlide(list.length, 6000);
  const pills = useRef<HTMLDivElement>(null);
  // Keep the chosen sign's pill in view as the cards move (scrolls the pill row only, never the page).
  useEffect(() => {
    const row = pills.current;
    const b = row?.children[i] as HTMLElement | undefined;
    if (row && b) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  }, [i]);
  if (!list.length) return null;
  return (
    <section className="kd-wbox" aria-labelledby="w-rashi" {...hold}>
      <h2 id="w-rashi" className="kd-panel-title">
        {w.rashifalWidgetTitle || 'दैनिक राशिफल'}
        <span className="kd-wbox__sub"> · {hindiDate(w.rashifalDate!)}</span>
      </h2>
      <div className="kd-rashi__pills" role="group" aria-label="राशि चुनें" ref={pills}>
        {list.map((r, k) => (
          <button key={r.id} type="button" aria-pressed={k === i} onClick={() => go(k)}>
            <span aria-hidden="true">{r.symbol}</span> {r.name}
          </button>
        ))}
      </div>
      <Slides i={i}>
        {list.map((r) => (
          <div key={r.id} className="kd-rashi__card">
            <span className="kd-rashi__sym" aria-hidden="true">
              {r.symbol}
            </span>
            <p className="kd-rashi__text">
              <strong>{r.name}:</strong> {r.entry!.prediction}
            </p>
            {(r.entry!.luckyNumber > 0 || r.entry!.luckyColor) && (
              <p className="kd-wbox__note">
                {r.entry!.luckyNumber > 0 && <>शुभ अंक: {r.entry!.luckyNumber} </>}
                {r.entry!.luckyColor && <>· शुभ रंग: {r.entry!.luckyColor}</>}
              </p>
            )}
          </div>
        ))}
      </Slides>
      <SlideNav n={list.length} i={i} go={go} label="राशि बदलें" />
      <p className="kd-wbox__note">मनोरंजन हेतु; इसे किसी फ़ैसले का आधार न बनाएँ।</p>
    </section>
  );
};

/** The poll question typed out letter by letter (again every few seconds) so the box catches the eye; the full text sits underneath, so nothing jumps. */
const TypedQuestion: React.FC<{ text: string }> = ({ text }) => {
  const parts = useMemo(
    () => (typeof Intl !== 'undefined' && 'Segmenter' in Intl ? Array.from(new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(text), (s) => s.segment) : Array.from(text)),
    [text]
  );
  const box = useRef<HTMLParagraphElement>(null);
  const [seen, setSeen] = useState(false);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') return setSeen(true);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => setN((x) => (x >= parts.length ? 0 : x + 1)), n >= parts.length ? 9000 : 60);
    return () => clearTimeout(t);
  }, [n, seen, parts.length]);
  return (
    <p className="kd-poll__q" ref={box}>
      <span className="kd-poll__ghost">{text}</span>
      <span className="kd-poll__typed" aria-hidden="true">
        {parts.slice(0, n).join('')}
        <span className="kd-poll__caret" />
      </span>
    </p>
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
    <section className="kd-wbox kd-wbox--poll" aria-labelledby="w-poll">
      <h2 id="w-poll" className="kd-panel-title">
        <span className="kd-poll__badge" aria-hidden="true">
          <span className="kd-poll__dot" /> POLL
        </span>
        पाठकों की राय
      </h2>
      <TypedQuestion text={w.pollQuestion || ''} />
      {!mine ? (
        <div className="kd-poll__opts">
          {options.map((o, k) => (
            <button key={o.k} type="button" className="kd-poll__opt" disabled={busy} onClick={() => vote(o.k)}>
              <span className="kd-poll__key" aria-hidden="true">
                {String.fromCharCode(65 + k)}
              </span>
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
