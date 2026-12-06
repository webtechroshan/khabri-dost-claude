import React, { useEffect, useRef, useState } from 'react';
import { addNote, clearEditMarker, subscribeEditMarker, subscribeNotes, writeEditMarker, type EditMarker, type EditorNote } from '../../services/newsService';
import { agendaDays, otherEditor } from '../../utils/workflow';
import type { NewsArticle } from '../../types/news';
import { fmtDate } from './context';

type Me = { uid: string; name: string };

/** Marks the story as open by me (refreshed every minute) and reports who else has it open first. */
export function useEditMarker(articleId: string | undefined, me: Me): EditMarker | null {
  const [marker, setMarker] = useState<EditMarker | null>(null);
  const last = useRef<EditMarker | null>(null);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!articleId) return;
    // Never take over a fresh marker from someone else; they keep it until they leave.
    const write = () => !otherEditor(last.current, me.uid) && writeEditMarker(articleId, me).catch(() => undefined);
    let first = true;
    const stop = subscribeEditMarker(articleId, (m) => {
      last.current = m;
      setMarker(m);
      if (first) (first = false), write();
    });
    const t = window.setInterval(() => (write(), tick((n) => n + 1)), 60_000);
    return () => {
      stop();
      window.clearInterval(t);
      if (last.current?.uid === me.uid) clearEditMarker(articleId).catch(() => undefined);
    };
  }, [articleId, me.uid, me.name]);
  return otherEditor(marker, me.uid) ? marker : null;
}

/**
 * Internal notes between editors and the writer. Never shown on the site.
 * Editors can send a story under review back to the writer with the note they type.
 */
export const NotesPanel: React.FC<{
  articleId: string;
  me: Me;
  notify: (m: string, tone?: 'ok' | 'error') => void;
  onSendBack?: () => Promise<boolean>;
}> = ({ articleId, me, notify, onSendBack }) => {
  const [notes, setNotes] = useState<EditorNote[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => subscribeNotes(articleId, setNotes, () => setNotes([])), [articleId]);

  const post = async (sendBack: boolean) => {
    if (!text.trim()) {
      notify(sendBack ? 'Write what the writer should change before sending it back.' : 'Write a note first.', 'error');
      return;
    }
    setBusy(true);
    try {
      if (sendBack && onSendBack && !(await onSendBack())) return;
      await addNote(articleId, text, me);
      setText('');
      if (sendBack) notify('Sent back to the writer with your note.');
    } catch {
      notify('Could not save the note. Check your connection.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="kd-panel kd-notes" aria-labelledby="ed-notes">
      <h2 id="ed-notes">Notes ({notes.length})</h2>
      <p className="kd-field__help">Only editors and the writer see these. Readers never do.</p>
      {notes.length > 0 && (
        <ol className="kd-notes__list">
          {notes.map((n) => (
            <li key={n.id} className={n.byUid === me.uid ? 'is-mine' : undefined}>
              <span className="kd-notes__by">
                {n.byName} · {fmtDate(new Date(n.at).toISOString())}
              </span>
              <span lang="hi">{n.text}</span>
            </li>
          ))}
        </ol>
      )}
      <label htmlFor="ed-note" className="sr-only">
        New note
      </label>
      <textarea id="ed-note" className="kd-input kd-input--hi" rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. हेडलाइन छोटी करें, स्रोत जोड़ें" />
      <div className="kd-notes__actions">
        <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={busy} onClick={() => post(false)}>
          Add note
        </button>
        {onSendBack && (
          <button type="button" className="kd-btn kd-btn--danger kd-btn--sm" disabled={busy} onClick={() => post(true)}>
            Send back to writer
          </button>
        )}
      </div>
    </section>
  );
};

/** Next 14 days of scheduled stories, one row per India day. */
export const ScheduleAgenda: React.FC<{ articles: NewsArticle[]; open: (id: string) => void }> = ({ articles, open }) => {
  const days = agendaDays(articles);
  const fmtDay = (d: string) => new Date(`${d}T12:00:00+05:30`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const time = (iso?: string) => new Date(iso || '').toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  return (
    <section className="kd-panel kd-agenda" aria-labelledby="agenda-h">
      <h2 id="agenda-h">Next 14 days (IST)</h2>
      <ol>
        {days.map((d, i) => (
          <li key={d.day} className={d.items.length ? undefined : 'is-empty'}>
            <span className="kd-agenda__day">{i === 0 ? 'Today' : fmtDay(d.day)}</span>
            {d.items.length ? (
              <ul>
                {d.items.map((a) => (
                  <li key={a.id}>
                    <button type="button" className="kd-link" onClick={() => open(a.id)}>
                      <strong>{time(a.scheduledFor)}</strong> {a.title}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="kd-agenda__none">—</span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
};
