import { describe, expect, it } from 'vitest';
import { summarizePsi, psiUrl } from '../../src/utils/pagespeed';
import { verifyToken, videoFor, headFor } from '../../src/utils/head';
import { buildAdsTxt, renderHead } from '../../server/seo';
import { newsroomMenus } from '../../src/components/newsroom/menu';

describe('verification codes', () => {
  it('accepts the code or the pasted meta tag, rejects junk', () => {
    expect(verifyToken('abcDEF123_-x=')).toBe('abcDEF123_-x=');
    expect(verifyToken('<meta name="google-site-verification" content="Tok3n_value-123" />')).toBe('Tok3n_value-123');
    expect(verifyToken('"><script>')).toBe('');
    expect(verifyToken('short')).toBe('');
  });
  it('the server renders them in the head', () => {
    const h = { ...headFor({ page: 'home' } as any, null, 'https://example.test'), googleVerify: 'Tok3n_value-123', bingVerify: 'ABCDEF123456' };
    const html = renderHead(h);
    expect(html).toContain('<meta name="google-site-verification" content="Tok3n_value-123" />');
    expect(html).toContain('<meta name="msvalidate.01" content="ABCDEF123456" />');
  });
});

describe('ads.txt', () => {
  it('writes the Google line from the publisher ID and keeps clean extra lines', () => {
    expect(buildAdsTxt('ca-pub-1234567890123456', 'example.com, 99, RESELLER\n\n<bad>é\nexample.com, 99, RESELLER')).toBe(
      'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\nexample.com, 99, RESELLER\n<bad>\n'.replace('<bad>\n', '')
    );
    expect(buildAdsTxt('', '')).toBe('');
    expect(buildAdsTxt('pub-123', '')).toBe('');
  });
});

describe('video schema', () => {
  const a = { id: 'x', title: 'शीर्षक', summary: 'सार', category: 'national', imageUrl: '', imageAltText: '', authorName: '', tags: [], seoTitle: '', seoDescription: '', createdAt: '2026-12-01T00:00:00Z', updatedAt: '' };
  const abs = (p: string) => `https://example.test${p}`;
  it('YouTube stories get an embed URL and the YouTube thumbnail', () => {
    expect(videoFor({ ...a, videoUrl: 'https://youtu.be/dQw4w9WgXcQ' }, '', abs).video).toMatchObject({ '@type': 'VideoObject', embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', thumbnailUrl: ['https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg'] });
  });
  it('files need a photo for the thumbnail; other links get nothing', () => {
    expect(videoFor({ ...a, videoUrl: '/uploads/v.mp4' }, 'https://example.test/i.jpg', abs).video).toMatchObject({ contentUrl: 'https://example.test/uploads/v.mp4' });
    expect(videoFor({ ...a, videoUrl: '/uploads/v.mp4' }, '', abs)).toEqual({});
    expect(videoFor({ ...a, videoUrl: 'https://vimeo.com/1' }, 'https://example.test/i.jpg', abs)).toEqual({});
  });
});

describe('PageSpeed summary', () => {
  it('reads scores, field data and the biggest savings', () => {
    const r = summarizePsi({
      loadingExperience: { metrics: { LARGEST_CONTENTFUL_PAINT_MS: { percentile: 3100 }, CUMULATIVE_LAYOUT_SHIFT_SCORE: { percentile: 5 }, INTERACTION_TO_NEXT_PAINT: { percentile: 600 } } },
      lighthouseResult: {
        categories: { performance: { score: 0.61 }, seo: { score: 1 } },
        audits: {
          'largest-contentful-paint': { displayValue: '3.4 s' },
          'unused-javascript': { title: 'Reduce unused JavaScript', score: 0.2, details: { type: 'opportunity', overallSavingsMs: 1200 } },
          'offscreen-images': { title: 'Defer offscreen images', score: 0.5, details: { type: 'opportunity', overallSavingsMs: 300 } },
          'uses-text-compression': { title: 'Text compression', score: 1, details: { type: 'opportunity', overallSavingsMs: 0 } },
        },
      },
    });
    expect(r.scores).toEqual([{ id: 'performance', label: 'Performance', score: 61 }, { id: 'seo', label: 'SEO', score: 100 }]);
    expect(r.field.map((f) => [f.value, f.rating])).toEqual([['3.1 s', 'ni'], ['600 ms', 'poor'], ['0.05', 'good']]);
    expect(r.fixes.map((f) => f.title)).toEqual(['Reduce unused JavaScript', 'Defer offscreen images']);
    expect(psiUrl('https://example.test/', 'mobile')).toContain('url=https%3A%2F%2Fexample.test%2F&strategy=mobile');
  });
});

describe('Google menu', () => {
  it('is admin-only with Services and Speed check', () => {
    const g = newsroomMenus().find((m) => m.key === 'google')!;
    expect([g.need, g.items.map((i) => i.label)]).toEqual(['admin', ['Services', 'Speed check']]);
  });
});
