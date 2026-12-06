import type { ArticleSidebarWidgets } from '../types/news';
import { indiaToday } from '../components/ArchivePageView';

/** The 12 signs (fixed names); the predictions come only from the editor. */
export const RASHIS = [
  { id: 'mesh', name: 'मेष', symbol: '♈' },
  { id: 'vrishabh', name: 'वृषभ', symbol: '♉' },
  { id: 'mithun', name: 'मिथुन', symbol: '♊' },
  { id: 'kark', name: 'कर्क', symbol: '♋' },
  { id: 'singh', name: 'सिंह', symbol: '♌' },
  { id: 'kanya', name: 'कन्या', symbol: '♍' },
  { id: 'tula', name: 'तुला', symbol: '♎' },
  { id: 'vrishchik', name: 'वृश्चिक', symbol: '♏' },
  { id: 'dhanu', name: 'धनु', symbol: '♐' },
  { id: 'makar', name: 'मकर', symbol: '♑' },
  { id: 'kumbh', name: 'कुंभ', symbol: '♒' },
  { id: 'meen', name: 'मीन', symbol: '♓' },
];

export const POLL_KEYS = ['a', 'b', 'c', 'd'] as const;

/** Rates are shown only when entered for today or yesterday (India time). */
export const ratesAreFresh = (w: ArticleSidebarWidgets, today = indiaToday()) => {
  const d = (w.goldRateUpdateDate || '').slice(0, 10);
  if (!w.showGoldRate || !(w.goldRate24k! > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const age = (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${d}T00:00:00Z`)) / 86400_000;
  return age >= 0 && age <= 1;
};

/** Rashifal is shown only on the date the editor entered it for. */
export const rashifalIsToday = (w: ArticleSidebarWidgets, today = indiaToday()) =>
  w.showRashifal !== false && w.rashifalDate === today && (w.customRashifalList || []).some((r) => r.prediction?.trim());

export const pollIsReady = (w: ArticleSidebarWidgets) =>
  !!w.showOpinionPoll && !!w.pollId && !!w.pollQuestion?.trim() && pollOptions(w).length >= 2;

export const pollOptions = (w: ArticleSidebarWidgets) =>
  POLL_KEYS.map((k) => ({ k, label: (w[`pollOption${k.toUpperCase()}` as 'pollOptionA'] || '').trim() })).filter((o) => o.label);

