import { describe, expect, it } from 'vitest';
import { hindiVoice, popupToShow, speechChunks } from '../../src/utils/readerTools';

describe('speechChunks', () => {
  it('groups sentences and never exceeds the limit', () => {
    const text = 'पहला वाक्य है। दूसरा वाक्य है। ' + 'शब्द '.repeat(120);
    const parts = speechChunks(text, 100);
    expect(parts.length).toBeGreaterThan(2);
    expect(parts.every((p) => p.length <= 100 && p.length > 0)).toBe(true);
    expect(parts[0]).toBe('पहला वाक्य है। दूसरा वाक्य है।');
  });
});

describe('hindiVoice', () => {
  it('finds hi-IN and ignores others', () => {
    expect(hindiVoice([{ lang: 'en-US' }, { lang: 'hi-IN' }])?.lang).toBe('hi-IN');
    expect(hindiVoice([{ lang: 'en-IN' }])).toBeUndefined();
  });
});

describe('popupToShow', () => {
  it('stays off without enabled + title', () => {
    expect(popupToShow(undefined)).toBeNull();
    expect(popupToShow({ enabled: true, title: ' ' })).toBeNull();
    expect(popupToShow({ enabled: false, title: 'x' })).toBeNull();
  });
  it('rejects unsafe links', () => {
    expect(popupToShow({ enabled: true, title: 'x', ctaLink: 'javascript:alert(1)' })).toBeNull();
    expect(popupToShow({ enabled: true, title: 'x', ctaLink: '//evil.example' })).toBeNull();
    expect(popupToShow({ enabled: true, title: 'x', imageUrl: 'http://a.b/c.jpg' })).toBeNull();
  });
  it('clamps the delay and keeps safe links', () => {
    const p = popupToShow({ enabled: true, title: 'x', ctaLink: '/article/1', delaySeconds: 99 });
    expect(p?.delaySeconds).toBe(30);
    expect(p?.ctaLink).toBe('/article/1');
    expect(p?.showFrequency).toBe('once_session');
  });
});
