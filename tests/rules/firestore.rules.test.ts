import { describe, it, beforeAll, afterAll, beforeEach } from 'vitest';
import fs from 'fs';
import { rulesWithOwners } from '../../scripts/firestore-owners.mjs';
import { initializeTestEnvironment, assertSucceeds, assertFails, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, collectionGroup, getDocs, query, where, increment, serverTimestamp } from 'firebase/firestore';

let env: RulesTestEnvironment;

const user = (uid: string, email: string, verified = true) =>
  env.authenticatedContext(uid, { email, email_verified: verified }).firestore();
const anon = () => env.unauthenticatedContext().firestore();

// The test owner is written into the rules the same way `npm run deploy:firestore` writes OWNER_EMAILS.
const OWNER_EMAIL = process.env.TEST_OWNER_EMAIL || 'owner@example.com';
const OWNER = () => user('owner', OWNER_EMAIL);
const ADMIN = () => user('admin1', 'admin@example.com');
const EDITOR = () => user('ed1', 'editor@example.com');
const REPORTER = () => user('rep1', 'reporter@example.com');
const SUSPENDED = () => user('sus1', 'suspended@example.com');
const READER = () => user('reader1', 'reader@example.com');

const article = (over: Record<string, unknown> = {}) => ({
  id: 'a1',
  title: 'परीक्षण शीर्षक',
  summary: 'सार',
  content: '<p>सामग्री</p>',
  category: 'national',
  authorName: 'Reporter',
  authorUid: 'rep1',
  status: 'draft',
  viewsCount: 0,
  likesCount: 0,
  createdAt: '2026-11-05T00:00:00Z',
  ...over,
});

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-khabri-dost',
    firestore: { rules: rulesWithOwners(fs.readFileSync('firestore.rules', 'utf8'), [OWNER_EMAIL]), host: '127.0.0.1', port: 8085 },
  });
});
afterAll(async () => env?.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const staff = (email: string, role: string, status = 'active') =>
      setDoc(doc(db, 'staff', email), { email, name: email, role, status });
    await staff('admin@example.com', 'super_admin');
    await staff('editor@example.com', 'editor');
    await staff('reporter@example.com', 'reporter');
    await staff('suspended@example.com', 'editor', 'suspended');
    await setDoc(doc(db, 'articles', 'pub'), article({ id: 'pub', status: 'published', authorUid: 'ed1' }));
    await setDoc(doc(db, 'articles', 'draft'), article({ id: 'draft', status: 'draft', authorUid: 'ed1' }));
    await setDoc(doc(db, 'articles', 'mine'), article({ id: 'mine', status: 'draft', authorUid: 'rep1' }));
    await setDoc(doc(db, 'articles', 'nostatus'), { title: 'old', content: 'x', authorUid: 'ed1' });
  });
});

describe('articles', () => {
  it('public can read published only', async () => {
    await assertSucceeds(getDoc(doc(anon(), 'articles', 'pub')));
    await assertFails(getDoc(doc(anon(), 'articles', 'draft')));
    await assertFails(getDoc(doc(anon(), 'articles', 'nostatus')));
    await assertSucceeds(getDocs(query(collection(anon(), 'articles'), where('status', '==', 'published'))));
    await assertFails(getDocs(collection(anon(), 'articles')));
  });
  it('reporters read their own drafts, editors read everything', async () => {
    await assertSucceeds(getDoc(doc(REPORTER(), 'articles', 'mine')));
    await assertFails(getDoc(doc(REPORTER(), 'articles', 'draft')));
    await assertSucceeds(getDocs(query(collection(REPORTER(), 'articles'), where('authorUid', '==', 'rep1'))));
    await assertSucceeds(getDocs(collection(EDITOR(), 'articles')));
  });
  it('reporters may create drafts but not publish', async () => {
    await assertSucceeds(setDoc(doc(REPORTER(), 'articles', 'r1'), article({ id: 'r1' })));
    await assertSucceeds(setDoc(doc(REPORTER(), 'articles', 'r2'), article({ id: 'r2', status: 'pending_review' })));
    await assertFails(setDoc(doc(REPORTER(), 'articles', 'r3'), article({ id: 'r3', status: 'published' })));
    await assertFails(setDoc(doc(REPORTER(), 'articles', 'r4'), article({ id: 'r4', authorUid: 'someone-else' })));
    await assertFails(updateDoc(doc(REPORTER(), 'articles', 'mine'), { status: 'published' }));
  });
  it('editors publish; readers and suspended staff cannot write', async () => {
    await assertSucceeds(updateDoc(doc(EDITOR(), 'articles', 'draft'), { status: 'published' }));
    await assertFails(setDoc(doc(READER(), 'articles', 'x1'), article({ id: 'x1', authorUid: 'reader1' })));
    await assertFails(updateDoc(doc(SUSPENDED(), 'articles', 'draft'), { status: 'published' }));
  });
  it('unverified email gets no staff rights', async () => {
    const db = user('ed1', 'editor@example.com', false);
    await assertFails(updateDoc(doc(db, 'articles', 'draft'), { status: 'published' }));
  });
  it('view counter only +1 on published articles', async () => {
    await assertSucceeds(updateDoc(doc(anon(), 'articles', 'pub'), { viewsCount: increment(1) }));
    await assertFails(updateDoc(doc(anon(), 'articles', 'pub'), { viewsCount: 9999 }));
    await assertFails(updateDoc(doc(anon(), 'articles', 'draft'), { viewsCount: increment(1) }));
  });
  it('per-day and per-month views: +1 to the current India day of a published story, staff read', async () => {
    const t = new Date(Date.now() + 330 * 60_000);
    const day = t.getUTCFullYear() * 10000 + (t.getUTCMonth() + 1) * 100 + t.getUTCDate();
    const month = t.getUTCFullYear() * 100 + t.getUTCMonth() + 1;
    const ref = (db: ReturnType<typeof anon>, id: string, period = 'viewDays', key = day) => doc(db, 'articles', id, period, String(key));
    await assertSucceeds(setDoc(ref(anon(), 'pub'), { n: increment(1), key: day, articleId: 'pub' }, { merge: true }));
    await assertSucceeds(setDoc(ref(anon(), 'pub'), { n: increment(1), key: day, articleId: 'pub' }, { merge: true }));
    await assertSucceeds(setDoc(ref(anon(), 'pub', 'viewMonths', month), { n: increment(1), key: month, articleId: 'pub' }, { merge: true }));
    await assertFails(setDoc(ref(anon(), 'pub'), { n: 50, key: day, articleId: 'pub' }, { merge: true }));
    await assertFails(setDoc(ref(anon(), 'pub', 'viewDays', 20200101), { n: 1, key: 20200101, articleId: 'pub' }));
    await assertFails(setDoc(ref(anon(), 'draft'), { n: 1, key: day, articleId: 'draft' }));
    await assertFails(setDoc(ref(anon(), 'pub', 'notes', day), { n: 1, key: day, articleId: 'pub' }));
    await assertFails(getDoc(ref(anon(), 'pub')));
    await assertSucceeds(getDoc(ref(REPORTER(), 'pub')));
    await assertFails(getDocs(query(collectionGroup(anon(), 'viewDays'), where('key', '==', day))));
    await assertSucceeds(getDocs(query(collectionGroup(EDITOR(), 'viewDays'), where('key', '==', day))));
  });
  it('only administrators delete', async () => {
    await assertFails(deleteDoc(doc(EDITOR(), 'articles', 'pub')));
    await assertSucceeds(deleteDoc(doc(ADMIN(), 'articles', 'pub')));
    await assertSucceeds(deleteDoc(doc(OWNER(), 'articles', 'draft')));
  });
});

describe('editorial workflow', () => {
  it('editors move stories to trash and back; reporters cannot', async () => {
    await assertSucceeds(updateDoc(doc(EDITOR(), 'articles', 'pub'), { status: 'trash', trashedAt: '2026-12-06T00:00:00Z' }));
    await assertFails(getDoc(doc(anon(), 'articles', 'pub')));
    await assertSucceeds(updateDoc(doc(EDITOR(), 'articles', 'pub'), { status: 'draft' }));
    await assertFails(updateDoc(doc(REPORTER(), 'articles', 'mine'), { status: 'trash' }));
  });
  it('notes: editors and the writer only; never public, never edited', async () => {
    const note = (byUid: string) => ({ text: 'हेडलाइन छोटी करें', byName: 'Ed', byUid, at: serverTimestamp() });
    await assertSucceeds(setDoc(doc(EDITOR(), 'articles', 'mine', 'notes', 'n1'), note('ed1')));
    await assertSucceeds(getDocs(collection(REPORTER(), 'articles', 'mine', 'notes')));
    await assertSucceeds(setDoc(doc(REPORTER(), 'articles', 'mine', 'notes', 'n2'), note('rep1')));
    await assertFails(setDoc(doc(REPORTER(), 'articles', 'mine', 'notes', 'n3'), note('ed1')));
    await assertFails(getDocs(collection(REPORTER(), 'articles', 'draft', 'notes')));
    await assertFails(getDocs(collection(anon(), 'articles', 'pub', 'notes')));
    await assertFails(setDoc(doc(EDITOR(), 'articles', 'pub', 'notes', 'n4'), { ...note('ed1'), at: '2020-01-01' }));
    await assertFails(updateDoc(doc(EDITOR(), 'articles', 'mine', 'notes', 'n1'), { text: 'x' }));
  });
  it('edit markers: staff only, each writes their own', async () => {
    await assertSucceeds(setDoc(doc(EDITOR(), 'locks', 'pub'), { uid: 'ed1', name: 'Ed', at: serverTimestamp() }));
    await assertSucceeds(getDoc(doc(REPORTER(), 'locks', 'pub')));
    await assertFails(getDoc(doc(anon(), 'locks', 'pub')));
    await assertFails(setDoc(doc(REPORTER(), 'locks', 'pub'), { uid: 'ed1', name: 'Ed', at: serverTimestamp() }));
    await assertFails(deleteDoc(doc(REPORTER(), 'locks', 'pub')));
    await assertSucceeds(deleteDoc(doc(EDITOR(), 'locks', 'pub')));
    await assertFails(setDoc(doc(READER(), 'locks', 'x'), { uid: 'reader1', name: 'R', at: serverTimestamp() }));
  });
});

describe('activity log', () => {
  const entry = (byUid: string, action = 'published') => ({ action, target: 'ख़बर', targetId: 'pub', byUid, byName: 'X', at: serverTimestamp() });
  it('members log their own actions; only admins read; nobody edits or deletes', async () => {
    await assertSucceeds(setDoc(doc(REPORTER(), 'activity', 'a1'), entry('rep1', 'submitted')));
    await assertSucceeds(setDoc(doc(EDITOR(), 'activity', 'a2'), entry('ed1')));
    await assertFails(setDoc(doc(REPORTER(), 'activity', 'a3'), entry('ed1')));
    await assertFails(setDoc(doc(EDITOR(), 'activity', 'a4'), { ...entry('ed1'), at: '2020-01-01' }));
    await assertFails(setDoc(doc(EDITOR(), 'activity', 'a5'), entry('ed1', 'hacked')));
    await assertFails(setDoc(doc(READER(), 'activity', 'a6'), entry('reader1')));
    await assertFails(getDocs(collection(EDITOR(), 'activity')));
    await assertSucceeds(getDocs(collection(ADMIN(), 'activity')));
    await assertFails(updateDoc(doc(ADMIN(), 'activity', 'a2'), { action: 'edited' }));
    await assertFails(deleteDoc(doc(ADMIN(), 'activity', 'a2')));
  });
  it('accepts the settings backup actions', async () => {
    for (const a of ['settings_exported', 'settings_imported', 'settings_restored'])
      await assertSucceeds(setDoc(doc(ADMIN(), 'activity', a), { ...entry('admin1', a), targetId: '' }));
  });
});

describe('settings backups', () => {
  const backup = (over: Record<string, unknown> = {}) => ({
    reason: 'before import', parts: { themeOptions: { annOn: false } }, partNames: ['themeOptions'],
    revisions: { themeOptions: 1 }, byUid: 'admin1', byName: 'Admin', at: serverTimestamp(), ...over,
  });
  it('only admins save and read them; nobody changes or deletes one', async () => {
    await assertSucceeds(setDoc(doc(ADMIN(), 'settings_backups', 'b1'), backup()));
    await assertFails(setDoc(doc(EDITOR(), 'settings_backups', 'b2'), backup({ byUid: 'ed1' })));
    await assertFails(setDoc(doc(ADMIN(), 'settings_backups', 'b3'), backup({ byUid: 'ed1' })));
    await assertFails(setDoc(doc(ADMIN(), 'settings_backups', 'b4'), backup({ reason: 'whatever' })));
    await assertFails(setDoc(doc(ADMIN(), 'settings_backups', 'b5'), backup({ at: '2020-01-01' })));
    await assertFails(setDoc(doc(ADMIN(), 'settings_backups', 'b6'), backup({ extra: 1 })));
    await assertSucceeds(getDoc(doc(ADMIN(), 'settings_backups', 'b1')));
    await assertFails(getDoc(doc(EDITOR(), 'settings_backups', 'b1')));
    await assertFails(getDocs(collection(anon(), 'settings_backups')));
    await assertFails(updateDoc(doc(ADMIN(), 'settings_backups', 'b1'), { reason: 'manual' }));
    await assertFails(deleteDoc(doc(ADMIN(), 'settings_backups', 'b1')));
  });
});

describe('staff and users', () => {
  it('members read their own record; only admins list', async () => {
    await assertSucceeds(getDoc(doc(REPORTER(), 'staff', 'reporter@example.com')));
    await assertFails(getDoc(doc(REPORTER(), 'staff', 'editor@example.com')));
    await assertFails(getDocs(collection(EDITOR(), 'staff')));
    await assertSucceeds(getDocs(collection(ADMIN(), 'staff')));
  });
  it('admins invite staff; nobody escalates themselves', async () => {
    const rec = { email: 'new@example.com', name: 'New', role: 'reporter', status: 'active' };
    await assertSucceeds(setDoc(doc(ADMIN(), 'staff', 'new@example.com'), rec));
    await assertFails(setDoc(doc(EDITOR(), 'staff', 'new2@example.com'), { ...rec, email: 'new2@example.com' }));
    await assertFails(updateDoc(doc(REPORTER(), 'staff', 'reporter@example.com'), { role: 'super_admin' }));
    await assertFails(setDoc(doc(ADMIN(), 'staff', 'bad@example.com'), { ...rec })); // id/email mismatch
    await assertFails(setDoc(doc(ADMIN(), 'staff', 'pin@example.com'), { ...rec, email: 'pin@example.com', accessPin: '1234' }));
  });
  it('only owners create administrators', async () => {
    const rec = { email: 'boss@example.com', name: 'Boss', role: 'super_admin', status: 'active' };
    await assertFails(setDoc(doc(ADMIN(), 'staff', 'boss@example.com'), rec));
    await assertSucceeds(setDoc(doc(OWNER(), 'staff', 'boss@example.com'), rec));
  });
  it('user profiles are private and role cannot be self-set', async () => {
    await assertSucceeds(setDoc(doc(READER(), 'users', 'reader1'), { uid: 'reader1', role: 'reader' }));
    await assertFails(getDoc(doc(anon(), 'users', 'reader1')));
    await assertFails(updateDoc(doc(READER(), 'users', 'reader1'), { role: 'admin' }));
    await assertFails(setDoc(doc(READER(), 'users', 'reader2'), { uid: 'reader2' }));
  });
});

describe('settings, submissions, inquiries, subscribers', () => {
  it('settings are public-read, admin-write, and refuse API keys', async () => {
    await assertSucceeds(getDoc(doc(anon(), 'settings', 'portal_config')));
    await assertFails(setDoc(doc(EDITOR(), 'settings', 'portal_config'), { siteName: 'x' }));
    await assertSucceeds(setDoc(doc(ADMIN(), 'settings', 'portal_config'), { siteName: 'x' }));
    await assertFails(setDoc(doc(ADMIN(), 'settings', 'portal_config'), { geminiApiKey: 'AIza' }));
  });
  it('editors may change only the e-paper part of the settings', async () => {
    await assertSucceeds(setDoc(doc(ADMIN(), 'settings', 'portal_config'), { themeOptions: { annOn: false }, revisions: { themeOptions: 1 } }));
    const ed = doc(EDITOR(), 'settings', 'portal_config');
    await assertSucceeds(setDoc(ed, { epaperSettings: { editionsList: [] }, revisions: { themeOptions: 1, epaperSettings: 1 } }, { merge: true }));
    await assertFails(setDoc(ed, { themeOptions: { annOn: true } }, { merge: true }));
    // ...and only the e-paper revision number (bumping another part's number would block admins' saves).
    await assertFails(setDoc(ed, { revisions: { themeOptions: 9, epaperSettings: 2 } }, { merge: true }));
    await assertFails(setDoc(ed, { epaperSettings: {}, googleServices: { adsenseClientId: 'ca-pub-1234567890' } }, { merge: true }));
    await assertFails(setDoc(doc(REPORTER(), 'settings', 'portal_config'), { epaperSettings: {} }, { merge: true }));
    // Editors cannot create the document or touch other settings documents.
    await assertFails(setDoc(doc(EDITOR(), 'settings', 'other'), { epaperSettings: {} }));
  });
  it('anyone sends a valid news tip; only editors read them', async () => {
    const tip = {
      id: 'NEWS-2026-123456', title: 'सड़क पर गड्ढे', category: 'state', location: 'जालंधर', incidentDate: '2026-11-05',
      description: 'मुख्य सड़क पर बड़े गड्ढे हैं।', images: [], senderName: 'नागरिक', isAnonymous: false,
      submittedAt: '2026-11-05T00:00:00Z', status: 'pending',
    };
    await assertSucceeds(setDoc(doc(anon(), 'submissions', tip.id), tip));
    await assertFails(setDoc(doc(anon(), 'submissions', 'NEWS-2026-1'), { ...tip, id: 'NEWS-2026-1', status: 'published' }));
    await assertFails(setDoc(doc(anon(), 'submissions', 'NEWS-2026-2'), { ...tip, id: 'NEWS-2026-2', extra: 'x' }));
    await assertFails(getDoc(doc(anon(), 'submissions', tip.id)));
    await assertFails(getDoc(doc(REPORTER(), 'submissions', tip.id)));
    await assertSucceeds(getDoc(doc(EDITOR(), 'submissions', tip.id)));
  });
  it('contact form and newsletter accept only valid shapes', async () => {
    const inq = (id: string, over: Record<string, unknown> = {}) => ({
      id, name: 'A', email: 'a@b.co', subject: 'S', department: 'general', message: 'नमस्ते', submittedAt: 'x', status: 'new', ...over,
    });
    await assertSucceeds(setDoc(doc(anon(), 'inquiries', 'q1'), inq('q1')));
    await assertFails(setDoc(doc(anon(), 'inquiries', 'q3'), inq('q3', { adminNotes: 'forged' })));
    await assertFails(setDoc(doc(anon(), 'inquiries', 'q4'), inq('q4', { status: 'replied' })));
    await assertFails(setDoc(doc(anon(), 'inquiries', 'q5'), inq('other')));
    await assertFails(setDoc(doc(anon(), 'inquiries', 'q2'), inq('q2', { message: '' })));
    await assertFails(getDoc(doc(anon(), 'inquiries', 'q1')));
    await assertSucceeds(setDoc(doc(anon(), 'subscribers', 's1'), { id: 's1', email: 'a@b.co', status: 'active', source: 'footer', subscribedAt: 'x' }));
    await assertFails(setDoc(doc(anon(), 'subscribers', 's2'), { id: 's2', email: 'not-an-email', status: 'active' }));
    await assertFails(getDoc(doc(anon(), 'subscribers', 's1')));
    // Signing up again is not an overwrite.
    await assertFails(setDoc(doc(anon(), 'subscribers', 's1'), { id: 's1', email: 'x@b.co', status: 'active', source: 'footer', subscribedAt: 'x' }));
    await assertFails(setDoc(doc(anon(), 'subscribers', 's3'), { id: 's3', email: 'a@b.co', status: 'active', source: 'admin', subscribedAt: 'x' }));
  });
  it('live coverage is written by editors only', async () => {
    const blog = { id: 'l1', title: 'लाइव कवरेज', summary: '', category: 'national', isLive: true, startedAt: 'x', lastUpdatedAt: 'x', coverImage: '', keyHighlights: [], updates: [] };
    await assertFails(setDoc(doc(REPORTER(), 'live_blogs', 'l1'), blog));
    await assertFails(setDoc(doc(READER(), 'live_blogs', 'l1'), blog));
    await assertSucceeds(setDoc(doc(EDITOR(), 'live_blogs', 'l1'), blog));
    await assertFails(setDoc(doc(EDITOR(), 'live_blogs', 'l2'), { ...blog, id: 'l2', script: 'x' }));
    await assertSucceeds(getDoc(doc(anon(), 'live_blogs', 'l1')));
  });
  it('author profiles: public read, own profile for members, any for editors', async () => {
    const prof = (uid: string, over: Record<string, unknown> = {}) => ({ uid, name: 'राम कुमार', role: 'संवाददाता', bio: 'परिचय', expertise: ['राजनीति'], links: ['https://x.com/r'], ...over });
    await assertSucceeds(setDoc(doc(REPORTER(), 'authors', 'rep1'), prof('rep1')));
    await assertFails(setDoc(doc(REPORTER(), 'authors', 'ed1'), prof('ed1')));
    await assertFails(setDoc(doc(READER(), 'authors', 'reader1'), prof('reader1')));
    await assertSucceeds(setDoc(doc(EDITOR(), 'authors', 'rep1'), prof('rep1', { role: 'वरिष्ठ संवाददाता' })));
    await assertFails(setDoc(doc(REPORTER(), 'authors', 'rep1'), prof('rep1', { email: 'private@example.com' })));
    await assertFails(setDoc(doc(REPORTER(), 'authors', 'rep1'), prof('other')));
    await assertSucceeds(getDoc(doc(anon(), 'authors', 'rep1')));
  });
  it('readers cannot change likes or reactions', async () => {
    await assertFails(updateDoc(doc(READER(), 'articles', 'pub'), { likesCount: increment(1) }));
    await assertFails(updateDoc(doc(READER(), 'articles', 'pub'), { reactions: { like: 99999 } }));
  });
  it('poll votes: anyone adds exactly one vote; no resets or jumps', async () => {
    const ref = (db: ReturnType<typeof anon>) => doc(db, 'poll_votes', 'poll-1');
    await assertSucceeds(setDoc(ref(anon()), { a: increment(1) }, { merge: true }));
    await assertSucceeds(setDoc(ref(anon()), { b: increment(1) }, { merge: true }));
    await assertSucceeds(setDoc(ref(READER()), { a: increment(1) }, { merge: true }));
    await assertFails(updateDoc(ref(anon()), { a: increment(2) }));
    await assertFails(updateDoc(ref(anon()), { a: 0 }));
    await assertFails(updateDoc(ref(anon()), { a: increment(1), b: increment(1) }));
    await assertFails(updateDoc(ref(anon()), { e: 1 }));
    await assertFails(setDoc(doc(anon(), 'poll_votes', 'poll-2'), { a: 5 }));
    await assertFails(setDoc(doc(anon(), 'poll_votes', 'poll-3'), { a: 1, b: 1 }));
    await assertFails(deleteDoc(ref(anon())));
    await assertSucceeds(deleteDoc(ref(EDITOR())));
  });

  it('unknown collections are denied', async () => {
    await assertFails(getDoc(doc(anon(), 'test', 'x')));
    await assertFails(setDoc(doc(ADMIN(), 'random', 'x'), { a: 1 }));
  });
});
