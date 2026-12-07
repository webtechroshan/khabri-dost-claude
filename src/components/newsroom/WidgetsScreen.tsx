import React, { useState } from 'react';
import { useNewsroom, PageHead, Field, Denied, useSettingsSave, ConflictNote, reloadable } from './context';
import type { ArticleSidebarWidgets, PortalSettings } from '../../types/news';
import { RASHIS } from '../../utils/widgets';
import { indiaToday } from '../ArchivePageView';

type Rashi = NonNullable<ArticleSidebarWidgets['customRashifalList']>[number];
const POLL_FIELDS = ['pollQuestion', 'pollOptionA', 'pollOptionB', 'pollOptionC', 'pollOptionD'] as const;

/**
 * Daily widgets: reader poll, gold/silver rates, Rashifal. Nothing is generated: each widget shows only
 * what is entered here, and hides itself when the data is missing or old.
 */
const WidgetsForm: React.FC<{ reload: () => void }> = ({ reload }) => {
  const { settings, me, notify } = useNewsroom();
  const [saved] = useState(() => settings.sidebarWidgets || ({} as ArticleSidebarWidgets));
  const [w, setW] = useState<ArticleSidebarWidgets>(() => JSON.parse(JSON.stringify(saved)));
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(w) !== JSON.stringify(saved);
  const { save: safeSave, conflict } = useSettingsSave(dirty, reload);
  if (!me.isAdmin) return <Denied what="changing the daily widgets" />;

  const set = (patch: Partial<ArticleSidebarWidgets>) => setW((x) => ({ ...x, ...patch }));
  const num = (v: string) => Math.max(0, Math.round(Number(v) || 0));
  const rashi = (id: string) => (w.customRashifalList || []).find((r) => r.id === id);
  const setRashi = (id: string, patch: Partial<Rashi>) => {
    const base = RASHIS.find((r) => r.id === id)!;
    const list = (w.customRashifalList || []).filter((r) => r.id !== id);
    const cur: Rashi = { id, sign: base.name, symbol: base.symbol, ruler: '', prediction: '', luckyNumber: 0, luckyColor: '', ...rashi(id), ...patch };
    set({ customRashifalList: [...list, cur] });
  };

  const save = async (force = false) => {
    const next = { ...w };
    // A changed question or options is a new poll: votes start again from zero.
    if (POLL_FIELDS.some((k) => (next[k] || '').trim() !== (saved[k] || '').trim()) || !next.pollId) next.pollId = `poll-${Date.now().toString(36)}`;
    if (next.showGoldRate && !(next.goldRate24k! > 0)) {
      notify('Enter at least the 24K gold rate, or turn the rates widget off.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (!(await safeSave({ sidebarWidgets: next } as Partial<PortalSettings>, force))) return;
      setW(next);
      notify('Widgets saved. The public site shows them within a minute.');
    } catch {
      notify('Could not save. Check your connection and role.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="kd-nr__page">
      <PageHead
        title="Daily widgets"
        sub="Poll, gold/silver rates and Rashifal appear in the sidebar only with data entered here. Old rates and Rashifal hide themselves."
        actions={
          <button type="button" className="kd-btn kd-btn--primary" onClick={() => save()} disabled={saving || !dirty}>
            {saving ? 'Saving…' : dirty ? 'Save' : 'Saved'}
          </button>
        }
      />
      {conflict && <ConflictNote keys={conflict} onReload={reload} onOverwrite={() => save(true)} />}

      <section className="kd-panel kd-form kd-form--2" aria-labelledby="wg-poll">
        <h2 id="wg-poll" className="kd-span">
          Reader poll
        </h2>
        <label className="kd-check kd-span">
          <input type="checkbox" checked={!!w.showOpinionPoll} onChange={(e) => set({ showOpinionPoll: e.target.checked })} />
          <span>Show the poll (labelled “reader opinion, not a survey”; one vote per browser)</span>
        </label>
        <Field label="Question" id="wg-q" span help="Changing the question or options starts a new poll with zero votes.">
          <input id="wg-q" className="kd-input kd-input--hi" value={w.pollQuestion || ''} onChange={(e) => set({ pollQuestion: e.target.value })} maxLength={160} />
        </Field>
        {(['A', 'B', 'C', 'D'] as const).map((k) => (
          <Field key={k} label={`Option ${k}${k > 'B' ? ' (optional)' : ''}`} id={`wg-o${k}`}>
            <input id={`wg-o${k}`} className="kd-input kd-input--hi" value={w[`pollOption${k}`] || ''} onChange={(e) => set({ [`pollOption${k}`]: e.target.value })} maxLength={60} />
          </Field>
        ))}
      </section>

      <section className="kd-panel kd-form kd-form--2" aria-labelledby="wg-rates">
        <h2 id="wg-rates" className="kd-span">
          Gold and silver rates
        </h2>
        <label className="kd-check kd-span">
          <input type="checkbox" checked={!!w.showGoldRate} onChange={(e) => set({ showGoldRate: e.target.checked })} />
          <span>Show the rates (hidden automatically when the date is older than yesterday)</span>
        </label>
        <Field label="Gold 24K, ₹ per 10 g" id="wg-24">
          <input id="wg-24" className="kd-input" inputMode="numeric" value={w.goldRate24k || ''} onChange={(e) => set({ goldRate24k: num(e.target.value) })} />
        </Field>
        <Field label="Gold 22K, ₹ per 10 g" id="wg-22">
          <input id="wg-22" className="kd-input" inputMode="numeric" value={w.goldRate22k || ''} onChange={(e) => set({ goldRate22k: num(e.target.value) })} />
        </Field>
        <Field label="Gold 18K, ₹ per 10 g" id="wg-18">
          <input id="wg-18" className="kd-input" inputMode="numeric" value={w.goldRate18k || ''} onChange={(e) => set({ goldRate18k: num(e.target.value) })} />
        </Field>
        <Field label="Silver, ₹ per kg" id="wg-ag">
          <input id="wg-ag" className="kd-input" inputMode="numeric" value={w.silverRate1kg || ''} onChange={(e) => set({ silverRate1kg: num(e.target.value) })} />
        </Field>
        <Field label="City" id="wg-city">
          <input id="wg-city" className="kd-input kd-input--hi" value={w.goldRateCity || ''} onChange={(e) => set({ goldRateCity: e.target.value })} placeholder="दिल्ली" />
        </Field>
        <Field label="Source" id="wg-src" help="Shown to readers, e.g. the bullion association you took the rates from.">
          <input id="wg-src" className="kd-input kd-input--hi" value={w.goldRateSource || ''} onChange={(e) => set({ goldRateSource: e.target.value })} />
        </Field>
        <Field label="Rates date" id="wg-date">
          <input id="wg-date" className="kd-input" type="date" value={(w.goldRateUpdateDate || '').slice(0, 10)} onChange={(e) => set({ goldRateUpdateDate: e.target.value })} />
        </Field>
      </section>

      <section className="kd-panel kd-form kd-form--2" aria-labelledby="wg-rashi">
        <h2 id="wg-rashi" className="kd-span">
          Rashifal
        </h2>
        <label className="kd-check kd-span">
          <input type="checkbox" checked={w.showRashifal !== false} onChange={(e) => set({ showRashifal: e.target.checked })} />
          <span>Show the Rashifal (labelled “for entertainment”; shown only on the date below)</span>
        </label>
        <Field label="Rashifal for date" id="wg-rdate">
          <input id="wg-rdate" className="kd-input" type="date" value={/^\d{4}-/.test(w.rashifalDate || '') ? w.rashifalDate : ''} onChange={(e) => set({ rashifalDate: e.target.value })} />
        </Field>
        <div className="kd-field">
          <span className="kd-field__label">&nbsp;</span>
          <button type="button" className="kd-btn kd-btn--secondary" onClick={() => set({ rashifalDate: indiaToday() })}>
            Set to today
          </button>
        </div>
        {RASHIS.map((r) => (
          <Field key={r.id} label={`${r.symbol} ${r.name}`} id={`wg-r-${r.id}`} span>
            <textarea id={`wg-r-${r.id}`} className="kd-textarea kd-textarea--hi" rows={2} maxLength={400} value={rashi(r.id)?.prediction || ''} onChange={(e) => setRashi(r.id, { prediction: e.target.value })} />
          </Field>
        ))}
      </section>
    </div>
  );
};

export const WidgetsScreen = reloadable(WidgetsForm);
