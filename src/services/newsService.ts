import {
  collection,
  collectionGroup,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  documentId,
  onSnapshot,
  increment,
  serverTimestamp,
  runTransaction,
  type Timestamp,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { istDayKey, istMonthKey } from '../utils/viewStats';
import {
  NewsArticle,
  NewsCategory,
  PortalSettings,
  ContactInquiry,
  MediaAsset,
  LiveBlogEvent,
  CitizenNewsSubmission,
  EditorialUser,
  SubscriberItem,
  AuthorProfile,
} from '../types/news';
import { staffDocId } from '../utils/roles';
import { nextRevisions, patchKeys, type Revisions } from '../utils/settingsSave';
import { mergeNewest } from '../utils/articleVisibility';
import {
  DEFAULT_PORTAL_SETTINGS,
} from '../data/portalDefaults';

const ARTICLES_COLLECTION = 'articles';
const SETTINGS_COLLECTION = 'settings';
const INQUIRIES_COLLECTION = 'inquiries';
const MEDIA_COLLECTION = 'media';
const LIVE_BLOGS_COLLECTION = 'live_blogs';
/** How many of the newest published articles a reader's browser loads. */
export const PUBLIC_ARTICLE_LIMIT = 60;

function sortAndFilterArticles(items: NewsArticle[], category: NewsCategory): NewsArticle[] {
  let list = items;
  if (category !== 'all') {
    list = list.filter(a => a.category === category);
  }
  // Sort descending by createdAt
  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Subscribe to real-time articles updates.
 */
export type ArticleScope = 'public' | 'all' | { authorUid: string };

/**
 * Subscribe to articles. Every query is shaped so Firestore rules can allow it:
 * - 'public': published articles only (what readers see)
 * - 'all': every article (editors and administrators)
 * - { authorUid }: one author's own articles (reporters)
 * Sample articles are used only in demo builds.
 */
export function subscribeToArticles(
  onArticles: (articles: NewsArticle[]) => void,
  scope: ArticleScope = 'public',
  onError?: (error: unknown) => void
) {
  const colRef = collection(db, ARTICLES_COLLECTION);
  // Readers get the newest published articles only (each document is a billed read).
  // Needs the composite index in firestore.indexes.json; until it is deployed we fall back to an
  // unordered query so the site keeps working.
  if (scope === 'public') return pollPublicArticles(onArticles, onError);
  // Staff: live listener (editors see changes from colleagues at once).
  const ordered =
    scope === 'all'
      ? // Each document is a billed read every time the newsroom opens; older articles are found through search.
        query(colRef, orderBy('createdAt', 'desc'), limit(200))
      : query(colRef, where('authorUid', '==', scope.authorUid), limit(200));
  const fallback = scope === 'all' ? query(colRef, limit(200)) : null;

  let unsub = () => {};
  const listen = (q: ReturnType<typeof query>, isFallback: boolean) => {
    unsub = onSnapshot(
      q,
      (snapshot) => {
        const items: NewsArticle[] = [];
        snapshot.forEach((docSnap) => {
          items.push({ ...(docSnap.data() as NewsArticle), id: docSnap.id });
        });
        const sorted = sortAndFilterArticles(items, 'all');
        onArticles(sorted);
      },
      (error: any) => {
        if (!isFallback && fallback && error?.code === 'failed-precondition') {
          listen(fallback, true);
          return;
        }
        onArticles([]);
        onError?.(error);
        console.warn('Articles could not be loaded:', error?.code || error);
      }
    );
  };
  listen(ordered, false);
  return () => unsub();
}

/** One article by id, for links to stories outside the newest list. Null if missing or not public. */
export async function fetchArticle(id: string): Promise<NewsArticle | null> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
  try {
    const snap = await getDoc(doc(db, ARTICLES_COLLECTION, id));
    return snap.exists() ? ({ ...(snap.data() as NewsArticle), id: snap.id }) : null;
  } catch {
    return null; // permission-denied = not published
  }
}

/** Every story, read 300 at a time (editors and administrators; for the stories backup). */
export async function fetchAllArticles(): Promise<NewsArticle[]> {
  const out: NewsArticle[] = [];
  const colRef = collection(db, ARTICLES_COLLECTION);
  for (let last: string | undefined; ; ) {
    const snap = await getDocs(query(colRef, orderBy(documentId()), ...(last ? [startAfter(last)] : []), limit(300)));
    snap.forEach((d) => out.push({ ...(d.data() as NewsArticle), id: d.id }));
    if (snap.size < 300) return out;
    last = snap.docs[snap.docs.length - 1].id;
  }
}

import { PUBLIC_REFRESH_MS } from './publicApi';
export { PUBLIC_REFRESH_MS };

/**
 * The newest published articles by publish date. Articles published before `publishedAt` existed
 * are found through `createdAt`; both lists are merged. A missing index falls back to an unordered read.
 */
export async function fetchPublicArticles(): Promise<NewsArticle[]> {
  const colRef = collection(db, ARTICLES_COLLECTION);
  const published = where('status', '==', 'published');
  const read = async (q: ReturnType<typeof query>) => {
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as NewsArticle), id: d.id }));
  };
  const lists: NewsArticle[][] = [];
  try {
    lists.push(await read(query(colRef, published, orderBy('publishedAt', 'desc'), limit(PUBLIC_ARTICLE_LIMIT))));
    // Only old articles (without publishedAt) need the second read; skip it when the first one is full.
    if (lists[0].length < PUBLIC_ARTICLE_LIMIT) lists.push(await read(query(colRef, published, orderBy('createdAt', 'desc'), limit(PUBLIC_ARTICLE_LIMIT))));
  } catch (e: any) {
    if (e?.code !== 'failed-precondition') throw e;
    lists.push(await read(query(colRef, published, limit(PUBLIC_ARTICLE_LIMIT * 3))));
  }
  return mergeNewest(lists, PUBLIC_ARTICLE_LIMIT);
}

/** Readers: read once, then again every few minutes while the page is visible (no per-change billing). */
function pollPublicArticles(onArticles: (a: NewsArticle[]) => void, onError?: (e: unknown) => void) {
  let stopped = false;
  let last = 0;
  const load = async () => {
    last = Date.now();
    try {
      const items = await fetchPublicArticles();
      if (!stopped) onArticles(items);
    } catch (e: any) {
      if (stopped) return;
      onArticles([]);
      onError?.(e);
      console.warn('Articles could not be loaded:', e?.code || e);
    }
  };
  const onVisible = () => {
    // A few seconds of slack: timers do not fire exactly on time.
    if (document.visibilityState === 'visible' && Date.now() - last >= PUBLIC_REFRESH_MS - 5000) load();
  };
  load();
  const timer = setInterval(onVisible, PUBLIC_REFRESH_MS);
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    stopped = true;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisible);
  };
}

const withoutUndefined = <T extends Record<string, unknown>>(o: T): T => {
  const copy = { ...o };
  for (const k of Object.keys(copy)) if (copy[k] === undefined) delete copy[k];
  return copy;
};

/**
 * Create a new article. Requires a signed-in newsroom member; the author is always the signed-in user
 * unless an editor sets a byline name. New articles default to `draft`.
 */
export async function publishArticle(data: Omit<NewsArticle, 'id' | 'viewsCount' | 'likesCount' | 'createdAt'>): Promise<NewsArticle> {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('Please sign in to the newsroom first.');
  const newId = 'art_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  const now = new Date().toISOString();
  const article: NewsArticle = withoutUndefined({
    ...data,
    status: data.status || 'draft',
    id: newId,
    authorUid: currentUser.uid,
    authorEmail: currentUser.email || '',
    authorName: data.authorName || currentUser.displayName || '',
    viewsCount: 0,
    likesCount: 0,
    createdAt: now,
    updatedAt: now,
  } as NewsArticle & Record<string, unknown>);

  try {
    await setDoc(doc(db, ARTICLES_COLLECTION, newId), article);
    return article;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${ARTICLES_COLLECTION}/${newId}`);
    throw error;
  }
}

/**
 * Update an existing article.
 */
export async function updateArticle(articleId: string, updates: Partial<NewsArticle>): Promise<void> {
  const { id: _id, viewsCount: _v, likesCount: _l, ...rest } = updates;
  try {
    await updateDoc(doc(db, ARTICLES_COLLECTION, articleId), {
      ...withoutUndefined(rest as Record<string, unknown>),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${ARTICLES_COLLECTION}/${articleId}`);
    throw error;
  }
}

/** Change only a story's tags (tag clean-up is not an edit: "Updated on" stays as it was). */
export async function updateArticleTags(articleId: string, tags: string[]): Promise<void> {
  await updateDoc(doc(db, ARTICLES_COLLECTION, articleId), { tags });
}

/**
 * Delete an article.
 */
export async function deleteArticle(articleId: string): Promise<void> {
  try {
    const docRef = doc(db, ARTICLES_COLLECTION, articleId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${ARTICLES_COLLECTION}/${articleId}`);
    throw error;
  }
}

/**
 * Increment views count for an article.
 */
export async function incrementArticleViews(articleId: string, currentViews: number = 0): Promise<void> {
  try {
    const docRef = doc(db, ARTICLES_COLLECTION, articleId);
    await updateDoc(docRef, { viewsCount: increment(1) });
  } catch (error) {
    // Silently ignore or report error
    console.warn('Could not increment view count', error);
  }
  // Per-day and per-month counts for Dashboard → Most read (rules allow exactly +1 to the current India day/month).
  const day = istDayKey();
  const month = istMonthKey();
  await Promise.all(
    ([['viewDays', day], ['viewMonths', month]] as const).map(([period, key]) =>
      setDoc(doc(db, ARTICLES_COLLECTION, articleId, period, String(key)), { n: increment(1), key, articleId }, { merge: true }).catch(() => undefined)
    )
  );
}

/** Most-read stories for one day or month key: [{ articleId, n }], biggest first. Staff only. */
export async function fetchViewRanks(period: 'viewDays' | 'viewMonths', key: number, max = 100): Promise<Array<{ articleId: string; n: number }>> {
  const snap = await getDocs(query(collectionGroup(db, period), where('key', '==', key), orderBy('n', 'desc'), limit(max)));
  return snap.docs.map((d) => ({ articleId: String(d.get('articleId') || ''), n: Number(d.get('n')) || 0 }));
}

/**
 * Fetch portal settings from Firestore with local fallback.
 */
export async function fetchPortalSettings(): Promise<PortalSettings> {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, 'portal_config');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as PortalSettings;
      return {
        ...DEFAULT_PORTAL_SETTINGS,
        ...data,
      };
    }
  } catch (err) {
    console.warn('Could not fetch portal settings from Firestore, using local fallback:', err);
  }

  try {
    const saved = localStorage.getItem('kd_portal_settings');
    if (saved) {
      return {
        ...DEFAULT_PORTAL_SETTINGS,
        ...JSON.parse(saved),
      };
    }
  } catch {}

  return DEFAULT_PORTAL_SETTINGS;
}

/**
 * Real-time listener for portal settings changes across all readers.
 */
export function subscribeToPortalSettings(
  onSettings: (settings: PortalSettings) => void
) {
  const docRef = doc(db, SETTINGS_COLLECTION, 'portal_config');
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() as PortalSettings;
        const merged: PortalSettings = {
          ...DEFAULT_PORTAL_SETTINGS,
          ...data,
        };
        try {
          localStorage.setItem('kd_portal_settings', JSON.stringify(merged));
        } catch {}
        onSettings(merged);
      }
    },
    (err) => {
      console.warn('Portal settings subscription error:', err);
    }
  );
}

/**
 * Save some parts of the settings (each part replaces the stored one; other parts are untouched).
 * `base` = the revisions the screen opened with: if someone saved one of these parts since, nothing is
 * written and SettingsConflict is thrown. Resolves to the new revisions.
 */
export async function patchPortalSettings(patch: Record<string, unknown>, base?: Revisions): Promise<Revisions> {
  const keys = patchKeys(patch);
  if (!keys.length) return {};
  const ref = doc(db, SETTINGS_COLLECTION, 'portal_config');
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const revisions = nextRevisions(snap.data()?.revisions, keys, base);
    const data: Record<string, unknown> = { revisions };
    for (const k of keys) data[k] = patch[k];
    tx.set(ref, data, { mergeFields: [...keys, 'revisions'] });
    return revisions;
  });
}

/**
 * Submit contact inquiry to Firestore.
 */
export async function submitContactInquiry(
  inquiry: Omit<ContactInquiry, 'id' | 'submittedAt' | 'status'>
): Promise<ContactInquiry> {
  const newId = `inq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  // Firestore rejects undefined fields; drop empty optional ones (phone, sourceUrl).
  const item = Object.fromEntries(
    Object.entries({ ...inquiry, id: newId, submittedAt: new Date().toISOString(), status: 'new' }).filter(([, v]) => v !== undefined)
  ) as unknown as ContactInquiry;
  // Throws if not saved, so the form can tell the reader.
  await setDoc(doc(db, INQUIRIES_COLLECTION, newId), item);
  return item;
}

/**
 * Subscribe to contact inquiries for administrators.
 */
export function subscribeToContactInquiries(
  onInquiries: (inquiries: ContactInquiry[]) => void
) {
  const colRef = collection(db, INQUIRIES_COLLECTION);
  const q = query(colRef, orderBy('submittedAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ContactInquiry[] = [];
      snapshot.forEach((docSnap) => {
        items.push(docSnap.data() as ContactInquiry);
      });
      onInquiries(items);
    },
    (err) => {
      console.warn('Inquiries subscription error (falling back to local):', err);
    }
  );
}

/**
 * Ensure portal settings document exists in Firestore.
 */
export async function seedPortalSettingsIfEmpty(): Promise<void> {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, 'portal_config');
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      await setDoc(docRef, DEFAULT_PORTAL_SETTINGS);
    }
  } catch (error) {
    // Non-admin or offline, safe to skip
  }
}

/**
 * Update contact inquiry status and optional admin notes.
 */
export async function updateContactInquiryStatus(
  inquiryId: string,
  status: ContactInquiry['status'],
  adminNotes?: string
): Promise<void> {
  const updatePayload: Record<string, any> = { status };
  if (adminNotes !== undefined) {
    updatePayload.adminNotes = adminNotes;
  }


  try {
    const docRef = doc(db, INQUIRIES_COLLECTION, inquiryId);
    await updateDoc(docRef, updatePayload);
  } catch (err) {
    console.warn('Updated inquiry status locally:', err);
  }
}

/**
 * Delete contact inquiry from Firestore and local cache.
 */
export async function deleteContactInquiry(inquiryId: string): Promise<void> {

  try {
    const docRef = doc(db, INQUIRIES_COLLECTION, inquiryId);
    await deleteDoc(docRef);
  } catch (err) {
    console.warn('Could not delete inquiry from Firestore:', err);
  }
}

/**
 * -------------------------------------------------------------
 * MEDIA LIBRARY CLOUD PERSISTENCE (ISSUE-03)
 * -------------------------------------------------------------
 */

/**
 * Subscribe to real-time media assets from Firestore /media collection.
 */
export function subscribeMediaAssets(
  callback: (assets: MediaAsset[]) => void
): () => void {
  const colRef = collection(db, MEDIA_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const remote = snapshot.docs.map((docSnap) => ({
          ...(docSnap.data() as MediaAsset),
          id: docSnap.id,
        }));
        // Sort newest first
        remote.sort(
          (a, b) =>
            new Date(b.uploadedAt || 0).getTime() - new Date(a.uploadedAt || 0).getTime()
        );
        try {
          localStorage.setItem('kd_media_assets', JSON.stringify(remote));
        } catch {}
        callback(remote);
      } else {
        // Fall back to local or initial assets
        try {
          const saved = localStorage.getItem('kd_media_assets');
          if (saved) {
            callback(JSON.parse(saved));
            return;
          }
        } catch {}
        callback([]);
      }
    },
    (err) => {
      console.warn('Media subscription error (falling back to cache):', err);
      try {
        const saved = localStorage.getItem('kd_media_assets');
        if (saved) {
          callback(JSON.parse(saved));
          return;
        }
      } catch {}
      callback([]);
    }
  );
}

/**
 * Save new media asset to Firestore /media and update local storage.
 */
export async function saveMediaAsset(media: MediaAsset): Promise<void> {
  try {
    const saved = localStorage.getItem('kd_media_assets');
    const list: MediaAsset[] = saved ? JSON.parse(saved) : [];
    const updated = [media, ...list.filter((m) => m.id !== media.id)];
    localStorage.setItem('kd_media_assets', JSON.stringify(updated));
  } catch {}

  try {
    const docRef = doc(db, MEDIA_COLLECTION, media.id);
    await setDoc(docRef, media);
  } catch (err) {
    console.warn('Saved media locally, Firestore sync pending:', err);
  }
}

/**
 * Update media asset metadata (Alt text, SEO title, caption, keywords).
 */
export async function updateMediaAssetRecord(
  mediaUpdate: Partial<MediaAsset> & { id: string }
): Promise<void> {
  try {
    const saved = localStorage.getItem('kd_media_assets');
    if (saved) {
      const list: MediaAsset[] = JSON.parse(saved);
      const updated = list.map((m) =>
        m.id === mediaUpdate.id ? { ...m, ...mediaUpdate } : m
      );
      localStorage.setItem('kd_media_assets', JSON.stringify(updated));
    }
  } catch {}

  try {
    const docRef = doc(db, MEDIA_COLLECTION, mediaUpdate.id);
    await updateDoc(docRef, mediaUpdate as any);
  } catch (err) {
    console.warn('Updated media locally, Firestore sync pending:', err);
  }
}

/**
 * Delete media asset from Firestore and local cache.
 */
export async function deleteMediaAssetRecord(mediaId: string): Promise<void> {
  try {
    const saved = localStorage.getItem('kd_media_assets');
    if (saved) {
      const list: MediaAsset[] = JSON.parse(saved);
      const updated = list.filter((m) => m.id !== mediaId);
      localStorage.setItem('kd_media_assets', JSON.stringify(updated));
    }
  } catch {}

  try {
    const docRef = doc(db, MEDIA_COLLECTION, mediaId);
    await deleteDoc(docRef);
  } catch (err) {
    console.warn('Deleted media locally, Firestore sync pending:', err);
  }
}

/**
 * -------------------------------------------------------------
 * LIVE BLOGS & BREAKING COVERAGE CLOUD PERSISTENCE
 * -------------------------------------------------------------
 */

/**
 * Subscribe to real-time live blogs from Firestore /live_blogs collection.
 */
/** One-time read of the newest live blogs (pages other than /live). */
export async function fetchLiveBlogs(): Promise<LiveBlogEvent[]> {
  const snap = await getDocs(query(collection(db, LIVE_BLOGS_COLLECTION), limit(20)));
  return snap.docs
    .map((d) => ({ ...(d.data() as LiveBlogEvent), id: d.id }))
    .sort((a, b) => Date.parse(b.lastUpdatedAt || b.startedAt || '0') - Date.parse(a.lastUpdatedAt || a.startedAt || '0'));
}

export function subscribeLiveBlogs(
  callback: (blogs: LiveBlogEvent[]) => void
): () => void {
  const colRef = collection(db, LIVE_BLOGS_COLLECTION);
  return onSnapshot(
    query(colRef, limit(20)),
    (snapshot) => {
      if (!snapshot.empty) {
        const remote = snapshot.docs.map((docSnap) => ({
          ...(docSnap.data() as LiveBlogEvent),
          id: docSnap.id,
        }));
        remote.sort(
          (a, b) =>
            new Date(b.lastUpdatedAt || b.startedAt || 0).getTime() -
            new Date(a.lastUpdatedAt || a.startedAt || 0).getTime()
        );
        try {
          localStorage.setItem('kd_live_blogs', JSON.stringify(remote));
        } catch {}
        callback(remote);
      } else {
        try {
          const saved = localStorage.getItem('kd_live_blogs');
          if (saved) {
            callback(JSON.parse(saved));
            return;
          }
        } catch {}
        callback([]);
      }
    },
    (err) => {
      console.warn('Live blogs subscription error (falling back to cache):', err);
      try {
        const saved = localStorage.getItem('kd_live_blogs');
        if (saved) {
          callback(JSON.parse(saved));
          return;
        }
      } catch {}
      callback([]);
    }
  );
}

/**
 * Save new live blog event to Firestore.
 */
export async function saveLiveBlogRecord(blog: LiveBlogEvent): Promise<void> {
  // Firestore rejects undefined fields; the error reaches the newsroom so nothing looks saved when it is not.
  await setDoc(doc(db, LIVE_BLOGS_COLLECTION, blog.id), JSON.parse(JSON.stringify(blog)));
}

export async function updateLiveBlogRecord(blog: LiveBlogEvent): Promise<void> {
  await setDoc(doc(db, LIVE_BLOGS_COLLECTION, blog.id), JSON.parse(JSON.stringify(blog)));
}

export async function deleteLiveBlogRecord(blogId: string): Promise<void> {
  await deleteDoc(doc(db, LIVE_BLOGS_COLLECTION, blogId));
}

/**
 * -------------------------------------------------------------
 * AUTOMATED SCHEDULED PUBLISHING PROCESSOR
 * -------------------------------------------------------------
 * Promotes articles with status: 'scheduled' to status: 'published'
 * when their scheduled release timestamp arrives.
 */
export async function checkAndPublishScheduledArticles(
  articles: NewsArticle[]
): Promise<{ updatedArticles: NewsArticle[]; publishedCount: number }> {
  const now = Date.now();
  const toPublish = articles.filter(
    (a) =>
      a.status === 'scheduled' &&
      a.scheduledFor &&
      new Date(a.scheduledFor).getTime() <= now
  );

  if (toPublish.length === 0) {
    return { updatedArticles: articles, publishedCount: 0 };
  }

  const updatedArticles = articles.map((a) => {
    if (
      a.status === 'scheduled' &&
      a.scheduledFor &&
      new Date(a.scheduledFor).getTime() <= now
    ) {
      return {
        ...a,
        status: 'published' as const,
        publishedAt: a.scheduledFor,
        updatedAt: new Date().toISOString(),
      };
    }
    return a;
  });

  // Promote in Firestore in parallel
  await Promise.allSettled(
    toPublish.map(async (article) => {
      try {
        const articleRef = doc(db, ARTICLES_COLLECTION, article.id);
        await updateDoc(articleRef, {
          status: 'published',
          publishedAt: article.scheduledFor || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        console.warn(`Could not promote scheduled article ${article.id}:`, err);
      }
    })
  );

  return { updatedArticles, publishedCount: toPublish.length };
}

/* ------------------------------------------------------------------
 * Newsroom staff (Users & roles). Document id = lower-cased email.
 * Only administrators can list or change these records (firestore.rules).
 * ------------------------------------------------------------------ */
const STAFF_COLLECTION = 'staff';

export function subscribeStaff(onStaff: (users: EditorialUser[]) => void, onError?: (e: unknown) => void) {
  return onSnapshot(
    collection(db, STAFF_COLLECTION),
    (snap) => {
      const items: EditorialUser[] = [];
      snap.forEach((d) => items.push({ ...(d.data() as EditorialUser), id: d.id }));
      onStaff(items.sort((a, b) => (a.name || '').localeCompare(b.name || '')));
    },
    (error) => {
      onStaff([]);
      onError?.(error);
    }
  );
}

/** Create or update a staff record. Strips fields that must never be stored (PINs, photos as data URLs). */
export async function saveStaffMember(user: Partial<EditorialUser> & { email: string }): Promise<string> {
  const id = staffDocId(user.email);
  const { accessPin: _pin, id: _id, ...rest } = user as EditorialUser;
  const record: Record<string, unknown> = {
    ...rest,
    email: id,
    updatedAt: new Date().toISOString(),
  };
  if (typeof record.photoURL === 'string' && (record.photoURL as string).startsWith('data:')) delete record.photoURL;
  for (const k of Object.keys(record)) if (record[k] === undefined) delete record[k];
  await setDoc(doc(db, STAFF_COLLECTION, id), record, { merge: true });
  return id;
}

export async function deleteStaffMember(id: string): Promise<void> {
  await deleteDoc(doc(db, STAFF_COLLECTION, id));
}

/* ------------------------------------------------------------------
 * Reader news submissions (public create, validated by rules; editors read).
 * ------------------------------------------------------------------ */
const SUBMISSIONS_COLLECTION = 'submissions';

export async function submitCitizenNews(sub: CitizenNewsSubmission): Promise<void> {
  const record: Record<string, unknown> = { ...sub, status: 'pending' };
  for (const k of Object.keys(record)) if (record[k] === undefined) delete record[k];
  await setDoc(doc(db, SUBMISSIONS_COLLECTION, sub.id), record);
}

export function subscribeSubmissions(onItems: (items: CitizenNewsSubmission[]) => void) {
  return onSnapshot(
    collection(db, SUBMISSIONS_COLLECTION),
    (snap) => {
      const items: CitizenNewsSubmission[] = [];
      snap.forEach((d) => items.push({ ...(d.data() as CitizenNewsSubmission), id: d.id }));
      onItems(items.sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || '')));
    },
    () => onItems([])
  );
}

export async function fetchSubmissions(): Promise<CitizenNewsSubmission[]> {
  const snap = await getDocs(query(collection(db, SUBMISSIONS_COLLECTION), limit(500)));
  const items: CitizenNewsSubmission[] = [];
  snap.forEach((d) => items.push({ ...(d.data() as CitizenNewsSubmission), id: d.id }));
  return items.sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
}

export async function updateSubmission(id: string, patch: Partial<CitizenNewsSubmission>): Promise<void> {
  const clean: Record<string, unknown> = { ...patch };
  for (const k of Object.keys(clean)) if (clean[k] === undefined) delete clean[k];
  await updateDoc(doc(db, SUBMISSIONS_COLLECTION, id), clean);
}

export async function deleteSubmission(id: string): Promise<void> {
  await deleteDoc(doc(db, SUBMISSIONS_COLLECTION, id));
}

/* Newsletter subscribers (administrators only). */
export function subscribeSubscribersFirestore(onItems: (items: SubscriberItem[]) => void) {
  return onSnapshot(
    query(collection(db, 'subscribers'), limit(2000)),
    (snap) => {
      const items: SubscriberItem[] = [];
      snap.forEach((d) => items.push({ ...(d.data() as SubscriberItem), id: d.id }));
      onItems(items.sort((a, b) => (b.subscribedAt || '').localeCompare(a.subscribedAt || '')));
    },
    () => onItems([])
  );
}

/** Firestore id for a subscriber: a hash of the lower-cased email, so one address is stored once. */
export async function subscriberIdFor(email: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email.trim().toLowerCase())));
  return 'sub_' + Array.from(bytes.slice(0, 20), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Newsletter sign-up from the public site. Rules allow create only, so signing up twice is a
 * permission error on the existing record; that counts as success (the address is already saved).
 */
export async function addSubscriber(email: string, source: SubscriberItem['source']): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const id = await subscriberIdFor(normalized);
  const item = { id, email: normalized, status: 'active', source, subscribedAt: new Date().toISOString() };
  try {
    await setDoc(doc(db, 'subscribers', id), item);
  } catch (e: any) {
    if (e?.code === 'permission-denied') {
      // Already subscribed (create-only), or rejected by validation; the form validated the address first.
      return;
    }
    throw e;
  }
}

/* Public author profiles (`authors/{uid}`). */
export async function fetchAuthorProfile(uid: string): Promise<AuthorProfile | null> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid || '')) return null;
  try {
    const snap = await getDoc(doc(db, 'authors', uid));
    return snap.exists() ? ({ ...(snap.data() as AuthorProfile), uid: snap.id }) : null;
  } catch {
    return null;
  }
}

/** All public profiles for the team page (small collection; one read per profile). */
export async function fetchAuthorProfiles(): Promise<AuthorProfile[]> {
  const snap = await getDocs(query(collection(db, 'authors'), limit(200)));
  return snap.docs
    .map((d) => ({ ...(d.data() as AuthorProfile), uid: d.id }))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name, 'hi'));
}

/** Save a profile; empty optional fields are dropped (the rules accept only known fields). */
export async function saveAuthorProfile(p: AuthorProfile): Promise<void> {
  const clean: Record<string, unknown> = { ...p, updatedAt: new Date().toISOString() };
  for (const k of Object.keys(clean)) {
    const v = clean[k];
    if (v === undefined || v === '' || (Array.isArray(v) && v.length === 0)) delete clean[k];
  }
  await setDoc(doc(db, 'authors', p.uid), clean);
}

// ---------- Editorial workflow: internal notes and "someone has this open" markers ----------

export interface EditorNote {
  id: string;
  text: string;
  byName: string;
  byUid: string;
  /** Milliseconds; 0 while the server time is pending. */
  at: number;
}

const ms = (t: unknown) => ((t as Timestamp | null)?.toMillis?.() ?? 0);

/** Notes on one story, oldest first. Only editors and the story's writer can read them (rules). */
export function subscribeNotes(articleId: string, onNotes: (n: EditorNote[]) => void, onError?: (e: unknown) => void) {
  return onSnapshot(
    collection(db, ARTICLES_COLLECTION, articleId, 'notes'),
    (snap) =>
      onNotes(
        snap.docs
          .map((d) => ({ id: d.id, text: d.data().text, byName: d.data().byName, byUid: d.data().byUid, at: ms(d.data().at) || Date.now() }))
          .sort((a, b) => a.at - b.at)
      ),
    onError
  );
}

export async function addNote(articleId: string, text: string, by: { uid: string; name: string }): Promise<void> {
  const id = `n_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(doc(db, ARTICLES_COLLECTION, articleId, 'notes', id), {
    text: text.trim().slice(0, 1000),
    byName: by.name.slice(0, 120),
    byUid: by.uid,
    at: serverTimestamp(),
  });
}

export interface EditMarker {
  uid: string;
  name: string;
  at: number;
}

export function subscribeEditMarker(articleId: string, onMarker: (m: EditMarker | null) => void) {
  return onSnapshot(
    doc(db, 'locks', articleId),
    (d) => onMarker(d.exists() ? { uid: d.data().uid, name: d.data().name, at: ms(d.data().at) } : null),
    () => onMarker(null)
  );
}

export const writeEditMarker = (articleId: string, by: { uid: string; name: string }) =>
  setDoc(doc(db, 'locks', articleId), { uid: by.uid, name: by.name.slice(0, 120), at: serverTimestamp() });

export const clearEditMarker = (articleId: string) => deleteDoc(doc(db, 'locks', articleId));

/* Activity log (`activity`): written by the newsroom for the member's own actions, read by administrators. */
export interface ActivityEntry {
  id: string;
  action: string;
  target: string;
  targetId: string;
  byUid: string;
  byName: string;
  at: number;
}

export interface SettingsBackup {
  id: string;
  reason: 'before import' | 'before restore' | 'manual';
  parts: Record<string, unknown>;
  partNames: string[];
  revisions: Record<string, number>;
  byName: string;
  at: number;
}

/** Keep a copy of some settings parts (Settings › Backup & move). Resolves to the backup id. */
export async function createSettingsBackup(
  b: Pick<SettingsBackup, 'reason' | 'parts' | 'revisions'>,
  by: { uid: string; name: string }
): Promise<string> {
  const id = `b_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(doc(db, 'settings_backups', id), {
    reason: b.reason,
    parts: b.parts,
    partNames: Object.keys(b.parts),
    revisions: b.revisions || {},
    byUid: by.uid,
    byName: by.name.slice(0, 120),
    at: serverTimestamp(),
  });
  return id;
}

export async function listSettingsBackups(n = 15): Promise<SettingsBackup[]> {
  const snap = await getDocs(query(collection(db, 'settings_backups'), orderBy('at', 'desc'), limit(n)));
  return snap.docs.map((d) => {
    const x = d.data();
    return { id: d.id, reason: x.reason, parts: x.parts || {}, partNames: x.partNames || [], revisions: x.revisions || {}, byName: x.byName || '', at: ms(x.at) || 0 };
  });
}

/** Fire and forget: a missing log line must never block the work itself. */
export function logActivity(action: string, by: { uid: string; name: string }, target = '', targetId = ''): void {
  const id = `a_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  setDoc(doc(db, 'activity', id), {
    action,
    target: target.slice(0, 300),
    targetId: targetId.slice(0, 128),
    byUid: by.uid,
    byName: by.name.slice(0, 120),
    at: serverTimestamp(),
  }).catch(() => undefined);
}

export function subscribeActivity(onEntries: (e: ActivityEntry[]) => void, onError?: (e: unknown) => void) {
  return onSnapshot(
    query(collection(db, 'activity'), orderBy('at', 'desc'), limit(300)),
    (snap) =>
      onEntries(
        snap.docs.map((d) => {
          const x = d.data();
          return { id: d.id, action: x.action, target: x.target || '', targetId: x.targetId || '', byUid: x.byUid, byName: x.byName, at: ms(x.at) || Date.now() };
        })
      ),
    onError
  );
}
