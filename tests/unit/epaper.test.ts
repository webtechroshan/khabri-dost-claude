import { describe, expect, it } from 'vitest';
import { publicEditions } from '../../src/components/EPaperPageView';

const ed = (over: Record<string, unknown>) => ({ id: 'x', date: '2026-12-01', editionName: 'राष्ट्रीय', editionCode: 'national', pdfUrl: '/uploads/epaper/a.pdf', pageCount: 12, status: 'published', ...over });

describe('publicEditions', () => {
  it('lists published editions with an openable PDF, newest first', () => {
    const out = publicEditions({
      editionsList: [
        ed({ id: 'old', date: '2026-11-30' }),
        ed({ id: 'new', date: '2026-12-01' }),
        ed({ id: 'draft', status: 'draft' }),
        ed({ id: 'blob', pdfUrl: 'blob:http://x/123' }),
        ed({ id: 'proto', pdfUrl: '//evil.example/a.pdf' }),
      ],
    } as any);
    expect(out.map((e) => e.id)).toEqual(['new', 'old']);
  });
  it('falls back to the single current PDF and hides an unknown page count', () => {
    const out = publicEditions({ customPdfUrl: '/uploads/epaper/c.pdf', customPdfPageCount: 0 } as any);
    expect(out).toHaveLength(1);
    expect(out[0].pageCount).toBe(0);
    expect(publicEditions({ customPdfUrl: 'blob:x' } as any)).toEqual([]);
  });
});
