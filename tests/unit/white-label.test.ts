import { describe, it, expect, afterEach } from 'vitest';
import fs from 'fs';
import { brandFrom, setBrand, headFor, withSiteName, FALLBACK_BRAND, defaultDescription } from '../../src/utils/head';
import { parseOwnerEmails, ownerEmails, isOwnerEmail } from '../../src/utils/roles';
import { isUneditedDraft, ownerPolicyText } from '../../src/utils/policies';
import { DEFAULT_HEADER_FOOTER_SETTINGS } from '../../src/data/portalDefaults';
import { productionConfigProblems, siteUrl } from '../../server/config';
import { renderHead } from '../../server/seo';
import { parseOwnerEmails as parseForRules, rulesWithOwners } from '../../scripts/firestore-owners.mjs';

afterEach(() => {
  setBrand(FALLBACK_BRAND);
  delete process.env.OWNER_EMAILS;
});

describe('site name (brand) from settings', () => {
  it('uses the Hindi name, then the old siteTitle, then the English name, then a plain fallback', () => {
    expect(brandFrom({ siteTitleHindi: ' नया समाचार ', siteTitleEnglish: 'Naya News' })).toEqual({ name: 'नया समाचार', nameEn: 'Naya News' });
    expect(brandFrom({ siteTitle: 'पुराना नाम' }).name).toBe('पुराना नाम');
    expect(brandFrom({ siteTitleEnglish: 'Only English' }).name).toBe('Only English');
    expect(brandFrom(null)).toEqual(FALLBACK_BRAND);
    expect(brandFrom({ siteTitleHindi: 42 as unknown as string })).toEqual(FALLBACK_BRAND);
  });

  it('head tags, schema.org and the default description carry the configured name', () => {
    setBrand({ name: 'नया समाचार', nameEn: 'Naya News' });
    const h = headFor({ page: 'home' }, null, 'https://naya.example');
    expect(h.title).toBe('नया समाचार — ताज़ा हिंदी ख़बरें');
    expect(h.description).toBe(defaultDescription());
    expect(h.structured[0]).toMatchObject({ name: 'नया समाचार', alternateName: 'Naya News', url: 'https://naya.example/' });
    const html = renderHead(h);
    expect(html).toContain('<meta property="og:site_name" content="नया समाचार" />');
    expect(html).toContain('<meta name="apple-mobile-web-app-title" content="नया समाचार" />');
    expect(html).toContain('<link rel="alternate" type="application/rss+xml" title="नया समाचार" href="/rss.xml" />');
  });

  it('no alternateName when there is no separate English name', () => {
    setBrand(brandFrom({ siteTitleHindi: 'नया समाचार' }));
    expect(headFor({ page: 'home' }, null, 'https://x.example').structured[0]).not.toHaveProperty('alternateName');
  });

  it('fills {site} in default texts', () => {
    expect(withSiteName('{site} आपका पोर्टल। {site}', 'नया')).toBe('नया आपका पोर्टल। नया');
  });

  it('no brand, domain or address of any one site is left in the shipped defaults', () => {
    const text = JSON.stringify(DEFAULT_HEADER_FOOTER_SETTINGS) + fs.readFileSync('src/data/portalDefaults.ts', 'utf8') + fs.readFileSync('index.html', 'utf8');
    expect(text).not.toMatch(/khabri|खबरी|@gmail\.com/i);
  });
});

describe('policy drafts', () => {
  const draft = 'नियम: {site} की सामग्री। ईमेल: {email}';
  it('a draft with only its blanks filled (older installs) still counts as a draft', () => {
    expect(isUneditedDraft(draft, draft)).toBe(true);
    expect(isUneditedDraft('नियम: पुराना नाम (Old Name) की सामग्री। ईमेल: old@example.com', draft)).toBe(true);
    expect(isUneditedDraft('नियम: पुराना नाम की सामग्री बदली। ईमेल: old@example.com', draft)).toBe(false);
    expect(isUneditedDraft('', draft)).toBe(false);
  });
  it('regex characters in the draft are literal', () => {
    expect(isUneditedDraft('a.b (c) [d] {site}x', 'a.b (c) [d] {site}x')).toBe(true);
    expect(isUneditedDraft('aXb (c) [d] Nx', 'a.b (c) [d] {site}x')).toBe(false);
  });
  it('owner text is shown with {site} filled in; an untouched draft is not shown', () => {
    setBrand({ name: 'नया समाचार', nameEn: '' });
    const real = DEFAULT_HEADER_FOOTER_SETTINGS.legalPolicies!.privacyPolicy!;
    expect(ownerPolicyText({ headerFooter: { legalPolicies: { privacyPolicy: real } } } as any, 'privacyPolicy')).toBe('');
    expect(ownerPolicyText({ headerFooter: { legalPolicies: { privacyPolicy: 'हमारी नीति: {site}' } } } as any, 'privacyPolicy')).toBe('हमारी नीति: नया समाचार');
  });
});

describe('owner accounts (OWNER_EMAILS)', () => {
  it('parses comma, space or semicolon lists and drops anything that is not an address', () => {
    expect(parseOwnerEmails(' A@Example.com, b@example.org;c@x.in  bad, "q@x.com", d\\@x.com ')).toEqual(['a@example.com', 'b@example.org', 'c@x.in']);
    expect(parseOwnerEmails(undefined)).toEqual([]);
  });
  it('the deploy script parses exactly like the app', () => {
    for (const raw of ['a@b.co, C@D.com', "x'@y.com z@y.com", '', ' ;; e@f.gh ']) expect(parseForRules(raw)).toEqual(parseOwnerEmails(raw));
  });
  it('the server reads the list when it runs; nobody is an owner without it', () => {
    expect(ownerEmails()).toEqual([]);
    expect(isOwnerEmail('owner@example.com')).toBe(false);
    process.env.OWNER_EMAILS = 'owner@example.com';
    expect(isOwnerEmail(' Owner@Example.com ')).toBe(true);
  });
  it('writes the owners into the rules, and the committed rules have none', () => {
    const rules = fs.readFileSync('firestore.rules', 'utf8');
    expect(rules).toContain('function ownerEmails() { return []; }');
    expect(rules).not.toMatch(/@gmail\.com|khabri/i);
    const out = rulesWithOwners(rules, ['a@example.com', 'b@example.com']);
    expect(out).toContain("function ownerEmails() { return ['a@example.com', 'b@example.com']; }");
    expect(rulesWithOwners(out, ['c@example.com'])).toContain("function ownerEmails() { return ['c@example.com']; }");
    expect(() => rulesWithOwners('rules_version = "2";', ['a@example.com'])).toThrow();
  });
});

describe('site address (SITE_URL)', () => {
  it('production needs a plain https address', () => {
    expect(productionConfigProblems({})).toHaveLength(1);
    expect(productionConfigProblems({ SITE_URL: 'https://news.example.com' })).toEqual([]);
    expect(productionConfigProblems({ SITE_URL: 'https://news.example.com/' })).toEqual([]);
    expect(productionConfigProblems({ SITE_URL: 'news.example.com' })).toHaveLength(1);
    expect(productionConfigProblems({ SITE_URL: 'https://news.example.com/path' })).toHaveLength(1);
  });
  it('falls back to localhost on a developer machine and drops a trailing slash', () => {
    const saved = { url: process.env.SITE_URL, port: process.env.PORT };
    try {
      delete process.env.SITE_URL;
      process.env.PORT = '3420';
      expect(siteUrl()).toBe('http://localhost:3420');
      process.env.SITE_URL = 'https://news.example.com/';
      expect(siteUrl()).toBe('https://news.example.com');
    } finally {
      if (saved.url === undefined) delete process.env.SITE_URL;
      else process.env.SITE_URL = saved.url;
      if (saved.port === undefined) delete process.env.PORT;
      else process.env.PORT = saved.port;
    }
  });
});
