/**
 * Newsroom (admin) browser test against the local emulators (Firestore + Auth) — never production.
 * Signs in through the Auth emulator as the seeded test members and checks role-based access.
 */
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:3420';
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(BASE)) process.exit(1); // local servers only
const failures = [];
const expect = (ok, msg) => {
  if (!ok) failures.push(msg);
};
const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY || 'http://127.0.0.1:1', bypass: 'localhost,127.0.0.1' } });

async function open(email, width = 1366) {
  const p = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 768 });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  // Dialogs are accepted, except when a test sets p.dismissNext to answer "Cancel" once.
  p.on('dialog', (d) => {
    if (p.dismissNext) {
      p.dismissNext = false;
      return d.dismiss();
    }
    return d.accept();
  });
  await p.goto(BASE + '/');
  await p.waitForFunction(() => !!window.__kdTestSignIn, null, { timeout: 15000 });
  await p.evaluate((e) => window.__kdTestSignIn(e), email);
  await p.goto(BASE + '/admin');
  return { p, errors };
}
const nav = (p) => p.$$eval('.kd-nr__navbtn', (b) => b.map((x) => x.querySelector('span')?.textContent.trim() || ''));
/** Open a newsroom page: "Menu" opens the menu's first page, "Menu › Page" then the page listed under it (WordPress style). */
const go = async (p, path) => {
  const [menuLabel, pageLabel] = path.split(' › ');
  const drawer = async () => {
    const m = await p.$('.kd-nr__menu');
    if (m && (await m.isVisible()) && (await m.getAttribute('aria-expanded')) !== 'true') await m.click();
  };
  await drawer();
  await p.click(`.kd-nr__navbtn:has-text("${menuLabel}")`);
  if (pageLabel) {
    await p.waitForTimeout(300);
    await drawer();
    await p.click(`.kd-nr__sub .kd-nr__subbtn:has-text("${pageLabel}")`);
  }
  await p.waitForTimeout(500);
};
const overflow = (p) =>
  p.evaluate(() => {
    const m = document.querySelector('.kd-nr__main');
    return Math.max(document.documentElement.scrollWidth - innerWidth, m ? m.scrollWidth - m.clientWidth : 0);
  });
/** Wait until a notice matching `re` appears; returns true when it does. */
const noticeMatches = (p, re) =>
  p
    .waitForFunction((src) => new RegExp(src, 'i').test(document.querySelector('.kd-notice')?.textContent || ''), re.source, { timeout: 8000 })
    .then(() => true)
    .catch(() => false);

// Reader (not signed in): newsletter and contact form must reach Firestore.
const stamp = Date.now() % 100000;
const subscriberEmail = `reader${stamp}@example.test`;
const contactSubject = `परीक्षण संपर्क ${stamp}`;
{
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('dialog', (d) => (errors.push(`dialog: ${d.message()}`), d.accept()));
  await p.goto(BASE + '/');
  await p.fill('#nl-email-footer', subscriberEmail);
  await p.click('.kd-news button[type="submit"]');
  expect(
    await p.waitForFunction(() => /धन्यवाद/.test(document.querySelector('#nl-msg-footer')?.textContent || ''), null, { timeout: 8000 }).then(() => true).catch(() => false),
    'reader: newsletter sign-up confirmed'
  );
  await p.goto(BASE + '/contact');
  await p.fill('#ct-name', 'परीक्षण पाठक');
  await p.fill('#ct-email', 'contact@example.test');
  await p.fill('#ct-subject', contactSubject);
  await p.fill('#ct-message', 'यह एक परीक्षण संदेश है।');
  await p.click('.kd-form-grid button[type="submit"]');
  expect(
    await p.waitForFunction(() => /inq_/.test(document.body.textContent || ''), null, { timeout: 8000 }).then(() => true).catch(() => false),
    'reader: contact form shows the saved reference id'
  );
  // News tip from the submit-news page.
  await p.goto(BASE + '/submit-news');
  await p.fill('#sn-title', 'परीक्षण: पाठक की भेजी ख़बर');
  await p.fill('#sn-place', 'परीक्षण शहर');
  await p.fill('#sn-desc', 'यह पाठक द्वारा भेजी गई परीक्षण जानकारी है।');
  await p.check('.kd-fieldset .kd-check input');
  await p.click('.kd-form-grid button[type="submit"]');
  expect(
    await p.waitForFunction(() => /NEWS-/.test(document.body.textContent || ''), null, { timeout: 8000 }).then(() => true).catch(() => false),
    'reader: news tip saved with a reference'
  );

  // A card on a later listing page opens the full article (body included).
  await p.goto(BASE + '/politics?page=2');
  await p.waitForSelector('.kd-pager', { timeout: 10000 });
  await p.click('.kd-main-col li a[href^="/article/"]');
  expect(
    await p.waitForFunction(() => !!document.getElementById('article-title') && /पहला अनुच्छेद/.test(document.body.textContent || ''), null, { timeout: 10000 }).then(() => true).catch(() => false),
    'reader: listing page 2 card opens the full article'
  );
  expect(errors.length === 0, `reader forms: ${errors.join(' | ')}`);
  await p.close();
}

// Administrator
for (const width of [1366, 390]) {
  const { p, errors } = await open('admin@example.test', width);
  await p.waitForSelector('.kd-nr', { timeout: 15000 });
  if (width === 1366) {
    // The seed has no site name, so an owner first sees the setup panel; "Later" hides it for this visit.
    const panel = await p.waitForSelector('.kd-setup', { timeout: 8000 }).catch(() => null);
    expect(!!panel, 'admin: setup panel shows on a site with no name');
    if (panel) {
      await p.click('.kd-setup button:has-text("Later")');
      expect(!(await p.$('.kd-setup')), 'admin: "Later" hides the setup panel');
    }
  }
  const screens = ['Dashboard', 'News', 'News › Add news', 'News › Tags', 'Live coverage', 'Inbox', 'Inbox › Contact messages', 'Media', 'Media › E-paper', 'Appearance', 'Appearance › Daily widgets', 'Advertisements', 'SEO', 'Google', 'Google › Speed check', 'Users', 'Users › Audience', 'Users › Profile', 'Users › Activity log', 'Settings'];
  expect((await nav(p)).join() === 'Dashboard,News,Live coverage,Media,Inbox,Appearance,Advertisements,SEO,Google,Users,Settings', `admin@${width}: WordPress-style menus (${await nav(p)})`);
  if (width === 1366) {
    // A closed menu shows its pages beside it on hover; the open one lists them under it.
    await p.hover('.kd-nr__navbtn:has-text("Appearance")');
    expect(await p.isVisible('.kd-nr__fly .kd-nr__subbtn:has-text("Homepage")'), 'admin: hover shows the Appearance pages');
    await p.click('.kd-nr__fly .kd-nr__subbtn:has-text("Homepage")');
    expect(await p.isVisible('.kd-nr__sub .kd-nr__subbtn[aria-current="page"]:has-text("Homepage")'), 'admin: Appearance › Homepage opens and stays listed');
  }
  for (const s of screens) {
    await go(p, s);
    expect((await p.$$('.kd-nr__main h1')).length === 1, `admin@${width} ${s}: one h1`);
    expect((await overflow(p)) <= 0, `admin@${width} ${s}: horizontal overflow`);
  }
  if (width === 1366) {
    await go(p, 'News › Add news');
    await p.fill('#ed-title', 'परीक्षण: संपादक की ओर से प्रकाशित ख़बर');
    const body = await p.$('[contenteditable="true"]');
    await body.click();
    await p.keyboard.type('परीक्षण अनुच्छेद।');
    await p.keyboard.press('Enter');
    await p.keyboard.type('दूसरा अनुच्छेद।');
    const bodyHtml = await p.$eval('.kd-body-editor__box', (el) => el.innerHTML);
    expect(/^<p>परीक्षण अनुच्छेद।<\/p><p>दूसरा अनुच्छेद।<\/p>$/.test(bodyHtml), `admin: body paragraphs are <p> (${bodyHtml.slice(0, 120)})`);
    // Upload a lead image: resized in the browser to WebP sizes and stored by the server.
    const png = await p.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 1800;
      c.height = 1000;
      const g = c.getContext('2d');
      g.fillStyle = '#cfd5dc';
      g.fillRect(0, 0, 1800, 1000);
      return c.toDataURL('image/png').split(',')[1];
    });
    await p.setInputFiles('#ed-upload', { name: 'test-lead.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
    // The "Remove image" button appears once the upload is set; the link tab then shows its address.
    const uploaded = await p
      .waitForSelector('.kd-leadpick__current', { timeout: 15000 })
      .then(() => p.getByRole('tab', { name: 'Paste a link' }).click())
      .then(() => p.$eval('#ed-img', (el) => el.value))
      .catch(() => '');
    const uploadNotice = await p.$eval('.kd-notice', (n) => n.textContent).catch(() => '');
    expect(/-1600\.webp$/.test(uploaded), `admin: image upload gives the 1600px WebP (${uploaded || uploadNotice})`);
    if (uploaded) {
      const r = await p.request.get(BASE + uploaded.replace('-1600.webp', '-480.webp'));
      expect(r.ok() && r.headers()['content-type'] === 'image/webp', 'admin: 480px size is served as image/webp');
    }
    await p.fill('#ed-alt', 'परीक्षण चित्र');
    await p.click('button:has-text("Publish now")');
    expect(await noticeMatches(p, /Published/), 'admin: publish from editor');
    // Internal note on the saved story (editors and the writer only).
    await p.fill('#ed-note', 'परीक्षण नोट: स्रोत जोड़ें');
    await p.click('.kd-notes button:has-text("Add note")');
    expect(
      await p.waitForSelector('.kd-notes__list li', { timeout: 8000 }).then(() => true).catch(() => false),
      'admin: add an internal note'
    );
    // Media library: the published lead image counts as used (no Remove); a short MP4 uploads and lists under Videos.
    await go(p, 'Media');
    if (uploaded) {
      const item = p.locator('.kd-media__item', { has: p.locator(`img[src="${uploaded}"]`) });
      expect(/Used in 1 story/.test((await item.textContent().catch(() => '')) || ''), 'admin: media shows where the lead image is used');
      expect(await item.locator('button:has-text("Remove")').isDisabled().catch(() => false), 'admin: an image in use cannot be removed');
    }
    const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypmp42'), Buffer.alloc(64)]);
    await p.setInputFiles('.kd-media input[type="file"]', { name: 'test-clip.mp4', mimeType: 'video/mp4', buffer: mp4 });
    expect(await noticeMatches(p, /Uploaded test-clip\.mp4/), 'admin: upload an MP4 video');
    await p.selectOption('#md-kind', 'video');
    expect(
      await p.waitForSelector('.kd-media__item video', { timeout: 8000 }).then(() => true).catch(() => false),
      'admin: the Videos filter lists the uploaded clip'
    );
    await p.fill('.kd-media__item input[id^="md-credit-"]', 'परीक्षण क्रेडिट');
    await p.press('.kd-media__item input[id^="md-credit-"]', 'Tab');
    await p.fill('#md-find', 'परीक्षण क्रेडिट');
    await p.waitForTimeout(300);
    expect((await p.$$('.kd-media__item')).length === 1, 'admin: media search finds a file by its credit');
    await go(p, 'Settings');
    // Image settings: upload the logo (compressed, saved on this server), pick the favicon from the library.
    await p.setInputFiles('.kd-field:has(#s-logo) input[type="file"]', { name: 'test-logo.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
    const logo = await p
      .waitForFunction(() => (document.getElementById('s-logo')?.value || '').startsWith('/uploads/media/'), null, { timeout: 15000 })
      .then(() => p.$eval('#s-logo', (el) => el.value))
      .catch(() => '');
    expect(!!logo && !!(await p.$(`.kd-field:has(#s-logo) img[src="${logo}"]`)), `admin: upload a logo with preview (${logo})`);
    await p.selectOption('#s-fav-pick', { index: 1 });
    expect((await p.$eval('#s-fav', (el) => el.value)).startsWith('/uploads/media/'), 'admin: pick the favicon from the media library');
    await p.fill('#s-footname', `टेस्ट न्यूज़ ${Date.now() % 1000}`);
    await p.click('button:has-text("Save settings")');
    expect(await noticeMatches(p, /saved/), 'admin: save settings');
    // Category description: shown under the category heading and used as its search description.
    {
      await go(p, 'Appearance › Menus & categories');
    }
    const descId = await p.$eval('textarea[id^="desc-"]', (el) => el.id);
    const catId = descId.slice('desc-'.length);
    const catDesc = `परीक्षण विवरण ${Date.now() % 1000}: इस श्रेणी की ताज़ा ख़बरें।`;
    await p.fill(`#${descId}`, catDesc);
    await p.click('button:has-text("Save settings")');
    expect(await noticeMatches(p, /saved/), 'admin: save a category description');
    {
      const pub = await p.context().browser().newPage();
      await pub.goto(`${BASE}/${catId}`, { waitUntil: 'domcontentloaded' });
      const intro = await pub.waitForSelector('.kd-page-intro', { timeout: 10000 }).then((el) => el.textContent()).catch(() => '');
      expect(intro === catDesc, `public: category page shows its description (${intro})`);
      const meta = await pub.$eval('meta[name="description"]', (m) => m.content).catch(() => '');
      expect(meta === catDesc, `public: category description is the meta description (${meta})`);
      await pub.close();
    }
    // Tags: rename a tag in every story that has it.
    await go(p, 'News › Tags');
    const tagRows = await p.$$eval('.kd-table tbody tr', (r) => r.map((x) => [x.cells[0].firstChild?.textContent || '', Number(x.cells[1].textContent)]));
    const target = tagRows.find(([t]) => t !== 'परीक्षण');
    expect(tagRows.some(([t, n]) => t === 'परीक्षण' && n > 1) && !!target, `admin: Tags lists the seeded tags (${tagRows.length})`);
    if (target) {
      const renamed = `${target[0]} नया`;
      await p.fill(`.kd-table tbody tr:has(td:text-is("${target[0]}")) input`, renamed);
      await p.click(`.kd-table tbody tr:has(td:text-is("${target[0]}")) button:has-text("Apply")`);
      expect(await noticeMatches(p, new RegExp(`${target[1]} of ${target[1]} stories done`)), `admin: rename a tag in ${target[1]} stories`);
      expect(
        await p.waitForFunction((w) => document.body.textContent.includes(w), renamed, { timeout: 8000 }).then(() => true).catch(() => false),
        'admin: renamed tag is listed'
      );
    }
    await go(p, 'Advertisements');
    expect(await p.isDisabled('button:has-text("Save advertisements")'), 'admin: Save advertisements is off until something changes');
    const dev = p.locator('select[id$="-dev"]').first();
    const other = await dev.evaluate((s) => [...s.options].find((o) => o.value !== s.value).value);
    await dev.selectOption(other);
    await p.click('button:has-text("Save advertisements")');
    expect(await noticeMatches(p, /saved/), 'admin: save advertisements');
    // Google → Services: ads.txt and the Search Console tag come from the server right after saving.
    await go(p, 'Google');
    await p.fill('#g-ads', 'ca-pub-1234567890123456');
    await p.fill('#g-gsc', '<meta name="google-site-verification" content="TestCode_12345" />');
    await p.click('button:has-text("Save Google services")');
    expect(await noticeMatches(p, /saved/), 'admin: save Google services');
    await p.waitForTimeout(1500);
    const adsTxt = await (await fetch(BASE + '/ads.txt')).text();
    expect(adsTxt.startsWith('google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0'), `ads.txt from the publisher ID (${adsTxt.slice(0, 80)})`);
    const homeHtml = await (await fetch(BASE + '/')).text();
    expect(homeHtml.includes('<meta name="google-site-verification" content="TestCode_12345" />'), 'Search Console tag in the server HTML');
    await p.fill('#g-ads', '');
    await p.fill('#g-gsc', '');
    await p.click('button:has-text("Save Google services")');
    expect(await noticeMatches(p, /saved/), 'admin: clear Google services');
    await go(p, 'Users');
    const who = `new${Date.now() % 100000}@example.test`;
    await p.fill('#u-email', who);
    await p.fill('#u-name', 'New Member');
    await p.click('button:has-text("Add member")');
    expect(
      await p.waitForFunction((w) => document.body.textContent.includes(w), who, { timeout: 8000 }).then(() => true).catch(() => false),
      'admin: add a newsroom member'
    );
    // Public profile: fill it in, then the author page shows it and the server adds ProfilePage JSON-LD.
    await go(p, 'Users › Profile');
    await p.waitForFunction(() => !!document.getElementById('pf-name')?.value, null, { timeout: 8000 }).catch(() => {});
    const byline = await p.$eval('#pf-name', (el) => el.value);
    const bio = 'परीक्षण परिचय: यह संवाददाता दस वर्षों से राजनीति और प्रशासन से जुड़ी ख़बरें लिखते हैं और ज़मीनी रिपोर्टिंग करते हैं।';
    await p.fill('#pf-role', 'परीक्षण संपादक');
    await p.fill('#pf-bio', bio);
    await p.fill('#pf-exp', 'राजनीति');
    await p.fill('#pf-links', 'https://example.test/profile');
    await p.click('.kd-savebar button:has-text("Save profile")');
    expect(await noticeMatches(p, /Profile saved/), 'admin: save public profile');
    {
      const r = await browser.newPage();
      await r.goto(BASE + '/author/' + encodeURIComponent(byline));
      expect(
        await r.waitForFunction((b) => (document.querySelector('.kd-author--full')?.textContent || '').includes(b.slice(0, 30)), bio, { timeout: 10000 }).then(() => true).catch(() => false),
        `reader: author page shows the profile of ${byline}`
      );
      const html = await (await r.request.get(BASE + '/author/' + encodeURIComponent(byline))).text();
      expect(html.includes('"@type":"ProfilePage"') && html.includes('परीक्षण संपादक'), 'server: author page has ProfilePage JSON-LD');
      await r.goto(BASE + '/team');
      expect(await r.waitForSelector('.kd-team li', { timeout: 8000 }).then(() => true).catch(() => false), 'reader: team page lists the profile');
      await r.close();
    }

    // Live coverage: start one, post an update, and readers see it on /live.
    await go(p, 'Live coverage');
    const liveTitle = `परीक्षण लाइव ${Date.now() % 100000}`;
    if (!(await p.isVisible('#lv-title'))) await p.click('.kd-live-admin__new summary');
    await p.fill('#lv-title', liveTitle);
    await p.click('button:has-text("Start live coverage")');
    expect(await noticeMatches(p, /Live coverage started/), 'admin: start live coverage');
    await p.fill('#up-content', 'परीक्षण लाइव अपडेट का पाठ।');
    await p.click('button:has-text("Post update")');
    expect(await noticeMatches(p, /Update posted/), 'admin: post a live update');
    {
      const r = await browser.newPage();
      await r.goto(BASE + '/live');
      expect(
        await r.waitForFunction((t) => document.body.textContent.includes('परीक्षण लाइव अपडेट का पाठ।') || document.body.textContent.includes(t), liveTitle, { timeout: 10000 }).then(() => true).catch(() => false),
        'reader: /live shows the new coverage'
      );
      await r.close();
    }

    // E-paper: upload a small PDF as a draft, publish it, and readers can open it on /epaper.
    await go(p, 'Media');
    await p.click('.kd-tabs [role="tab"]:has-text("E-paper")');
    await p.fill('#ep-name', 'परीक्षण संस्करण');
    const pdf = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Count 0/Kids[]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n';
    await p.setInputFiles('#ep-file', { name: 'test-edition.pdf', mimeType: 'application/pdf', buffer: Buffer.from(pdf) });
    await p.click('button:has-text("Upload PDF")');
    expect(await noticeMatches(p, /uploaded as a draft/), 'admin: upload an e-paper PDF');
    await p.click('.kd-table__actions button:has-text("Publish")');
    expect(await noticeMatches(p, /Edition published/), 'admin: publish the e-paper edition');
    {
      const r = await browser.newPage();
      await r.goto(BASE + '/epaper');
      const href = await r.waitForSelector('a:has-text("PDF पढ़ें")', { timeout: 10000 }).then((el) => el.getAttribute('href')).catch(() => '');
      expect(/^\/uploads\/epaper\/.+\.pdf$/.test(href || ''), `reader: /epaper links the uploaded PDF (${href})`);
      if (href) {
        const pr = await r.request.get(BASE + href);
        expect(pr.ok() && (pr.headers()['content-type'] || '').includes('pdf'), 'reader: the PDF is served');
      }
      await r.close();
    }

    // Staff search by name.
    await go(p, 'Users');
    await p.fill('#u-find', 'New Member');
    const rows = await p.$$eval('.kd-table:not(#role-table) tbody tr', (r) => r.length);
    expect(rows === 1, `admin: staff search shows ${rows} rows`);

    // Unsaved changes: Cancel keeps the editor open; leaving asks first.
    await go(p, 'News › Add news');
    await p.fill('#ed-title', 'परीक्षण: बिना सहेजे बदलाव');
    p.dismissNext = true;
    await p.click('.kd-nr__navbtn:has-text("Dashboard")');
    await p.waitForTimeout(300);
    expect(!!(await p.$('#ed-title')), 'admin: unsaved-changes guard keeps the editor open on Cancel');
    await go(p, 'News');
    expect(!(await p.$('#ed-title')), 'admin: leaving after confirming works');

    // Only my articles, then bulk unpublish two of them.
    await p.check('.kd-toolbar .kd-check input');
    await p.waitForTimeout(300);
    const titles = await p.$$eval('.kd-table__title', (c) => c.map((x) => x.textContent || ''));
    expect(titles.length > 0 && titles.every((t) => !t.includes('परीक्षण ख़बर 1:')), `admin: only-mine filter (${titles.length} rows)`);
    await p.uncheck('.kd-toolbar .kd-check input');
    await p.click('.kd-tabs [role="tab"]:has-text("Published")');
    const boxes = await p.$$('.kd-table tbody input[type="checkbox"]');
    await boxes[0].check();
    await boxes[1].check();
    await p.click('.kd-bulkbar button:has-text("Unpublish")');
    expect(await noticeMatches(p, /Unpublished: 2 of 2 done/), 'admin: bulk unpublish two articles');
    // Trash one story, then restore it from the Trash tab.
    await p.click('.kd-table tbody tr:first-child button:has-text("Trash")');
    expect(await noticeMatches(p, /Moved to the trash/), 'admin: move a story to the trash');
    await p.click('.kd-tabs [role="tab"]:has-text("Trash")');
    await p.click('.kd-table tbody tr:first-child button:has-text("Restore")');
    expect(await noticeMatches(p, /Restored as a draft/), 'admin: restore from the trash');
    await p.click('.kd-tabs [role="tab"]:has-text("Scheduled")');
    expect(!!(await p.$('.kd-agenda')), 'admin: 14-day schedule shows on the Scheduled tab');

    const seen = (text) => p.waitForFunction((w) => document.body.textContent.includes(w), text, { timeout: 8000 }).then(() => true).catch(() => false);
    await go(p, 'Users › Audience');
    expect(await seen(subscriberEmail), 'admin: newsletter subscriber visible in Audience');
    await go(p, 'Inbox');
    await p.click('.kd-tabs [role="tab"]:nth-child(2)');
    expect(await seen(contactSubject), 'admin: contact message visible in Inbox');

    // Activity log records the bulk unpublish and the restore above.
    await go(p, 'Users › Activity log');
    expect(await seen('Unpublished a story'), 'admin: activity log shows the unpublish');
    expect(await seen('Restored a story'), 'admin: activity log shows the restore');
    await p.selectOption('#ac-what', 'restored');
    const kinds = await p.$$eval('.kd-table tbody tr td:nth-child(3)', (c) => c.map((x) => x.textContent));
    expect(kinds.length > 0 && kinds.every((k) => k === 'Restored a story'), `admin: activity filter by action (${kinds.join(', ')})`);
  }
  expect(errors.length === 0, `admin@${width}: page errors ${errors.join(' | ')}`);
  await p.close();
}

// Reporter
{
  const { p, errors } = await open('reporter@example.test', 390);
  await p.waitForSelector('.kd-nr', { timeout: 15000 });
  const n = await nav(p);
  expect(!(await p.$('.kd-setup')), 'reporter: no setup panel');
  expect(!n.includes('Advertisements') && !n.includes('Users') && n.includes('Profile') && !n.includes('Inbox') && !n.includes('Live coverage') && !n.includes('Activity log'), `reporter: restricted nav (${n.join(', ')})`);
  await go(p, 'News › Add news');
  const buttons = await p.$$eval('.kd-editor__side button', (b) => b.map((x) => x.textContent.trim()));
  expect(!buttons.includes('Publish now'), 'reporter: no publish button');
  await p.fill('#ed-title', 'परीक्षण: रिपोर्टर की ड्राफ़्ट ख़बर');
  const body = await p.$('[contenteditable="true"]');
  await body.click();
  await p.keyboard.type('रिपोर्टर का पाठ।');
  await p.click('button:has-text("Submit for review")');
  expect(await noticeMatches(p, /review/), 'reporter: submit for review');
  expect((await overflow(p)) <= 0, 'reporter@390: overflow');
  expect(errors.length === 0, `reporter: page errors ${errors.join(' | ')}`);
  await p.close();
}

// First-run setup: save the site name (last, so earlier checks run on an unnamed site)
{
  const { p, errors } = await open('admin@example.test');
  await p.waitForSelector('.kd-nr', { timeout: 15000 });
  const panel = await p.waitForSelector('.kd-setup', { timeout: 8000 }).catch(() => null);
  expect(!!panel, 'setup: panel shows for the owner');
  if (panel) {
    if (process.env.SHOT_DIR) await p.screenshot({ path: `${process.env.SHOT_DIR}/setup-panel.png`, fullPage: true });
    await p.click('.kd-setup button:has-text("Save and continue")');
    expect(/site name/i.test((await p.textContent('.kd-setup .kd-field__err').catch(() => '')) || ''), 'setup: empty name is refused');
    await p.fill('#setup-name', 'टेस्ट न्यूज़');
    await p.fill('#setup-name-en', 'Test News');
    await p.click('.kd-setup button:has-text("Save and continue")');
    expect(await noticeMatches(p, /saved/i), 'setup: save confirms');
    expect(!(await p.$('.kd-setup')), 'setup: panel closes after saving');
    await p.reload();
    await p.waitForSelector('.kd-nr', { timeout: 15000 });
    await p.waitForTimeout(1500);
    expect(!(await p.$('.kd-setup')), 'setup: panel stays closed once the site has a name');
  }
  expect(errors.length === 0, `setup: page errors ${errors.join(' | ')}`);
  await p.close();
}

// Signed-in reader without a staff record
{
  const { p } = await open('reader@example.test');
  await p.waitForTimeout(2500);
  expect(!(await p.$('.kd-nr')), 'reader: must not see the newsroom');
  expect(!!(await p.$('[aria-labelledby="staff-login-title"]')), 'reader: sees the sign-in dialog');
  await p.close();
}

await browser.close();
if (failures.length) {
  console.log(`Newsroom test FAILED:\n${failures.join('\n')}`);
  process.exit(1);
}
console.log('Newsroom test passed (admin at 1366 and 390, reporter, reader).');
