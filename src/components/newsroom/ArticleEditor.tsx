import { subcategoriesOf, storyCategories } from '../../utils/subcategories';
import { discoverChecks } from '../../utils/discover';
import { profileGaps } from './ProfileScreen';
import { fetchAuthorProfile } from '../../services/newsService';
import type { MediaAsset } from '../../types/news';
import { videoSource } from '../site/Media';
import { uploadImage } from '../../utils/imageUpload';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNewsroom, PageHead, Field, StatusPill, fmtDate, STATUS_LABELS } from './context';
import { categoryLabel } from '../site/format';
import { htmlToText } from '../../utils/sanitizeHtml';
import { focusChecks, slugify, SLUG_MAX } from '../../utils/articleSeo';
import { ImageField } from './ImageField';
import type { NewsArticle, NewsCategory } from '../../types/news';
import type { ScreenId } from './NewsroomApp';
import { authFetch } from '../../utils/authFetch';

import { BodyEditor } from './BodyEditor';
import { NotesPanel, useEditMarker } from './Workflow';

const MAX_GALLERY = 12;
const MAX_RELATED = 6;

type Draft = Partial<NewsArticle> & { title: string; content: string; summary: string; category: NewsCategory };

const blank = (name: string): Draft => ({
  title: '',
  subtitle: '',
  summary: '',
  content: '',
  category: 'national' as NewsCategory,
  tags: [],
  location: '',
  imageUrl: '',
  imageAltText: '',
  imageCaption: '',
  imageCredit: '',
  authorName: name,
  authorRole: '',
  authorBio: '',
  highlights: [],
  seoTitle: '',
  seoDescription: '',
  sourceAttribution: '',
  isBreaking: false,
  isTopStory: false,
  status: 'draft',
  corrections: [],
});

const words = (html: string) => htmlToText(html).split(/\s+/).filter(Boolean).length;
const MAX_REVISIONS = 10;

/** The one article editor. Reporters write and submit; editors publish, schedule and archive. */
export const ArticleEditor: React.FC<{ articleId?: string; go: (s: ScreenId, arg?: string) => void }> = ({ articleId, go }) => {
  const { articles, saveArticle, me, media, addMedia, viewArticle, notify, setUnsaved } = useNewsroom();
  const existing = articleId ? articles.find((a) => a.id === articleId) : undefined;
  const [d, setD] = useState<Draft>(() => (existing ? ({ ...blank(me.name), ...existing } as Draft) : blank(me.name)));
  const [id, setId] = useState<string | undefined>(existing?.id);
  const [tagText, setTagText] = useState((existing?.tags || []).join(', '));
  const [pointsText, setPointsText] = useState((existing?.highlights || []).join('\n'));
  const [scheduleAt, setScheduleAt] = useState(existing?.scheduledFor ? existing.scheduledFor.slice(0, 16) : '');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [correction, setCorrection] = useState('');
  const loadedFor = useRef(articleId);
  const [ai, setAi] = useState<{ title?: string; desc?: string; tags?: string[]; source?: string } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imgSource, setImgSource] = useState<'upload' | 'library' | 'link'>('upload');
  const [imgQuery, setImgQuery] = useState('');
  const [galleryQuery, setGalleryQuery] = useState('');
  const [relQuery, setRelQuery] = useState('');
  const [catQuery, setCatQuery] = useState('');
  /** Upload a lead image (resized in the browser) and add it to the media library. */
  const uploadLead = async (file: File) => {
    setUploading(true);
    try {
      const up = await uploadImage(file);
      set('imageUrl', up.url);
      set('imageSrcset', up.srcset);
      addMedia({ title: file.name.replace(/\.[a-z0-9]+$/i, ''), url: up.url, srcset: up.srcset, dimensions: `${up.width}×${up.height}`, type: 'image', uploadedBy: me.name } as Omit<MediaAsset, 'id' | 'uploadedAt'>);
      notify('Image uploaded. Add alt text and a credit.');
    } catch (e: any) {
      notify(e?.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };
  const [schedulerOn, setSchedulerOn] = useState<boolean | null>(null);
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((j) => setSchedulerOn(j.scheduler === 'on'))
      .catch(() => setSchedulerOn(false));
  }, []);

  /** Ask the server for SEO suggestions; the editor decides what to use. */
  const suggest = async () => {
    setAiBusy(true);
    try {
      const res = await authFetch('/api/ai/generate-seo-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: d.title, content: htmlToText(d.content).slice(0, 6000), category: d.category }),
      });
      const json = await res.json();
      if (!res.ok || !json.data) throw new Error(json.error || String(res.status));
      setAi({ title: json.data.metaTitle, desc: json.data.metaDescription, tags: json.data.tags, source: json.source });
    } catch (e: any) {
      notify(`AI suggestions are not available: ${e?.message || 'error'}`, 'error');
    } finally {
      setAiBusy(false);
    }
  };

  // If the article arrives after the editor opened (live data), load it once.
  useEffect(() => {
    if (existing && loadedFor.current === articleId && !dirty && d.title === '' && existing.title) {
      setD({ ...blank(me.name), ...existing } as Draft);
      setTagText((existing.tags || []).join(', '));
      setPointsText((existing.highlights || []).join('\n'));
    }
  }, [existing]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setUnsaved(dirty);
  }, [dirty, setUnsaved]);
  useEffect(() => () => setUnsaved(false), [setUnsaved]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setD((p) => ({ ...p, [k]: v }));
    setDirty(true);
  };

  const mine = !existing || existing.authorUid === me.uid;
  const locked = !me.isEditor && existing && !(mine && (!existing.status || existing.status === 'draft' || existing.status === 'pending_review'));
  const otherOpen = useEditMarker(locked ? undefined : id, me);
  const bodyWords = useMemo(() => words(d.content), [d.content]);
  const metaTitle = (d.seoTitle || d.title).trim();
  const metaDesc = (d.seoDescription || d.summary).trim();
  const focus = useMemo(
    () =>
      focusChecks({
        keyword: d.focusKeywords || '',
        title: d.title,
        seoTitle: d.seoTitle || '',
        desc: metaDesc,
        firstPara: htmlToText(d.content.split(/<\/p>/i)[0] || ''),
        slug: d.urlSlug || '',
        tags: tagText.split(','),
        words: bodyWords,
      }),
    [d.focusKeywords, d.title, d.seoTitle, metaDesc, d.content, d.urlSlug, tagText, bodyWords]
  );

  // Lead image width (uploaded images say it in their srcset; others are measured in the browser).
  const [imageWidth, setImageWidth] = useState<number | null>(null);
  useEffect(() => {
    const fromSet = Math.max(0, ...(d.imageSrcset || '').split(',').map((s) => Number(/(\d+)w\s*$/.exec(s.trim())?.[1] || 0)));
    if (fromSet) return setImageWidth(fromSet);
    if (!d.imageUrl) return setImageWidth(null);
    const img = new Image();
    img.onload = () => setImageWidth(img.naturalWidth);
    img.onerror = () => setImageWidth(null);
    img.src = d.imageUrl;
  }, [d.imageUrl, d.imageSrcset]);
  // Does the byline have a complete public profile?
  const [profileComplete, setProfileComplete] = useState<boolean | null>(null);
  const bylineUid = existing?.authorUid || me.uid;
  useEffect(() => {
    let live = true;
    fetchAuthorProfile(bylineUid).then((p) => live && setProfileComplete(!!p && p.name === (d.authorName || me.name) && profileGaps(p).length === 0));
    return () => {
      live = false;
    };
  }, [bylineUid, d.authorName, me.name]);

  const checks = [
    { ok: d.title.trim().length >= 20 && d.title.trim().length <= 110, text: 'Headline is 20–110 characters' },
    { ok: d.summary.trim().length >= 60, text: 'Summary (deck) of at least 60 characters' },
    { ok: bodyWords >= 150, text: `Body has at least 150 words (now ${bodyWords})` },
    { ok: !!d.imageUrl, text: 'Lead image added' },
    { ok: !d.imageUrl || !!d.imageAltText?.trim(), text: 'Image has alt text' },
    { ok: !d.imageUrl || !!d.imageCredit?.trim(), text: 'Image credit given' },
    { ok: (d.tags || []).length > 0, text: 'At least one tag' },
    { ok: metaDesc.length >= 70 && metaDesc.length <= 160, text: 'Search description 70–160 characters' },
    { ok: !!d.authorName?.trim(), text: 'Byline set' },
    ...discoverChecks({ title: d.title, imageWidth, profileComplete }),
  ];
  const ready = checks.filter((c) => c.ok).length;

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (d.title.trim().length < 3) e.title = 'Write a headline (at least 3 characters).';
    if (d.title.length > 300) e.title = 'Headline is too long (300 characters max).';
    if (d.summary.length > 2000) e.summary = 'Summary is too long (2000 characters max).';
    if (!d.content.trim()) e.content = 'Write the article body.';
    const slug = slugify(d.urlSlug || '');
    if (slug && articles.some((a) => a.id !== id && a.urlSlug === slug && a.status !== 'trash')) e.urlSlug = 'Another story already uses this readable URL. Change a word.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /** Resolves true when the story was saved. */
  const save = async (status: NewsArticle['status'], extra: Partial<NewsArticle> = {}): Promise<boolean> => {
    if (!validate()) {
      notify('Please fix the highlighted fields.', 'error');
      return false;
    }
    setSaving(true);
    try {
      const tags = tagText
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean)
        .slice(0, 12);
      const highlights = pointsText
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 5);
      const revisions = [...(existing?.revisions || [])];
      if (existing && (existing.content !== d.content || existing.title !== d.title || existing.summary !== d.summary)) {
        revisions.unshift({
          id: `rev_${Date.now()}`,
          savedAt: new Date().toISOString(),
          savedBy: me.name,
          title: existing.title,
          summary: existing.summary,
          content: existing.content,
        });
      }
      const payload: Partial<NewsArticle> = {
        ...d,
        urlSlug: slugify(d.urlSlug || ''),
        id,
        tags,
        highlights,
        status,
        revisions: revisions.slice(0, MAX_REVISIONS),
        ...(me.isEditor ? {} : { authorName: d.authorName || me.name }),
        ...extra,
      };
      if (status !== 'scheduled') payload.scheduledFor = undefined;
      // First time live: record when (later updates keep the original publish time).
      if (status === 'published' && !existing?.publishedAt && !d.publishedAt) payload.publishedAt = new Date().toISOString();
      const profile = await fetchAuthorProfile(existing?.authorUid || me.uid);
      if (profile && profile.name === (payload.authorName || d.authorName || me.name)) {
        payload.authorRole = profile.role || '';
        payload.authorBio = profile.bio || '';
        payload.authorPhotoUrl = profile.photoUrl || '';
      }
      const newId = await saveArticle(payload);
      setId(newId);
      setD((p) => ({ ...p, status, ...extra }));
      setDirty(false);
      setUnsaved(false);
      notify(
        status === 'published'
          ? 'Published.'
          : status === 'scheduled'
            ? `Scheduled for ${fmtDate(extra.scheduledFor)}.`
            : status === 'pending_review'
              ? 'Sent to editors for review.'
              : status === 'archived'
                ? 'Unpublished (archived).'
                : status === 'trash'
                  ? 'Moved to the trash. Restore it from News → Trash.'
                  : 'Draft saved.'
      );
      return true;
    } catch {
      /* the error was shown by saveArticle */
      return false;
    } finally {
      setSaving(false);
    }
  };

  const restore = (rev: NonNullable<NewsArticle['revisions']>[number]) => {
    if (!window.confirm(`Replace the current text with the version saved ${fmtDate(rev.savedAt)}? You still need to save afterwards.`)) return;
    setD((p) => ({ ...p, title: rev.title, summary: rev.summary, content: rev.content }));
    setDirty(true);
  };

  const addCorrection = () => {
    const text = correction.trim();
    if (!text) return;
    set('corrections', [...(d.corrections || []), { date: new Date().toISOString(), text }]);
    setCorrection('');
  };

  if (locked) {
    return (
      <div className="kd-nr__page">
        <PageHead title="Edit article" />
        <div className="kd-denied">
          This article is {STATUS_LABELS[existing?.status || ''] || 'locked'}. Only editors can change it now.{' '}
          <button type="button" className="kd-link" onClick={() => go('news')}>
            Back to news
          </button>
        </div>
      </div>
    );
  }

  const imageChoices = media.filter((m) => m.type === 'image' && m.url && !m.url.startsWith('data:'));
  const catHits = useMemo(() => {
    const k = catQuery.trim().toLowerCase();
    if (!k) return [];
    const out: Array<{ cat: NewsCategory; sub?: string; label: string }> = [];
    for (const c of storyCategories()) {
      const name = categoryLabel(c);
      if (`${name} ${c}`.toLowerCase().includes(k)) out.push({ cat: c, label: `${name} (${c})` });
      for (const s of subcategoriesOf(c)) if (`${s.label} ${s.id}`.toLowerCase().includes(k)) out.push({ cat: c, sub: s.id, label: `${name} › ${s.label}` });
    }
    return out.slice(0, 10);
  }, [catQuery]);
  const libraryHits = useMemo(() => {
    const k = imgQuery.trim().toLowerCase();
    return (k ? imageChoices.filter((m) => `${m.title} ${m.altText || ''} ${m.credit || ''} ${m.caption || ''}`.toLowerCase().includes(k)) : imageChoices).slice(0, 24);
  }, [imageChoices, imgQuery]);
  const videoChoices = media.filter((m) => m.type === 'video' && m.url).slice(0, 60);
  const gallery = d.galleryImages || [];
  const galleryHits = useMemo(() => {
    const k = galleryQuery.trim().toLowerCase();
    return (k ? imageChoices.filter((m) => `${m.title} ${m.altText || ''} ${m.credit || ''} ${m.caption || ''}`.toLowerCase().includes(k)) : imageChoices).slice(0, 24);
  }, [imageChoices, galleryQuery]);
  const toggleGallery = (url: string) => set('galleryImages', gallery.includes(url) ? gallery.filter((u) => u !== url) : [...gallery, url].slice(0, MAX_GALLERY));
  const relatedIds = d.relatedArticleIds || [];
  const relatedHits = useMemo(() => {
    const k = relQuery.trim().toLowerCase();
    if (!k) return [];
    return articles.filter((x) => x.id !== d.id && x.status === 'published' && !relatedIds.includes(x.id) && x.title.toLowerCase().includes(k)).slice(0, 8);
  }, [articles, relQuery, d.id, relatedIds]);

  return (
    <div className="kd-nr__page">
      <PageHead
        title={id ? 'Edit article' : 'New article'}
        sub={id ? `Status: ${STATUS_LABELS[d.status || ''] || 'No status'}${dirty ? ' · unsaved changes' : ''}` : 'Fill in the story, then save or publish.'}
        actions={
          <>
            <button
              type="button"
              className="kd-btn kd-btn--ghost"
              onClick={() => go('news')}
            >
              Back
            </button>
            {id && existing && (
              <button type="button" className="kd-btn kd-btn--secondary" onClick={() => viewArticle({ ...existing, ...d } as NewsArticle)}>
                Preview
              </button>
            )}
          </>
        }
      />

      {otherOpen && (
        <p className="kd-alert kd-alert--warning" role="alert">
          <strong>{otherOpen.name}</strong> also has this story open (last seen {fmtDate(new Date(otherOpen.at).toISOString())}). If you both save, the later save wins; agree who edits first.
        </p>
      )}
      <div className="kd-editor">
        <div className="kd-form">
          <section className="kd-panel kd-form">
            <Field label="Headline" id="ed-title" error={errors.title} help={`${d.title.trim().length} characters`}>
              <input
                id="ed-title"
                className="kd-input kd-input--hi kd-input--title"
                value={d.title}
                onChange={(e) => set('title', e.target.value)}
                maxLength={300}
                lang="hi"
                aria-invalid={!!errors.title}
              />
            </Field>
            <Field label="Deck / summary" id="ed-summary" error={errors.summary} help="One or two sentences shown under the headline and in search results.">
              <textarea id="ed-summary" className="kd-textarea kd-textarea--hi" value={d.summary} onChange={(e) => set('summary', e.target.value)} lang="hi" rows={3} />
            </Field>
            <div className="kd-field">
              <span className="kd-field__label" id="ed-body-label">
                Body
              </span>
              <BodyEditor value={d.content} onChange={(v) => set('content', v)} labelledBy="ed-body-label" notify={notify} />
              {errors.content && (
                <span className="kd-field__err" role="alert">
                  {errors.content}
                </span>
              )}
              <span className="kd-field__help">{bodyWords} words</span>
            </div>
            <Field label="Key points (one per line, optional, max 5)" id="ed-points">
              <textarea
                id="ed-points"
                className="kd-textarea kd-textarea--hi"
                value={pointsText}
                onChange={(e) => (setPointsText(e.target.value), setDirty(true))}
                rows={4}
                lang="hi"
              />
            </Field>
          </section>

          <section className="kd-panel kd-form kd-form--2" aria-labelledby="ed-image">
            <h2 id="ed-image" className="kd-span">
              Lead image
            </h2>
            {d.imageUrl && (
              <div className="kd-span kd-leadpick__current">
                <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => (set('imageUrl', ''), set('imageSrcset', ''))}>
                  Remove image
                </button>
              </div>
            )}
            <div className="kd-span kd-tabs" role="tablist" aria-label="Where the lead image comes from">
              {(
                [
                  ['upload', 'Upload new'],
                  ['library', `Media library (${imageChoices.length})`],
                  ['link', 'Paste a link'],
                ] as const
              ).map(([k, label]) => (
                <button key={k} type="button" role="tab" aria-selected={imgSource === k} onClick={() => setImgSource(k)}>
                  {label}
                </button>
              ))}
            </div>
            {imgSource === 'upload' && (
              <div className="kd-span">
                <label className="kd-btn kd-btn--secondary" aria-disabled={uploading}>
                  {uploading ? 'Uploading…' : 'Choose a photo to upload'}
                  <input
                    id="ed-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) uploadLead(f);
                    }}
                  />
                </label>
                <p className="kd-field__help">JPEG, PNG or WebP, at least 1200px wide. It is compressed and saved to the media library automatically.</p>
              </div>
            )}
            {imgSource === 'library' && (
              <div className="kd-span">
                <Field label="Search old photos" id="ed-imgq">
                  <input id="ed-imgq" className="kd-input kd-input--hi" type="search" value={imgQuery} onChange={(e) => setImgQuery(e.target.value)} placeholder="Title, alt text or credit" lang="hi" />
                </Field>
                {libraryHits.length === 0 ? (
                  <p className="kd-help">No photos match.</p>
                ) : (
                  <ul className="kd-leadpick__grid" aria-label="Photos in the media library">
                    {libraryHits.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          aria-pressed={d.imageUrl === m.url}
                          title={m.title || m.altText || ''}
                          onClick={() => {
                            set('imageUrl', m.url);
                            set('imageSrcset', m.srcset || '');
                            if (m.altText && !d.imageAltText) set('imageAltText', m.altText);
                            if (m.credit && !d.imageCredit) set('imageCredit', m.credit);
                          }}
                        >
                          <img src={m.url} alt={m.altText || m.title || ''} loading="lazy" width={160} height={90} />
                          <span lang="hi">{m.title || m.altText || 'Untitled'}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {imgSource === 'link' && (
              <Field label="Image URL" id="ed-img" span help="Use an image at least 1200px wide that the newsroom has the right to publish.">
                <input
                  id="ed-img"
                  className="kd-input"
                  type="url"
                  value={d.imageUrl || ''}
                  onChange={(e) => (set('imageUrl', e.target.value), set('imageSrcset', ''))}
                  placeholder="https://…"
                />
              </Field>
            )}
            <Field label="Alt text (describe the image)" id="ed-alt">
              <input id="ed-alt" className="kd-input kd-input--hi" value={d.imageAltText || ''} onChange={(e) => set('imageAltText', e.target.value)} lang="hi" />
            </Field>
            <Field label="Credit" id="ed-credit" help="Photographer or agency">
              <input id="ed-credit" className="kd-input kd-input--hi" value={d.imageCredit || ''} onChange={(e) => set('imageCredit', e.target.value)} lang="hi" />
            </Field>
            <Field
              label="Video (optional)"
              id="ed-video"
              span
              help="A YouTube link, or a video from the media library. It plays in place of the lead photo."
              error={d.videoUrl && !videoSource(d.videoUrl) ? 'Use a YouTube link or an MP4/WebM file link.' : undefined}
            >
              <input id="ed-video" className="kd-input" type="url" inputMode="url" maxLength={500} value={d.videoUrl || ''} onChange={(e) => set('videoUrl', e.target.value.trim())} />
            </Field>
            {videoChoices.length > 0 && (
              <Field label="…or pick a library video" id="ed-videopick" span>
                <select id="ed-videopick" className="kd-select" value="" onChange={(e) => e.target.value && set('videoUrl', e.target.value)}>
                  <option value="">Choose a video</option>
                  {videoChoices.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.title || m.url}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <Field label="Caption" id="ed-caption" span>
              <input id="ed-caption" className="kd-input kd-input--hi" value={d.imageCaption || ''} onChange={(e) => set('imageCaption', e.target.value)} lang="hi" />
            </Field>
            {d.imageUrl && (
              <img src={d.imageUrl} alt="" className="kd-span" style={{ maxWidth: 360, borderRadius: 6, border: '1px solid var(--kd-line)' }} />
            )}
          </section>

          <section className="kd-panel kd-form kd-form--2" aria-labelledby="ed-byline">
            <h2 id="ed-byline" className="kd-span">
              Byline
            </h2>
            <Field label="Author name" id="ed-author" help={me.isEditor ? 'As readers will see it. Links to the author page.' : 'Your byline.'}>
              <input
                id="ed-author"
                className="kd-input kd-input--hi"
                value={d.authorName || ''}
                onChange={(e) => set('authorName', e.target.value)}
                readOnly={!me.isEditor}
                lang="hi"
              />
            </Field>
            <Field label="Author role (optional)" id="ed-role">
              <input id="ed-role" className="kd-input kd-input--hi" value={d.authorRole || ''} onChange={(e) => set('authorRole', e.target.value)} lang="hi" />
            </Field>
            <Field label="Edited by (optional)" id="ed-editor" help="Shown as “Edited By: name” next to the writer.">
              <input id="ed-editor" className="kd-input kd-input--hi" value={d.editorName || ''} onChange={(e) => set('editorName', e.target.value)} readOnly={!me.isEditor} maxLength={120} lang="hi" />
            </Field>
            <Field label="Short author bio (optional, real information only)" id="ed-bio" span>
              <textarea id="ed-bio" className="kd-textarea kd-textarea--hi" value={d.authorBio || ''} onChange={(e) => set('authorBio', e.target.value)} rows={2} lang="hi" />
            </Field>
            <Field label="Location (dateline)" id="ed-loc">
              <input id="ed-loc" className="kd-input kd-input--hi" value={d.location || ''} onChange={(e) => set('location', e.target.value)} lang="hi" />
            </Field>
            <Field label="Source / attribution (optional)" id="ed-src">
              <input id="ed-src" className="kd-input kd-input--hi" value={d.sourceAttribution || ''} onChange={(e) => set('sourceAttribution', e.target.value)} lang="hi" />
            </Field>
          </section>

          <section className="kd-panel kd-form" aria-labelledby="ed-seo">
            <h2 id="ed-seo">Search and sharing</h2>
            <Field label="Search title (optional)" id="ed-seotitle" help={`${metaTitle.length} characters; the headline is used when empty.`}>
              <input id="ed-seotitle" className="kd-input kd-input--hi" value={d.seoTitle || ''} onChange={(e) => set('seoTitle', e.target.value)} lang="hi" />
            </Field>
            <Field label="Search description (optional)" id="ed-seodesc" help={`${metaDesc.length} characters (70–160 recommended); the summary is used when empty.`}>
              <textarea id="ed-seodesc" className="kd-textarea kd-textarea--hi" value={d.seoDescription || ''} onChange={(e) => set('seoDescription', e.target.value)} rows={2} lang="hi" />
            </Field>
            <Field label="Focus keyword (optional)" id="ed-focus" help="The main words readers search for, e.g. सोने का भाव or gold rate. Checked below as you write.">
              <input id="ed-focus" className="kd-input kd-input--hi" value={d.focusKeywords || ''} onChange={(e) => set('focusKeywords', e.target.value)} lang="hi" />
            </Field>
            {focus.length > 0 && (
              <ul className="kd-checklist" aria-label="Focus keyword checks">
                {focus.map((c) => (
                  <li key={c.label}>
                    <span className={c.ok ? 'ok' : 'todo'} aria-hidden="true">
                      {c.ok ? '✓' : '●'}
                    </span>
                    <span>
                      <span className="sr-only">{c.ok ? 'Done: ' : 'To do: '}</span>
                      {c.label}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Field label="Readable URL (optional)" id="ed-slug" error={errors.urlSlug} help={`English words with hyphens, up to ${SLUG_MAX} characters, e.g. gold-rate-today. The address becomes /category/gold-rate-today. Old links keep working. Changing it after publishing is fine; search engines follow the new address.`}>
              <input id="ed-slug" className="kd-input" value={d.urlSlug || ''} onChange={(e) => set('urlSlug', e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, SLUG_MAX))} onBlur={() => set('urlSlug', slugify(d.urlSlug || ''))} lang="en" inputMode="url" />
            </Field>
            <ImageField label="Share image (optional)" id="ed-ogimg" help="Shown on WhatsApp, Facebook and X instead of the lead photo. 1200×630 works best." value={d.ogImage || ''} onChange={(v) => set('ogImage', v)} />
            <label className="kd-check">
              <input type="checkbox" checked={d.noIndex === true} onChange={(e) => set('noIndex', e.target.checked)} />
              <span>Hide this story from Google (noindex; left out of the sitemaps)</span>
            </label>
            <div>
              <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" onClick={suggest} disabled={aiBusy || bodyWords < 30}>
                {aiBusy ? 'Thinking…' : 'Suggest with AI'}
              </button>
              <span className="kd-field__help" style={{ marginLeft: 8 }}>
                Suggestions only — check facts and wording before using them.
              </span>
            </div>
            {ai && (
              <div className="kd-panel" style={{ background: 'var(--kd-surface-2)' }} aria-live="polite">
                {ai.source === 'nlp-fallback' && <p className="kd-field__help">AI service not configured; these are simple automatic suggestions.</p>}
                {ai.title && (
                  <p lang="hi" style={{ margin: '0 0 6px' }}>
                    <strong>Title:</strong> {ai.title}{' '}
                    <button type="button" className="kd-link" onClick={() => set('seoTitle', ai.title!)}>
                      Use
                    </button>
                  </p>
                )}
                {ai.desc && (
                  <p lang="hi" style={{ margin: '0 0 6px' }}>
                    <strong>Description:</strong> {ai.desc}{' '}
                    <button type="button" className="kd-link" onClick={() => set('seoDescription', ai.desc!)}>
                      Use
                    </button>
                  </p>
                )}
                {ai.tags && ai.tags.length > 0 && (
                  <p lang="hi" style={{ margin: 0 }}>
                    <strong>Tags:</strong> {ai.tags.join(', ')}{' '}
                    <button type="button" className="kd-link" onClick={() => (setTagText(ai.tags!.join(', ')), setDirty(true))}>
                      Use
                    </button>
                  </p>
                )}
              </div>
            )}
            <div className="kd-serp" aria-label="Search result preview">
              <div className="kd-serp__url">{typeof window !== 'undefined' ? window.location.host : ''} › article › {id || 'new'}{d.urlSlug ? ` › ${d.urlSlug}` : ''}</div>
              <div className="kd-serp__title">{(metaTitle || 'Headline').slice(0, 70)} | खबरी दोस्त</div>
              <div className="kd-serp__desc">{metaDesc.slice(0, 160) || 'Summary…'}</div>
            </div>
          </section>

          {id && (
            <section className="kd-panel kd-form" aria-labelledby="ed-corr">
              <h2 id="ed-corr">Corrections</h2>
              <p className="kd-panel__note">Corrections are shown to readers at the end of the article with the date.</p>
              {(d.corrections || []).length > 0 && (
                <ul className="kd-checklist">
                  {d.corrections!.map((c, i) => (
                    <li key={i}>
                      <span>{fmtDate(c.date)}:</span> <span lang="hi">{c.text}</span>
                    </li>
                  ))}
                </ul>
              )}
              <Field label="Add a correction note" id="ed-corrtext">
                <textarea id="ed-corrtext" className="kd-textarea kd-textarea--hi" value={correction} onChange={(e) => setCorrection(e.target.value)} rows={2} lang="hi" />
              </Field>
              <div>
                <button type="button" className="kd-btn kd-btn--secondary" onClick={addCorrection} disabled={!correction.trim()}>
                  Add correction
                </button>
              </div>
            </section>
          )}
        </div>

        <aside className="kd-editor__side" aria-label="Publishing">
          <section className="kd-panel kd-form">
            <h2>Publish</h2>
            <div>
              <StatusPill status={d.status} />
            </div>
            <Field label="Find a category or state" id="ed-catq">
              <input id="ed-catq" className="kd-input kd-input--hi" type="search" value={catQuery} onChange={(e) => setCatQuery(e.target.value)} placeholder="e.g. bihar, खेल" lang="hi" />
            </Field>
            {catHits.length > 0 && (
              <ul className="kd-catpick" aria-label="Matching categories">
                {catHits.map((h) => (
                  <li key={h.cat + (h.sub || '')}>
                    <button
                      type="button"
                      className="kd-btn kd-btn--ghost kd-btn--sm"
                      onClick={() => (set('category', h.cat), set('subcategory', h.sub || ''), setCatQuery(''))}
                      lang="hi"
                    >
                      {h.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Field label="Category" id="ed-cat">
              <select id="ed-cat" className="kd-select" value={d.category} onChange={(e) => (set('category', e.target.value as NewsCategory), set('subcategory', ''))}>
                {storyCategories().map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(c)} ({c})
                  </option>
                ))}
              </select>
            </Field>
            {subcategoriesOf(d.category).length > 0 && (
              <Field label="Sub-category" id="ed-sub" help="Shown on the category page filter, e.g. one state.">
                <select id="ed-sub" className="kd-select" value={d.subcategory || ''} onChange={(e) => set('subcategory', e.target.value)}>
                  <option value="">None</option>
                  {subcategoriesOf(d.category).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <details className="kd-span kd-panel">
              <summary>Photo gallery ({gallery.length}/{MAX_GALLERY})</summary>
              <p className="kd-help">Extra photos shown as a slideshow with the lead photo on the story page. Upload photos in Media first.</p>
              {gallery.length > 0 && (
                <ul className="kd-leadpick__grid" aria-label="Photos in this story's gallery">
                  {gallery.map((u) => (
                    <li key={u}>
                      <button type="button" aria-pressed onClick={() => toggleGallery(u)} title="Remove from the gallery">
                        <img src={u} alt="" loading="lazy" width={160} height={90} />
                        <span>Remove</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <Field label="Find photos to add" id="ed-galq">
                <input id="ed-galq" className="kd-input kd-input--hi" type="search" value={galleryQuery} onChange={(e) => setGalleryQuery(e.target.value)} placeholder="Title, alt text or credit" lang="hi" />
              </Field>
              <ul className="kd-leadpick__grid" aria-label="Library photos for the gallery">
                {galleryHits.filter((m) => !gallery.includes(m.url)).map((m) => (
                  <li key={m.id}>
                    <button type="button" aria-pressed={false} disabled={gallery.length >= MAX_GALLERY} onClick={() => toggleGallery(m.url)} title={m.title || m.altText || ''}>
                      <img src={m.url} alt={m.altText || m.title || ''} loading="lazy" width={160} height={90} />
                      <span lang="hi">{m.title || m.altText || 'Untitled'}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </details>
            <details className="kd-span kd-panel">
              <summary>Related stories ({relatedIds.length}/{MAX_RELATED})</summary>
              <p className="kd-help">Stories you pick here come first under “related news”; the rest are filled in by tags or category.</p>
              {relatedIds.length > 0 && (
                <ul className="kd-list">
                  {relatedIds.map((id) => (
                    <li key={id}>
                      <span lang="hi">{articles.find((x) => x.id === id)?.title || id}</span>{' '}
                      <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => set('relatedArticleIds', relatedIds.filter((x) => x !== id))}>
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <Field label="Find a published story" id="ed-relq">
                <input id="ed-relq" className="kd-input kd-input--hi" type="search" value={relQuery} onChange={(e) => setRelQuery(e.target.value)} lang="hi" />
              </Field>
              {relatedHits.length > 0 && (
                <ul className="kd-list">
                  {relatedHits.map((x) => (
                    <li key={x.id}>
                      <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={relatedIds.length >= MAX_RELATED} onClick={() => (set('relatedArticleIds', [...relatedIds, x.id]), setRelQuery(''))}>
                        Add
                      </button>{' '}
                      <span lang="hi">{x.title}</span>
                    </li>
                  ))}
                </ul>
              )}
            </details>
            <Field label="Tags (comma separated)" id="ed-tags">
              <input id="ed-tags" className="kd-input kd-input--hi" value={tagText} onChange={(e) => (setTagText(e.target.value), setDirty(true))} lang="hi" />
            </Field>
            {me.isEditor && (
              <>
                <label className="kd-check">
                  <input type="checkbox" checked={!!d.isBreaking} onChange={(e) => set('isBreaking', e.target.checked)} />
                  <span>Breaking news (shows the red band for 24 hours)</span>
                </label>
                <label className="kd-check">
                  <input type="checkbox" checked={!!d.sponsored} onChange={(e) => set('sponsored', e.target.checked)} />
                  <span>Sponsored (paid story; shows the label from Settings → Article page)</span>
                </label>
                <label className="kd-check">
                  <input type="checkbox" checked={!!d.isTopStory} onChange={(e) => set('isTopStory', e.target.checked)} />
                  <span>Lead story on the homepage</span>
                </label>
                <label className="kd-check">
                  <input type="checkbox" checked={!!d.isTrending} onChange={(e) => set('isTrending', e.target.checked)} />
                  <span>Trending (shown first in the homepage trending section for 7 days)</span>
                </label>
              </>
            )}

            <div className="kd-form" style={{ gap: 8 }}>
              <button type="button" className="kd-btn kd-btn--secondary kd-btn--block" disabled={saving} onClick={() => save(me.isEditor ? (d.status === 'published' ? 'published' : 'draft') : 'draft')}>
                {d.status === 'published' && me.isEditor ? 'Update' : 'Save draft'}
              </button>
              {!me.isEditor && (
                <button type="button" className="kd-btn kd-btn--primary kd-btn--block" disabled={saving} onClick={() => save('pending_review')}>
                  Submit for review
                </button>
              )}
              {me.isEditor && d.status !== 'published' && (
                <button type="button" className="kd-btn kd-btn--primary kd-btn--block" disabled={saving} onClick={() => save('published')}>
                  Publish now
                </button>
              )}
              {me.isEditor && (
                <>
                  <Field label="Schedule for (your local time)" id="ed-sched">
                    <input id="ed-sched" className="kd-input" type="datetime-local" value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} />
                  </Field>
                  <button
                    type="button"
                    className="kd-btn kd-btn--secondary kd-btn--block"
                    disabled={saving || !scheduleAt || Date.parse(scheduleAt) <= Date.now()}
                    onClick={() => save('scheduled', { scheduledFor: new Date(scheduleAt).toISOString() })}
                  >
                    Schedule
                  </button>
                  <p className="kd-field__help">
                    {schedulerOn === true
                      ? 'The server publishes scheduled articles automatically at that time (checked every minute).'
                      : schedulerOn === false
                        ? 'Automatic scheduling is off on the server, so scheduled articles go live only while an editor has the newsroom open at or after that time.'
                        : 'Checking whether automatic scheduling is on…'}
                  </p>
                  {d.status === 'published' && (
                    <button type="button" className="kd-btn kd-btn--danger kd-btn--block" disabled={saving} onClick={() => save('archived')}>
                      Unpublish
                    </button>
                  )}
                  {id && d.status !== 'trash' && (
                    <button
                      type="button"
                      className="kd-btn kd-btn--ghost kd-btn--block"
                      disabled={saving}
                      onClick={async () => {
                        if (!window.confirm('Move this story to the trash? Readers stop seeing it; you can restore it for 30 days.')) return;
                        if (await save('trash', { trashedAt: new Date().toISOString() })) go('news', 'trash');
                      }}
                    >
                      Move to trash
                    </button>
                  )}
                </>
              )}
            </div>
          </section>

          {id && (me.isEditor || mine) && (
            <NotesPanel
              articleId={id}
              me={me}
              notify={notify}
              onSendBack={me.isEditor && d.status === 'pending_review' && !mine ? () => save('draft') : undefined}
            />
          )}

          <section className="kd-panel" aria-labelledby="ed-check">
            <h2 id="ed-check">
              Checklist ({ready}/{checks.length})
            </h2>
            <ul className="kd-checklist">
              {checks.map((c) => (
                <li key={c.text}>
                  <span className={c.ok ? 'ok' : 'todo'} aria-hidden="true">
                    {c.ok ? '✓' : '●'}
                  </span>
                  <span>
                    <span className="sr-only">{c.ok ? 'Done: ' : 'To do: '}</span>
                    {c.text}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {(existing?.revisions || []).length > 0 && (
            <section className="kd-panel" aria-labelledby="ed-revs">
              <h2 id="ed-revs">Earlier versions</h2>
              <ul className="kd-checklist">
                {existing!.revisions!.map((r) => (
                  <li key={r.id} style={{ justifyContent: 'space-between' }}>
                    <span>
                      {fmtDate(r.savedAt)} · {r.savedBy}
                    </span>
                    <button type="button" className="kd-link" onClick={() => restore(r)}>
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};
