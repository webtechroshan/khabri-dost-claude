// Imports published WordPress posts (exported to posts.json + media/) into this site's Firestore "articles".
// Writes with the Firebase CLI login (run `npx firebase login` first); never overwrites an existing article.
// Featured images are copied to <export>/upload/media/wp/ — put that folder's contents in UPLOAD_DIR/media/wp/ on the server.
//
//   node scripts/import-wordpress.mjs <exportDir> [--category politics]          (dry run: prints what it would write)
//   node scripts/import-wordpress.mjs <exportDir> [--category politics] --yes    (writes)
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--category');
const category = args.includes('--category') ? args[args.indexOf('--category') + 1] : 'politics';
const write = args.includes('--yes');
if (!dir) {
  console.error('Usage: node scripts/import-wordpress.mjs <exportDir> [--category <id>] [--yes]');
  process.exit(1);
}

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—' };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
    e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : NAMED[e.toLowerCase()] ?? m);
const text = (html) => decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const iso = (wpGmt) => new Date(`${wpGmt}Z`).toISOString();

const posts = JSON.parse(readFileSync(join(dir, 'posts.json'), 'utf8'));
mkdirSync(join(dir, 'upload/media/wp'), { recursive: true });

const docs = posts.map((p) => {
  let imageUrl = '';
  if (p.image?.file) {
    const name = `wp-${p.id}${extname(p.image.file).toLowerCase()}`;
    copyFileSync(join(dir, 'media', p.image.file), join(dir, 'upload/media/wp', name));
    imageUrl = `/uploads/media/wp/${name}`;
  }
  const labels = [...p.categories.filter((c) => c.slug !== 'breaking-news').map((c) => c.name), ...p.tags.map((t) => t.name)];
  return {
    id: `wp-${p.id}`,
    title: text(p.title),
    summary: text(p.excerpt).replace(/…$/, '').trim(),
    content: p.content,
    category,
    status: 'published',
    imageUrl,
    imageAltText: text(p.image?.alt || '') || text(p.title),
    imageCaption: text(p.image?.caption || ''),
    authorName: p.author || '',
    authorUid: 'wordpress-import',
    location: '',
    urlSlug: p.slug.slice(0, 80),
    tags: [...new Set(labels)],
    viewsCount: 0,
    likesCount: 0,
    createdAt: iso(p.dateGmt),
    publishedAt: iso(p.dateGmt),
    updatedAt: iso(p.modifiedGmt || p.dateGmt),
  };
});

const v = (x) =>
  typeof x === 'boolean' ? { booleanValue: x }
  : typeof x === 'number' ? { integerValue: String(x) }
  : Array.isArray(x) ? { arrayValue: { values: x.map(v) } }
  : { stringValue: String(x) };
const fields = (d) => Object.fromEntries(Object.entries(d).filter(([k]) => k !== 'id').map(([k, val]) => [k, v(val)]));

const cfg = JSON.parse(readFileSync('firebase-applet-config.json', 'utf8'));
const base = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${encodeURIComponent(cfg.firestoreDatabaseId || '(default)')}/documents`;
console.log(`${docs.length} posts → ${cfg.projectId} / ${cfg.firestoreDatabaseId || '(default)'} / articles (category "${category}")`);
for (const d of docs) console.log(`  ${d.id}  ${d.createdAt.slice(0, 10)}  ${d.imageUrl || '(no image)'}  ${d.title.slice(0, 50)}`);
if (!write) {
  console.log('Dry run. Add --yes to write.');
  process.exit(0);
}

const auth = createRequire(import.meta.url)('firebase-tools/lib/auth');
const account = auth.getGlobalDefaultAccount();
if (!account) {
  console.error('Not logged in: run `npx firebase login` first.');
  process.exit(1);
}
const { access_token: token } = await auth.getAccessToken(account.tokens.refresh_token, []);
let failed = 0;
for (const d of docs) {
  // currentDocument.exists=false: an article that is already there is left alone.
  const res = await fetch(`${base}/articles/${d.id}?currentDocument.exists=false`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: fields(d) }),
  });
  const body = res.ok ? '' : await res.text();
  if (res.ok) console.log(`  written  ${d.id}`);
  else if (/ALREADY_EXISTS|FAILED_PRECONDITION/.test(body)) console.log(`  skipped  ${d.id} (already there)`);
  else {
    failed++;
    console.error(`  FAILED   ${d.id}: ${res.status} ${body.slice(0, 200)}`);
  }
}
process.exit(failed ? 1 : 0);
