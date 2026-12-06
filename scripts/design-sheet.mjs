/**
 * Builds docs/design-sheet/ (index.html + img/) from the running local preview: every component is a real
 * Playwright screenshot at 390 px and 1366 px, nothing is redrawn. Emulator preview only.
 *
 *   npm run preview:local            (in one terminal; note the port)
 *   BASE_URL=http://localhost:<port> node scripts/design-sheet.mjs
 */
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:3455';
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASE)) throw new Error('design sheet is built from the local preview only');
const OUT = 'docs/design-sheet';
fs.rmSync(`${OUT}/img`, { recursive: true, force: true });
fs.mkdirSync(`${OUT}/img`, { recursive: true });

const VP = { m: { width: 390, height: 844 }, d: { width: 1366, height: 900 } };
const S = 'src/components/site/';
const N = 'src/components/newsroom/';
// id, group, title, file that renders it, url, selector ('' = visible screen), viewports, options
const PUBLIC = [
  ['header', 'Site chrome', 'Header: utility bar, masthead, category nav', S + 'SiteHeader.tsx', '/', '.kd-util, .kd-mast, .kd-nav', 'md'],
  ['ticker', 'Site chrome', 'Breaking ticker (scrolls; pauses on hover; still with reduced motion)', S + 'SiteHeader.tsx', '/', '.kd-ticker', 'md'],
  ['bnav', 'Site chrome', 'Phone bottom bar: होम, ताज़ा, शॉर्ट्स, ट्रेंडिंग, प्रोफ़ाइल', S + 'PhoneNav.tsx', '/', '.kd-bnav', 'm'],
  ['profile', 'Site chrome', 'Phone "प्रोफ़ाइल" sheet: quick links, channels, newsletter', S + 'PhoneNav.tsx', '/', '', 'm', { click: '.kd-bnav button' }],
  ['drawer', 'Site chrome', 'Phone menu drawer: quick actions, channel cards, categories (states as chips)', S + 'SiteHeader.tsx', '/', '', 'm', { click: '.kd-mast .kd-iconbtn' }],
  ['footer', 'Site chrome', 'Footer with newsletter', S + 'SiteFooter.tsx', '/', '.kd-foot', 'md'],
  ['hero', 'Home & listings', 'Home spotlight: slider, story stack, brief ticker', S + 'Spotlight.tsx, ' + S + 'StoryCard.tsx', '/', '.kd-spot', 'md'],
  ['trending', 'Home & listings', 'Trending section (4 styles, set in Settings → Homepage)', S + 'HomeSections.tsx', '/', '.kd-trend', 'md'],
  ['states', 'Home & listings', 'States bar', S + 'HomeSections.tsx', '/', 'main .kd-states', 'md'],
  ['feedtabs', 'Home & listings', 'Feed tabs + "और ख़बरें"', S + 'HomeSections.tsx', '/', '.kd-feedtabs', 'md', { maxH: 900 }],
  ['topcats', 'Home & listings', 'Top categories grid (up to 9)', S + 'HomeSections.tsx', '/', '.kd-topcats', 'md', { maxH: 1100 }],
  ['vstudio', 'Media', 'Video studio: player + playlist (YouTube loads on click)', S + 'Media.tsx', '/', '.kd-vstudio', 'md'],
  ['shortsrow', 'Media', 'Shorts row', S + 'Media.tsx', '/', '.kd-shortsrow', 'md'],
  ['photos', 'Media', 'Photo gallery', S + 'Media.tsx', '/', '.kd-photos', 'md'],
  ['lightbox', 'Media', 'Photo lightbox (←/→, Esc)', S + 'Media.tsx', '/', '', 'md', { click: '.kd-photos li > button' }],
  ['shorts-page', 'Media', '/shorts page (one story per screen)', S + 'Media.tsx', '/shorts', '', 'md'],
  ['w-rates', 'Widgets', 'Gold / silver rates', S + 'Widgets.tsx', '/', '.kd-wbox:has(.kd-rates)', 'md'],
  ['w-rashi', 'Widgets', 'Rashifal', S + 'Widgets.tsx', '/', '.kd-wbox:has(.kd-rashi__pills)', 'md'],
  ['w-poll', 'Widgets', 'Reader poll', S + 'Widgets.tsx', '/', '.kd-wbox:has(.kd-poll__q)', 'md'],
  ['card-lead', 'Home & listings', 'Story card — lead', S + 'StoryCard.tsx', '/', '.kd-card--lead', 'md'],
  ['card-standard', 'Home & listings', 'Story card — standard', S + 'StoryCard.tsx', '/', '.kd-card--standard', 'md'],
  ['card-row', 'Home & listings', 'Story card — row', S + 'StoryCard.tsx', '/', '.kd-card--row', 'md'],
  ['section', 'Home & listings', 'Category section on the home page', S + 'HomeView.tsx', '/', '.kd-split', 'md'],
  ['aside', 'Home & listings', 'Sidebar: latest + most read (ranked)', S + 'HomeView.tsx', '/', '.kd-aside', 'd'],
  ['category-head', 'Home & listings', 'Category page head + sub-category chips', 'src/components/ListingPageView.tsx', '/category/state', '.kd-crumbs, .kd-page-title, .kd-subnav', 'md'],
  ['pager', 'Home & listings', 'Pagination (search results)', S + 'Pagination.tsx', '/search?q=%E0%A4%A8%E0%A4%AE%E0%A5%82%E0%A4%A8%E0%A4%BE', '.kd-pager', 'md'],
  ['archive', 'Home & listings', 'Archive date picker', 'src/components/ArchivePageView.tsx', '/archive', '.kd-page', 'md', { maxH: 520 }],
  ['article-top', 'Article', 'Article top: crumbs, kicker, H1, summary, byline, share', S + 'ArticleView.tsx', '/article/demo_01', '', 'md'],
  ['byline', 'Article', 'Byline', S + 'ArticleView.tsx', '/article/demo_01', '.kd-byline', 'md'],
  ['figure', 'Article', 'Lead figure with caption', S + 'ArticleView.tsx', '/article/demo_01', '.kd-figure', 'md'],
  ['keyfacts', 'Article', 'Key points', S + 'ArticleView.tsx', '/article/demo_01', '.kd-keyfacts', 'md'],
  ['prose', 'Article', 'Body text (prose)', S + 'ArticleView.tsx', '/article/demo_01', '.kd-prose', 'md', { maxH: 700 }],
  ['tags', 'Article', 'Tags', S + 'ArticleView.tsx', '/article/demo_01', '.kd-tags', 'md'],
  ['authorbox', 'Article', 'Author box (E-E-A-T)', S + 'ArticleView.tsx, ' + S + 'AuthorCard.tsx', '/article/demo_01', '.kd-authorbox', 'md'],
  ['share', 'Article', 'Share button', S + 'ArticleView.tsx', '/article/demo_01', '.kd-sharemenu', 'd'],
  ['sharebar', 'Article', 'Phone share bar (sticky bottom)', S + 'ArticleView.tsx', '/article/demo_01', '.kd-sharebar', 'm'],
  ['related', 'Article', 'Related stories', S + 'ArticleView.tsx', '/article/demo_01', '.kd-related', 'md'],
  ['live', 'Other pages', 'Live coverage: head + timeline', 'src/components/LiveFeedPageView.tsx', '/live', '.kd-live', 'md', { maxH: 1100 }],
  ['team', 'Other pages', 'Team page', S + 'TeamPage.tsx', '/team', '.kd-page', 'md', { maxH: 900 }],
  ['author-card', 'Other pages', 'Author card', S + 'AuthorCard.tsx', '/team', '.kd-author', 'md'],
  ['author-page', 'Other pages', 'Author page head', 'src/components/ListingPageView.tsx, ' + S + 'AuthorCard.tsx', '/author/demo-desk', '.kd-listing-head', 'md'],
  ['contact', 'Forms', 'Contact form', 'src/components/LegalPolicyPageView.tsx', '/contact', '.kd-form-grid', 'md'],
  ['submit', 'Forms', 'Submit news (reader tip)', 'src/components/SubmitNewsPageView.tsx', '/submit-news', '.kd-page', 'md', { maxH: 1200 }],
  ['newsletter', 'Forms', 'Newsletter sign-up', S + 'NewsletterSignup.tsx', '/', '.kd-foot__news', 'md'],
  ['epaper', 'Other pages', 'E-paper page (no edition yet)', 'src/components/EPaperPageView.tsx', '/epaper', '.kd-page', 'md', { maxH: 600 }],
  ['notfound', 'Other pages', '404 page', 'src/components/NotFoundView.tsx', '/does-not-exist', '.kd-notfound', 'md'],
];
// Newsroom: [id, title, file, nav label, selector, viewports, options]
const NEWSROOM = [
  ['nr-dashboard', 'Dashboard', N + 'Dashboard.tsx', 'Dashboard', '', 'md'],
  ['nr-news', 'News list (table on desktop, cards on phone)', N + 'NewsList.tsx', 'News', '', 'md'],
  ['nr-editor', 'Article editor', N + 'ArticleEditor.tsx', 'Write article', '', 'md', { fullMain: true }],
  ['nr-toolbar', 'Editor toolbar', N + 'BodyEditor.tsx', 'Write article', '.kd-body-editor__bar', 'md'],
  ['nr-checklist', 'Editor checklist (before publishing)', N + 'ArticleEditor.tsx', 'Write article', '.kd-checklist', 'md'],
  ['nr-profile', 'My profile (public author profile)', N + 'ProfileScreen.tsx', 'My profile', '', 'md', { fullMain: true }],
  ['nr-inbox', 'Inbox (reader tips, contact)', N + 'Inbox.tsx', 'Inbox', '', 'md'],
  ['nr-widgets', 'Daily widgets (poll, rates, Rashifal)', N + 'WidgetsScreen.tsx', 'Daily widgets', '', 'd', { fullMain: true }],
  ['nr-audience', 'Audience (subscribers)', N + 'Audience.tsx', 'Audience', '', 'd'],
  ['nr-live', 'Live coverage manager', N + 'LiveManager.tsx', 'Live coverage', '', 'md'],
  ['nr-media', 'Media library', N + 'MediaLibrary.tsx', 'Media', '', 'md'],
  ['nr-epaper', 'E-paper manager', N + 'EPaperManager.tsx', 'Media', '', 'md', { tab: 'E-paper' }],
  ['nr-ads', 'Advertisements', N + 'Ads.tsx', 'Advertisements', '', 'd'],
  ['nr-settings', 'Settings', N + 'SettingsScreen.tsx', 'Settings', '', 'd'],
  ['nr-homepage', 'Settings → Homepage (trending section, popup)', N + 'SettingsScreen.tsx', 'Settings', '', 'd', { tab: 'Homepage', fullMain: true }],
  ['nr-social', 'Settings → Social links', N + 'SettingsScreen.tsx', 'Settings', '', 'd', { tab: 'Social links' }],
  ['nr-seo', 'SEO & sitemaps', N + 'SeoScreen.tsx', 'SEO & sitemaps', '', 'd'],
  ['nr-users', 'Users & roles', N + 'Users.tsx', 'Users & roles', '', 'd'],
];

const shots = [];
const missing = [];
const settle = (p) => p.waitForTimeout(2200);

async function capture(p, id, vp, sel, opt = {}) {
  const file = `img/${id}-${vp === 'm' ? '390' : '1366'}.png`;
  const path = `${OUT}/${file}`;
  if (!sel) {
    if (opt.fullMain) {
      const box = await p.evaluate(() => {
        const r = document.querySelector('.kd-nr__main').getBoundingClientRect();
        return { h: Math.max(document.querySelector('.kd-nr__main').scrollHeight, r.height) };
      });
      await p.setViewportSize({ width: VP[vp].width, height: Math.min(2400, Math.ceil(box.h) + 80) });
      await p.waitForTimeout(400);
      await p.screenshot({ path });
      await p.setViewportSize(VP[vp]);
    } else await p.screenshot({ path });
    return file;
  }
  const parts = sel.split(',').map((s) => s.trim());
  if (parts.length === 1 && !opt.maxH) {
    const el = p.locator(parts[0]).first();
    if (!(await el.count())) return null;
    await el.scrollIntoViewIfNeeded();
    await el.screenshot({ path, animations: 'disabled' });
    return file;
  }
  const box = await p.evaluate((parts) => {
    const els = parts.map((s) => document.querySelector(s)).filter(Boolean);
    if (!els.length) return null;
    const rs = els.map((e) => e.getBoundingClientRect());
    const x = Math.min(...rs.map((r) => r.left)), y = Math.min(...rs.map((r) => r.top));
    return { x: x + scrollX, y: y + scrollY, width: Math.max(...rs.map((r) => r.right)) - x, height: Math.max(...rs.map((r) => r.bottom)) - y };
  }, parts);
  if (!box) return null;
  box.height = Math.min(box.height, opt.maxH || box.height);
  await p.screenshot({ path, clip: box, fullPage: true, animations: 'disabled' });
  return file;
}

const browser = await chromium.launch();
const typography = [];
for (const vp of ['m', 'd']) {
  const ctx = await browser.newContext({ viewport: VP[vp], isMobile: vp === 'm', hasTouch: vp === 'm' });
  const p = await ctx.newPage();
  let at = '';
  for (const [id, group, title, file, url, sel, vps, opt = {}] of PUBLIC) {
    if (!vps.includes(vp)) continue;
    if (at !== url || opt.click) {
      await p.goto(BASE + url, { waitUntil: 'load' });
      await settle(p);
      at = url;
    }
    if (opt.click) {
      await p.click(opt.click);
      await p.waitForTimeout(600);
      at = '';
    }
    const img = await capture(p, id, vp, sel, opt);
    if (img) shots.push({ id, group, title, file, vp, img });
    else missing.push(`${id} @ ${vp}`);
  }
  if (vp === 'd') {
    await p.goto(BASE + '/article/demo_01', { waitUntil: 'load' });
    await settle(p);
    for (const [label, s] of [['Article H1', '.kd-article h1'], ['Summary', '.kd-article h1 + p'], ['Body', '.kd-prose p'], ['Body H2', '.kd-prose h2'], ['Kicker', '.kd-kicker'], ['Meta', '.kd-meta'], ['Section title', '.kd-section-title']]) {
      const t = await p.evaluate((s) => {
        const e = document.querySelector(s);
        if (!e) return null;
        const c = getComputedStyle(e);
        return { size: c.fontSize, weight: c.fontWeight, lh: c.lineHeight, family: c.fontFamily.split(',')[0], sample: e.textContent.trim().slice(0, 60) };
      }, s);
      if (t) typography.push({ label, sel: s, ...t });
    }
  }
  // Newsroom (sample staff from scripts/demo-seed.mjs, auth emulator).
  await p.goto(BASE + '/', { waitUntil: 'load' });
  await p.waitForFunction(() => !!window.__kdTestSignIn, null, { timeout: 15000 });
  await p.evaluate(() => window.__kdTestSignIn('admin@example.test', 'नमूना एडमिन'));
  for (const [id, title, file, label, sel, vps, opt = {}] of NEWSROOM) {
    if (!vps.includes(vp)) continue;
    await p.goto(BASE + '/admin', { waitUntil: 'load' });
    await p.waitForSelector('.kd-nr__navbtn', { state: 'attached', timeout: 15000 });
    const menu = p.locator('.kd-nr__menu');
    if (await menu.isVisible()) await menu.click();
    await p.click(`.kd-nr__navbtn:has-text("${label}")`);
    await settle(p);
    if (opt.tab) {
      await p.click(`.kd-tabs button:has-text("${opt.tab}")`);
      await p.waitForTimeout(800);
    }
    const img = await capture(p, id, vp, sel, opt);
    if (img) shots.push({ id, group: 'Newsroom (admin)', title, file, vp, img });
    else missing.push(`${id} @ ${vp}`);
  }
  await ctx.close();
}
await browser.close();

// Tokens straight from the :root block of src/index.css.
const css = fs.readFileSync('src/index.css', 'utf8');
const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
const tokens = [...root.matchAll(/(--kd-[a-z0-9-]+):\s*([^;]+);/g)].map((m) => ({ name: m[1], value: m[2].trim() }));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const colorOf = (v) => (/^#/.test(v) ? v : (v.match(/#[0-9a-f]{3,8}/i) || [])[0]);
const colours = tokens.filter((t) => colorOf(t.value));
const other = tokens.filter((t) => !colorOf(t.value));
const groups = [...new Set([...PUBLIC.map((x) => x[1]), 'Newsroom (admin)'])];
const byId = new Map();
for (const s of shots) {
  if (!byId.has(s.id)) byId.set(s.id, { ...s, imgs: {} });
  byId.get(s.id).imgs[s.vp] = s.img;
}
const slug = (g) => g.toLowerCase().replace(/[^a-z]+/g, '-');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Khabri Dost — design sheet</title>
<style>
  :root { --ink:#111418; --ink2:#3f4651; --ink3:#5f6875; --line:#e3e6ea; --canvas:#f6f7f9; --brand:#dc2626; }
  * { box-sizing: border-box; }
  body { margin:0; font: 16px/1.6 "Noto Sans", "Noto Sans Devanagari", system-ui, sans-serif; color:var(--ink); background:#fff; }
  header.top { padding:32px 24px 20px; border-bottom:4px solid var(--brand); }
  h1 { margin:0 0 6px; font-size:32px; line-height:1.3; }
  h2 { font-size:24px; margin:48px 0 12px; padding-top:12px; border-top:1px solid var(--line); }
  h3 { font-size:17px; margin:0 0 2px; }
  .wrap { max-width:1500px; margin:0 auto; padding:0 24px 64px; }
  .lede { color:var(--ink2); max-width:900px; margin:0; }
  .note { background:#fffaeb; border:1px solid #fedf89; padding:12px 16px; border-radius:6px; margin:20px 0 0; max-width:900px; }
  nav.toc { display:flex; flex-wrap:wrap; gap:8px; margin:20px 0 0; }
  nav.toc a { font-size:14px; padding:4px 12px; border:1px solid var(--line); border-radius:999px; color:var(--ink); text-decoration:none; }
  nav.toc a:hover { border-color:var(--brand); color:var(--brand); }
  .swatches { display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:12px; }
  .sw { border:1px solid var(--line); border-radius:6px; overflow:hidden; font-size:13px; }
  .sw i { display:block; height:56px; border-bottom:1px solid var(--line); }
  .sw div { padding:6px 10px; }
  code { font: 13px/1.4 ui-monospace, Consolas, monospace; }
  table { border-collapse:collapse; width:100%; max-width:1000px; font-size:14px; }
  th, td { text-align:left; padding:6px 10px; border-bottom:1px solid var(--line); vertical-align:top; }
  th { color:var(--ink3); font-weight:600; }
  .comp { margin:28px 0; padding:16px; background:var(--canvas); border:1px solid var(--line); border-radius:8px; }
  .comp p.file { margin:0 0 12px; color:var(--ink3); font-size:13px; }
  .pair { display:flex; gap:24px; align-items:flex-start; flex-wrap:wrap; }
  figure { margin:0; }
  figcaption { font-size:12px; color:var(--ink3); margin-bottom:4px; }
  figure img { display:block; max-width:100%; height:auto; background:#fff; border:1px solid var(--line); box-shadow:0 1px 3px rgb(17 20 24 / .08); }
  figure.m img { width:390px; }
  figure.d { flex:1 1 640px; min-width:0; }
</style>
</head>
<body>
<header class="top"><div class="wrap" style="padding-bottom:0">
  <h1>Khabri Dost — design sheet</h1>
  <p class="lede">Every component as it really renders today, captured from the local preview (emulator, sample "नमूना" content) at
  390 px (phone) and 1366 px (desktop). Labels in English, samples in Hindi. Regenerate with <code>node scripts/design-sheet.mjs</code>
  while <code>npm run preview:local</code> is running. Generated ${new Date().toISOString().slice(0, 10)}.</p>
  <p class="note"><strong>Current vs. old:</strong> this sheet is the <strong>current</strong> site. The mock-ups in
  <code>docs/design-blueprint/visual/</code> are the <strong>older Phase 1 target</strong>; where they differ, this sheet wins.</p>
  <nav class="toc" aria-label="Sections"><a href="#tokens">Tokens</a><a href="#type">Typography</a>${groups.map((g) => `<a href="#${slug(g)}">${esc(g)}</a>`).join('')}</nav>
</div></header>
<main class="wrap">
<h2 id="tokens">Colour tokens <small style="font-weight:400;color:var(--ink3);font-size:14px">(src/index.css, :root)</small></h2>
<div class="swatches">${colours.map((t) => `<div class="sw"><i style="background:${esc(colorOf(t.value))}"></i><div><code>${esc(t.name)}</code><br>${esc(t.value)}</div></div>`).join('')}</div>
<p style="font-size:14px;color:var(--ink3)">Brand red follows the owner's brand colour set in Settings (<code>--brand-primary</code>); the default is shown.</p>
<h3 style="margin-top:24px">Spacing, layout, radius, fonts</h3>
<table><tr><th>Token</th><th>Value</th></tr>${other.map((t) => `<tr><td><code>${esc(t.name)}</code></td><td><code>${esc(t.value)}</code></td></tr>`).join('')}
<tr><td><code>--kd-gutter</code> (≥768 / ≥1024 px)</td><td><code>24px / 32px</code></td></tr></table>
<h2 id="type">Typography <small style="font-weight:400;color:var(--ink3);font-size:14px">(measured on the article page, 1366 px)</small></h2>
<p style="font-size:14px;color:var(--ink2)">Noto Sans Devanagari for Hindi, Noto Sans for Latin. Rules: Devanagari line-height ≥ 1.3 for headings, ≥ 1.6 for body; no text under 12 px; one H1 per page.</p>
<table><tr><th>Role</th><th>Selector</th><th>Size</th><th>Weight</th><th>Line height</th><th>Font</th><th>Sample</th></tr>
${typography.map((t) => `<tr><td>${esc(t.label)}</td><td><code>${esc(t.sel)}</code></td><td>${esc(t.size)}</td><td>${esc(t.weight)}</td><td>${esc(t.lh)}</td><td>${esc(t.family)}</td><td lang="hi" style="font-size:${esc(t.size)};font-weight:${esc(t.weight)};line-height:1.4">${esc(t.sample)}</td></tr>`).join('')}</table>
${groups.map((g) => `<h2 id="${slug(g)}">${esc(g)}</h2>
${[...byId.values()].filter((s) => s.group === g).map((s) => `<section class="comp"><h3>${esc(s.title)}</h3><p class="file">${esc(s.file)}</p><div class="pair">
${s.imgs.m ? `<figure class="m"><figcaption>Phone · 390 px</figcaption><img src="${s.imgs.m}" alt="${esc(s.title)}, phone" loading="lazy"></figure>` : ''}
${s.imgs.d ? `<figure class="d"><figcaption>Desktop · 1366 px</figcaption><img src="${s.imgs.d}" alt="${esc(s.title)}, desktop" loading="lazy"></figure>` : ''}
</div></section>`).join('\n')}`).join('\n')}
</main>
</body>
</html>
`;
fs.writeFileSync(`${OUT}/index.html`, html);
console.log(`design sheet: ${shots.length} screenshots, ${tokens.length} tokens`);
if (missing.length) console.log('not found (skipped):', missing.join(', '));
