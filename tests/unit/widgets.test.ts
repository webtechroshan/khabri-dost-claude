import { describe, expect, it } from 'vitest';
import { pollIsReady, ratesAreFresh, rashifalIsToday } from '../../src/utils/widgets';

const today = '2026-12-03';

describe('sidebar widgets show only real, current data', () => {
  it('rates: on, a 24K rate, dated today or yesterday', () => {
    const w = { showGoldRate: true, goldRate24k: 76000, goldRateUpdateDate: today } as any;
    expect(ratesAreFresh(w, today)).toBe(true);
    expect(ratesAreFresh({ ...w, goldRateUpdateDate: '2026-12-02' }, today)).toBe(true);
    expect(ratesAreFresh({ ...w, goldRateUpdateDate: '2026-12-01' }, today)).toBe(false);
    expect(ratesAreFresh({ ...w, goldRateUpdateDate: '' }, today)).toBe(false);
    expect(ratesAreFresh({ ...w, goldRate24k: 0 }, today)).toBe(false);
    expect(ratesAreFresh({ ...w, showGoldRate: false }, today)).toBe(false);
  });
  it('rashifal: only for the date entered, with at least one prediction', () => {
    const w = { rashifalDate: today, customRashifalList: [{ id: 'mesh', prediction: 'पाठ' }] } as any;
    expect(rashifalIsToday(w, today)).toBe(true);
    expect(rashifalIsToday({ ...w, rashifalDate: 'आज का राशिफल' }, today)).toBe(false);
    expect(rashifalIsToday({ ...w, customRashifalList: [{ id: 'mesh', prediction: ' ' }] }, today)).toBe(false);
    expect(rashifalIsToday({ ...w, showRashifal: false }, today)).toBe(false);
  });
  it('poll: on, with an id, a question and two options', () => {
    const w = { showOpinionPoll: true, pollId: 'p1', pollQuestion: 'प्रश्न?', pollOptionA: 'हाँ', pollOptionB: 'नहीं' } as any;
    expect(pollIsReady(w)).toBe(true);
    expect(pollIsReady({ ...w, pollOptionB: '' })).toBe(false);
    expect(pollIsReady({ ...w, pollId: '' })).toBe(false);
  });
});
