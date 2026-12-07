import { describe, expect, it } from 'vitest';
import { shareMessage } from '../../src/utils/shareText';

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
