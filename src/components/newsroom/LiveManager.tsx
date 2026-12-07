import React, { useState } from 'react';
import { useNewsroom, PageHead, Field, Denied } from './context';
import { uploadImage } from '../../utils/imageUpload';
import { categoryLabel } from '../site/format';
import { CATEGORY_IDS } from '../../utils/routes';
import type { LiveBlogEvent, LiveNewsUpdate, NewsCategory } from '../../types/news';
import { videoSource } from '../site/Media';

const newId = (p: string) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Live coverage: start a live blog, post timed updates, end it. Public at /live as soon as it is saved. */
export const LiveManager: React.FC = () => {
  const { liveBlogs, addLiveBlog, updateLiveBlog, deleteLiveBlog, me, notify } = useNewsroom();
  const [openId, setOpenId] = useState<string | null>(liveBlogs[0]?.id || null);
  const [busy, setBusy] = useState(false);
  const [nb, setNb] = useState({ title: '', summary: '', category: 'national' as NewsCategory });
  const EMPTY_UP = { title: '', content: '', tag: '', isImportant: false, imageUrl: '', videoUrl: '', linkUrl: '' };
  const [up, setUp] = useState(EMPTY_UP);
  const blog = liveBlogs.find((b) => b.id === openId) || null;

  if (!me.isEditor) return <Denied what="managing live coverage" />;

  const run = async (work: () => Promise<void>, ok: string) => {
    setBusy(true);
    try {
      await work();
      notify(ok);
      return true;
    } catch {
      notify('Not saved. Check your connection and role, then try again.', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const create = async () => {
    if (nb.title.trim().length < 3) return notify('Write a title for the live coverage.', 'error');
    const now = new Date().toISOString();
    const b: LiveBlogEvent = { id: newId('live'), title: nb.title.trim(), summary: nb.summary.trim(), category: nb.category, isLive: true, startedAt: now, lastUpdatedAt: now, coverImage: '', keyHighlights: [], updates: [] };
    if (await run(() => addLiveBlog(b), 'Live coverage started. It is now on /live.')) {
      setOpenId(b.id);
      setNb({ title: '', summary: '', category: 'national' });
    }
  };

  const save = (b: LiveBlogEvent, ok: string) => run(() => updateLiveBlog({ ...b, lastUpdatedAt: new Date().toISOString() }), ok);

  const post = async () => {
    if (!blog) return;
    const videoUrl = up.videoUrl.trim();
    const linkUrl = up.linkUrl.trim();
    if (!up.title.trim() && !up.content.trim() && !up.imageUrl && !videoUrl && !linkUrl) return notify('Write the update first.', 'error');
    if (videoUrl && !videoSource(videoUrl)) return notify('Video link must be a YouTube link or an https link to an .mp4 or .webm file.', 'error');
    if (linkUrl && !/^https:\/\/[^\s]+$/.test(linkUrl)) return notify('Post link must start with https://', 'error');
    const u: LiveNewsUpdate = {
      id: newId('up'),
      timestamp: '',
      title: up.title.trim(),
      content: up.content.trim(),
      authorName: me.name,
      tag: up.tag.trim(),
      isImportant: up.isImportant,
      createdAt: new Date().toISOString(),
      ...(up.imageUrl ? { imageUrl: up.imageUrl } : {}),
      ...(videoUrl ? { videoUrl } : {}),
      ...(linkUrl ? { linkUrl } : {}),
    };
    if (await save({ ...blog, updates: [u, ...(blog.updates || [])] }, 'Update posted.')) setUp(EMPTY_UP);
  };

  const attach = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      const img = await uploadImage(f);
      setUp((x) => ({ ...x, imageUrl: img.srcset.split(', ')[1]?.split(' ')[0] || img.url }));
    } catch (e: any) {
      notify(e?.message || 'Upload failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="kd-nr__page">
      <PageHead title="Live coverage" sub="Live blogs are public at /live as soon as they are saved. Only editors can post." />

      <div className="kd-live-admin">
        <aside className="kd-panel" aria-label="Live blogs">
          <h2 className="kd-panel__title">Live blogs</h2>
          {liveBlogs.length === 0 && <p className="kd-help">None yet.</p>}
          <ul className="kd-live-admin__list">
            {liveBlogs.map((b) => (
              <li key={b.id}>
                <button type="button" className="kd-nr__navbtn" aria-current={b.id === openId ? 'true' : undefined} onClick={() => setOpenId(b.id)}>
                  <span lang="hi">{b.title}</span>
                  <em>{b.isLive ? 'LIVE' : 'ended'}</em>
                </button>
              </li>
            ))}
          </ul>
          <details className="kd-live-admin__new" open={liveBlogs.length === 0}>
            <summary>Start new live coverage</summary>
            <Field label="Title" id="lv-title">
              <input id="lv-title" className="kd-input kd-input--hi" lang="hi" maxLength={300} value={nb.title} onChange={(e) => setNb({ ...nb, title: e.target.value })} />
            </Field>
            <Field label="Summary" id="lv-summary">
              <textarea id="lv-summary" className="kd-textarea kd-textarea--hi" lang="hi" rows={3} maxLength={2000} value={nb.summary} onChange={(e) => setNb({ ...nb, summary: e.target.value })} />
            </Field>
            <Field label="Category" id="lv-cat">
              <select id="lv-cat" className="kd-select" value={nb.category} onChange={(e) => setNb({ ...nb, category: e.target.value as NewsCategory })}>
                {CATEGORY_IDS.filter((c) => c !== 'trending').map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(c)}
                  </option>
                ))}
              </select>
            </Field>
            <button type="button" className="kd-btn kd-btn--primary" disabled={busy} onClick={create}>
              Start live coverage
            </button>
          </details>
        </aside>

        {blog && (
          <div className="kd-live-admin__main">
            <section className="kd-panel" aria-labelledby="lv-head">
              <div className="kd-toolbar" style={{ justifyContent: 'space-between' }}>
                <h2 id="lv-head" className="kd-panel__title" lang="hi">
                  {blog.title}
                </h2>
                <div className="kd-toolbar">
                  <a className="kd-btn kd-btn--ghost kd-btn--sm" href="/live" target="_blank" rel="noopener">
                    View /live
                  </a>
                  <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={busy} onClick={() => save({ ...blog, isLive: !blog.isLive }, blog.isLive ? 'Coverage ended.' : 'Coverage is live again.')}>
                    {blog.isLive ? 'End coverage' : 'Mark as live'}
                  </button>
                  <button
                    type="button"
                    className="kd-btn kd-btn--danger kd-btn--sm"
                    disabled={busy}
                    onClick={() => window.confirm(`Delete “${blog.title}” and all its updates? This cannot be undone.`) && run(() => deleteLiveBlog(blog.id), 'Live blog deleted.').then(() => setOpenId(null))}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <Field label="Key points (one per line)" id="lv-points" help="Shown above the timeline. Leave empty if there are none yet.">
                <textarea
                  id="lv-points"
                  className="kd-textarea kd-textarea--hi"
                  lang="hi"
                  rows={3}
                  defaultValue={(blog.keyHighlights || []).join('\n')}
                  key={blog.id}
                  onBlur={(e) => {
                    const next = e.target.value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 10);
                    if (next.join('\n') !== (blog.keyHighlights || []).join('\n')) save({ ...blog, keyHighlights: next }, 'Key points saved.');
                  }}
                />
              </Field>
            </section>

            <section className="kd-panel kd-form" aria-labelledby="lv-post">
              <h2 id="lv-post" className="kd-panel__title">
                Post an update
              </h2>
              <Field label="Headline (optional)" id="up-title">
                <input id="up-title" className="kd-input kd-input--hi" lang="hi" maxLength={300} value={up.title} onChange={(e) => setUp({ ...up, title: e.target.value })} />
              </Field>
              <Field label="Update" id="up-content">
                <textarea id="up-content" className="kd-textarea kd-textarea--hi" lang="hi" rows={4} maxLength={5000} value={up.content} onChange={(e) => setUp({ ...up, content: e.target.value })} />
              </Field>
              <div className="kd-toolbar">
                <label htmlFor="up-tag" className="sr-only">
                  Label
                </label>
                <input id="up-tag" className="kd-input kd-input--hi" lang="hi" placeholder="Label (optional), e.g. बयान" maxLength={40} value={up.tag} onChange={(e) => setUp({ ...up, tag: e.target.value })} />
                <label className="kd-check">
                  <input type="checkbox" checked={up.isImportant} onChange={(e) => setUp({ ...up, isImportant: e.target.checked })} /> Important
                </label>
                <label className="kd-btn kd-btn--secondary kd-btn--sm" aria-disabled={busy}>
                  {up.imageUrl ? 'Change photo' : 'Add photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => (attach(e.target.files?.[0]), (e.target.value = ''))} />
                </label>
                {up.imageUrl && <img src={up.imageUrl} alt="" width={64} height={40} style={{ objectFit: 'cover', borderRadius: 4 }} />}
                {up.imageUrl && (
                  <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => setUp({ ...up, imageUrl: '' })}>
                    Remove photo
                  </button>
                )}
              </div>
              <Field label="Video link (optional)" id="up-video" help="YouTube link, or an https link to an .mp4 / .webm file. Plays inside the update.">
                <input id="up-video" className="kd-input" type="url" inputMode="url" placeholder="https://www.youtube.com/watch?v=…" maxLength={500} value={up.videoUrl} onChange={(e) => setUp({ ...up, videoUrl: e.target.value })} />
              </Field>
              <Field label="Social post or source link (optional)" id="up-link" help="A post on X, Instagram, Facebook, Threads or any https page. Shown as a link card; no outside scripts are loaded.">
                <input id="up-link" className="kd-input" type="url" inputMode="url" placeholder="https://x.com/…" maxLength={500} value={up.linkUrl} onChange={(e) => setUp({ ...up, linkUrl: e.target.value })} />
              </Field>
              <button type="button" className="kd-btn kd-btn--primary" disabled={busy} onClick={post}>
                {busy ? 'Posting…' : 'Post update'}
              </button>
            </section>

            <section className="kd-panel" aria-labelledby="lv-list">
              <h2 id="lv-list" className="kd-panel__title">
                Updates ({(blog.updates || []).length})
              </h2>
              <ol className="kd-live-admin__updates">
                {(blog.updates || []).map((u) => (
                  <li key={u.id}>
                    <div>
                      <span className="kd-help">{u.createdAt ? new Date(u.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : u.timestamp}</span>
                      {u.isImportant && <strong> · important</strong>}
                      {u.imageUrl && <span className="kd-help"> · photo</span>}
                      {u.videoUrl && <span className="kd-help"> · video</span>}
                      {u.linkUrl && <span className="kd-help"> · link</span>}
                      <p lang="hi" style={{ margin: '2px 0 0' }}>
                        <strong>{u.title}</strong> {u.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="kd-btn kd-btn--ghost kd-btn--sm"
                      disabled={busy}
                      onClick={() => window.confirm('Remove this update?') && save({ ...blog, updates: blog.updates.filter((x) => x.id !== u.id) }, 'Update removed.')}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
