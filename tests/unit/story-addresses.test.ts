import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { resolvePage } from '../../server/seo';
import { clearContentCache, clearContentCacheForTests } from '../../server/content';

// A fake Firestore holding one published story (wp-2341) with readable words.
const doc = {
  name: 'projects/p/databases/(default)/documents/articles/wp-2341',
  fields: {
    title: { stringValue: 'मेटा सेफ हार्बर' },
    status: { stringValue: 'published' },
    category: { stringValue: 'politics' },
    urlSlug: { stringValue: 'meta-safe-harbour' },
    createdAt: { stringValue: '2026-12-01T00:00:00.000Z' },
  },
};

function fakeFirestore(url: string, init?: RequestInit): Response {
  if (url.endsWith('/settings/portal_config')) return new Response('{}', { status: 404 });
  if (url.endsWith('/articles/wp-2341')) return Response.json(doc);
  if (url.includes('/articles/')) return new Response('{}', { status: 404 });
  if (url.endsWith(':runQuery')) {
    const asked = JSON.stringify(JSON.parse(String(init?.body)));
    return Response.json(asked.includes('"meta-safe-harbour"') ? [{ document: doc }] : [{ readTime: 'x' }]);
  }
  return new Response('{}', { status: 500 });
}

describe('story addresses', () => {
  beforeEach(() => {
    process.env.FIREBASE_PROJECT_ID = 'p';
    clearContentCacheForTests();
    clearContentCache();
    vi.stubGlobal('fetch', vi.fn(async (u: string, i?: RequestInit) => fakeFirestore(String(u), i)));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.FIREBASE_PROJECT_ID;
  });

  it('serves a story at /<category>/<words>', async () => {
    expect((await resolvePage('/politics/meta-safe-harbour', '')).status).toBe(200);
  });
  it('sends old /article links and wrong categories to the story address', async () => {
    for (const old of ['/article/wp-2341', '/article/wp-2341/meta-safe-harbour', '/national/meta-safe-harbour', '/politics/wp-2341']) {
      expect(await resolvePage(old, '')).toMatchObject({ status: 301, redirect: '/politics/meta-safe-harbour' });
    }
  });
  it('sends old WordPress links to the story address', async () => {
    expect(await resolvePage('/narendra-modi/meta-safe-harbour/', '')).toMatchObject({ status: 301, redirect: '/politics/meta-safe-harbour' });
  });
  it('answers 404 for words no story has', async () => {
    expect((await resolvePage('/politics/no-such-story', '')).status).toBe(404);
    expect((await resolvePage('/narendra-modi/no-such-story/', '')).status).toBe(404);
  });
});
