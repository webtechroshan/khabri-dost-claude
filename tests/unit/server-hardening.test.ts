import { describe, expect, it } from 'vitest';
import { addNonce, buildCsp, rateLimiter } from '../../server/security';
import { epaperFileName, isPdf } from '../../server/epaper';

const fakeRes = () => {
  const r: any = { statusCode: 200, headers: {} as Record<string, string> };
  r.setHeader = (k: string, v: string) => (r.headers[k] = v);
  r.status = (c: number) => ((r.statusCode = c), r);
  r.json = (b: unknown) => ((r.body = b), r);
  return r;
};

describe('CSP', () => {
  it('requires the page nonce and forbids framing, plugins and base changes', () => {
    const csp = buildCsp('abc123');
    expect(csp).toContain("script-src 'nonce-abc123' 'strict-dynamic'");
    expect(csp).toContain("frame-ancestors 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
  });
  it('adds the nonce to scripts and module preloads only', () => {
    const html = '<script type="module" src="/a.js"></script><link rel="modulepreload" href="/b.js"><link rel="stylesheet" href="/c.css">';
    const out = addNonce(html, 'n1');
    expect(out).toContain('<script nonce="n1" type="module"');
    expect(out).toContain('<link rel="modulepreload" nonce="n1"');
    expect(out).toContain('<link rel="stylesheet" href="/c.css">');
  });
});

describe('rate limiter', () => {
  it('answers 429 after the limit, per client IP', () => {
    const limit = rateLimiter(2, 60_000);
    let passed = 0;
    const run = (ip: string) => {
      const res = fakeRes();
      limit({ ip } as any, res, () => passed++);
      return res.statusCode;
    };
    expect([run('1.1.1.1'), run('1.1.1.1'), run('1.1.1.1')]).toEqual([200, 200, 429]);
    expect(run('2.2.2.2')).toBe(200);
    expect(passed).toBe(3);
  });
  it('keeps at most maxClients entries', () => {
    const limit = rateLimiter(1, 60_000, 2);
    const hit = (ip: string) => {
      const res = fakeRes();
      limit({ ip } as any, res, () => {});
      return res.statusCode;
    };
    hit('a');
    hit('b');
    hit('c'); // evicts 'a'
    expect(hit('a')).toBe(200);
    expect(hit('c')).toBe(429);
  });
});

describe('e-paper upload', () => {
  it('accepts only PDF content', () => {
    expect(isPdf(Buffer.from('%PDF-1.7 ...'))).toBe(true);
    expect(isPdf(Buffer.from('<html>'))).toBe(false);
    expect(isPdf(Buffer.alloc(0))).toBe(false);
  });
  it('builds a safe file name from untrusted input', () => {
    const name = epaperFileName('../../etc/passwd', '2026-11-30', 0);
    expect(name).toBe('khabri-dost_etcpasswd_2026-11-30_0.pdf');
    expect(epaperFileName(undefined, 'not-a-date', 0)).toBe('khabri-dost_national_1970-01-01_0.pdf');
  });
});

describe('CSP for local emulator runs', () => {
  it('allows only the given emulator hosts and drops the https upgrade', () => {
    const csp = buildCsp('n', ['127.0.0.1:8085']);
    expect(csp).toContain('http://127.0.0.1:8085');
    expect(csp).not.toContain('upgrade-insecure-requests');
    expect(buildCsp('n')).toContain('upgrade-insecure-requests');
  });
});

import { clientErrorRecord, safePath } from '../../server/monitoring';

describe('client error log', () => {
  it('keeps only the path, clips long fields and drops unknown fields', () => {
    expect(safePath('https://site.example/search?q=secret#x')).toBe('/search');
    const rec = clientErrorRecord({ message: 'x'.repeat(900), url: '/article/a?token=1', email: 'a@b.co' }, 'UA');
    expect(rec.message.length).toBe(500);
    expect(rec.path).toBe('/article/a');
    expect(JSON.stringify(rec)).not.toContain('a@b.co');
  });
});

import { imageKind, groupId } from '../../server/media';
import { widthsFor } from '../../src/utils/imageUpload';

describe('image uploads', () => {
  it('detects the type from the bytes, not the name', () => {
    expect(imageKind(Buffer.from('RIFF0000WEBPVP8 '))).toBe('webp');
    expect(imageKind(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpg');
    expect(imageKind(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe('png');
    expect(imageKind(Buffer.from('<svg onload=alert(1)>'))).toBeNull();
  });
  it('accepts only a safe group id', () => {
    expect(groupId('abcd1234ef')).toBe('abcd1234ef');
    expect(groupId('../../etc')).toMatch(/^[0-9a-f]{16}$/);
  });
  it('never upscales and keeps small images at their own width', () => {
    expect(widthsFor(4000)).toEqual([480, 960, 1600]);
    expect(widthsFor(1000)).toEqual([480, 960]);
    expect(widthsFor(300)).toEqual([300]);
  });
});
