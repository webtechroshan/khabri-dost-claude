import { describe, expect, it } from 'vitest';
import { copyMessage, shareMessage } from '../../src/utils/shareText';

describe('shareMessage', () => {
  it('adds up to 4 other stories and only https WhatsApp links', () => {
    const more = Array.from({ length: 6 }, (_, i) => ({ title: `T${i}`, url: `https://x.in/article/${i}` }));
    const m = shareMessage({ title: 'Main', url: 'https://x.in/article/0', site: 'Site', more, channel: 'https://whatsapp.com/channel/1', group: 'javascript:alert(1)' });
    expect(m).toContain('*Main*');
    expect(m).not.toContain('1. T0'); // the shared story itself is not repeated
    expect(m).toContain('4. T4');
    expect(m).not.toContain('T5');
    expect(m).toContain('WhatsApp चैनल से जुड़ें: https://whatsapp.com/channel/1');
    expect(m).not.toContain('javascript');
    expect(m.endsWith('— Site')).toBe(true);
  });
});

describe('copyMessage', () => {
  it('gives headline, description, link and at most 3 other stories, not the story text', () => {
    const more = Array.from({ length: 5 }, (_, i) => ({ title: `T${i}`, url: `https://x.in/article/${i}` }));
    const m = copyMessage({ title: 'Main', desc: 'Short description', url: 'https://x.in/article/0', site: 'Site', more });
    expect(m.split(String.fromCharCode(10)).slice(0, 5)).toEqual(['Main', '', 'Short description', '', 'पूरी ख़बर पढ़ें: https://x.in/article/0']);
    expect(m).not.toContain('1. T0');
    expect(m).toContain('3. T3');
    expect(m).not.toContain('T4');
    expect(m.endsWith('— Site')).toBe(true);
  });
});
