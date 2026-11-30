import { describe, expect, it } from 'vitest';
import { liveBlogJsonLd, renderHead, headFor } from '../../server/seo';
import { toLiveBlog } from '../../server/content';

const doc = {
  name: 'projects/p/databases/d/documents/live_blogs/lb1',
  fields: {
    title: { stringValue: 'चुनाव नतीजे </script> लाइव' },
    summary: { stringValue: 'मतगणना के अपडेट' },
    isLive: { booleanValue: true },
    startedAt: { stringValue: '2026-12-01T03:00:00Z' },
    lastUpdatedAt: { stringValue: '2026-12-01T05:00:00Z' },
    updates: {
      arrayValue: {
        values: [
          { mapValue: { fields: { id: { stringValue: 'u1' }, title: { stringValue: 'पहला अपडेट' }, content: { stringValue: 'मतगणना शुरू' }, createdAt: { stringValue: '2026-12-01T03:05:00Z' } } } },
          { mapValue: { fields: { id: { stringValue: 'u2' }, title: { stringValue: 'दूसरा अपडेट' }, content: { stringValue: 'रुझान आए' }, createdAt: { stringValue: '2026-12-01T04:00:00Z' } } } },
        ],
      },
    },
  },
};

describe('live blog JSON-LD', () => {
  it('maps Firestore REST fields and lists the newest update first', () => {
    const blog = toLiveBlog(doc)!;
    const ld = liveBlogJsonLd(blog, 'https://site.example');
    expect(ld['@type']).toBe('LiveBlogPosting');
    expect(ld.url).toBe('https://site.example/live');
    expect(ld.coverageStartTime).toBe('2026-12-01T03:00:00Z');
    expect('coverageEndTime' in ld).toBe(false);
    expect(ld.liveBlogUpdate.map((u) => u.headline)).toEqual(['दूसरा अपडेट', 'पहला अपडेट']);
  });
  it('is escaped inside the page head', () => {
    const blog = toLiveBlog(doc)!;
    const html = renderHead({ ...headFor({ page: 'live' }), structured: [liveBlogJsonLd(blog)] });
    expect(html).not.toContain('</script> लाइव');
  });
});
