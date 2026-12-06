import React, { useMemo, useState } from 'react';
import { useNewsroom, fmtDate } from './context';
import { uploadImage, uploadVideo } from '../../utils/imageUpload';
import { mediaUsage } from '../../utils/mediaUsage';
import type { MediaAsset } from '../../types/news';

type Kind = 'all' | 'image' | 'video';

/**
 * Library of uploaded images (resized to WebP sizes on this computer) and short videos.
 * Find by words, type or month; edit alt text and credit; see where a file is used; editors remove unused entries.
 */
export const MediaLibrary: React.FC = () => {
  const { media, articles, settings, liveBlogs, addMedia, updateMedia, deleteMedia, me, notify } = useNewsroom();
  const [busy, setBusy] = useState(false);
  const [find, setFind] = useState('');
  const [kind, setKind] = useState<Kind>('all');
  const [month, setMonth] = useState('');
  const files = useMemo(() => media.filter((m) => m.url && !m.url.startsWith('data:')), [media]);
  const usage = useMemo(() => mediaUsage(files, articles, [settings, liveBlogs]), [files, articles, settings, liveBlogs]);
  const months = useMemo(() => Array.from(new Set(files.map((m) => (m.uploadedAt || '').slice(0, 7)).filter(Boolean))).sort().reverse(), [files]);
  const shown = useMemo(() => {
    const q = find.trim().toLowerCase();
    return files
      .filter((m) => kind === 'all' || (kind === 'video') === (m.type === 'video'))
      .filter((m) => !month || (m.uploadedAt || '').startsWith(month))
      .filter((m) => !q || `${m.title} ${m.altText || ''} ${m.credit || ''}`.toLowerCase().includes(q))
      .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''));
  }, [files, find, kind, month]);
  const legacy = media.length - files.length;

  const onFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    for (const file of Array.from(list).slice(0, 10)) {
      const title = file.name.replace(/\.[a-z0-9]+$/i, '');
      try {
        if (file.type.startsWith('video/')) {
          const up = await uploadVideo(file);
          addMedia({ title, url: up.url, type: 'video', fileSize: `${(up.bytes / 1048576).toFixed(1)} MB`, uploadedBy: me.name } as Omit<MediaAsset, 'id' | 'uploadedAt'>);
        } else {
          const up = await uploadImage(file);
          addMedia({ title, url: up.url, srcset: up.srcset, dimensions: `${up.width}×${up.height}`, type: 'image', uploadedBy: me.name } as Omit<MediaAsset, 'id' | 'uploadedAt'>);
        }
        notify(`Uploaded ${file.name}.`);
      } catch (e: any) {
        notify(`${file.name}: ${e?.message || 'upload failed'}`, 'error');
      }
    }
    setBusy(false);
  };

  const save = (m: MediaAsset, field: 'altText' | 'credit', value: string) => {
    if (value.trim() !== (m[field] || '')) updateMedia({ id: m.id, [field]: value.trim() });
  };
  const monthLabel = (ym: string) => new Date(`${ym}-15T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="kd-media">
      <div className="kd-toolbar">
        <label className="kd-btn kd-btn--primary" aria-disabled={busy}>
          {busy ? 'Uploading…' : 'Upload images or video'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
            multiple
            hidden
            disabled={busy}
            onChange={(e) => (onFiles(e.target.files), (e.target.value = ''))}
          />
        </label>
        <label htmlFor="md-find" className="sr-only">
          Find a file
        </label>
        <input id="md-find" className="kd-input" type="search" placeholder="Find by title, alt text or credit" value={find} onChange={(e) => setFind(e.target.value)} />
        <label htmlFor="md-kind" className="sr-only">
          Type
        </label>
        <select id="md-kind" className="kd-select" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
          <option value="all">All types</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
        </select>
        <label htmlFor="md-month" className="sr-only">
          Month
        </label>
        <select id="md-month" className="kd-select" value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="">All dates</option>
          {months.map((ym) => (
            <option key={ym} value={ym}>
              {monthLabel(ym)}
            </option>
          ))}
        </select>
      </div>
      <p className="kd-meta">
        Images: JPEG, PNG or WebP up to 15 MB, resized to 480, 960 and 1600 px wide (WebP) before upload. Videos: MP4 or WebM up to 50 MB,
        kept as they are; for longer videos use a YouTube link. Use only files the newsroom has the right to publish, and add alt text and
        credit. “Used in” counts the newest 200 stories; a file that is in use cannot be removed.
        {legacy > 0 && ` ${legacy} older images are stored inside the database and are not listed; re-upload the ones you still use.`}
      </p>
      {shown.length === 0 ? (
        <p className="kd-denied">{files.length ? 'Nothing matches these filters.' : 'No uploaded files yet.'}</p>
      ) : (
        <ul className="kd-media__grid" role="list">
          {shown.map((m) => {
            const u = usage.get(m.id) || { stories: 0, elsewhere: false };
            const used = u.stories > 0 || u.elsewhere;
            return (
              <li key={m.id} className="kd-media__item">
                {m.type === 'video' ? (
                  <video src={m.url} preload="metadata" muted playsInline controls width={240} height={135} aria-label={m.title} />
                ) : (
                  <img src={m.url} srcSet={m.srcset} sizes="240px" alt="" loading="lazy" decoding="async" width={240} height={135} />
                )}
                <strong className="kd-media__title">{m.title}</strong>
                {m.type !== 'video' && (
                  <>
                    <label className="sr-only" htmlFor={`md-alt-${m.id}`}>
                      Alt text for {m.title}
                    </label>
                    <input
                      id={`md-alt-${m.id}`}
                      className="kd-input kd-input--hi"
                      lang="hi"
                      placeholder="Alt text (describe the image)"
                      defaultValue={m.altText || ''}
                      onBlur={(e) => save(m, 'altText', e.target.value)}
                    />
                  </>
                )}
                <label className="sr-only" htmlFor={`md-credit-${m.id}`}>
                  Credit for {m.title}
                </label>
                <input
                  id={`md-credit-${m.id}`}
                  className="kd-input kd-input--hi"
                  lang="hi"
                  placeholder="Credit (photographer or agency)"
                  maxLength={120}
                  defaultValue={m.credit || ''}
                  onBlur={(e) => save(m, 'credit', e.target.value)}
                />
                <p className="kd-meta">
                  {[m.type === 'video' ? `Video · ${m.fileSize || ''}` : m.dimensions, m.uploadedAt && fmtDate(m.uploadedAt), m.uploadedBy].filter(Boolean).join(' · ')}
                  <br />
                  <span className={used ? 'kd-media__used' : undefined}>
                    {u.stories ? `Used in ${u.stories} ${u.stories === 1 ? 'story' : 'stories'}` : 'Not used in recent stories'}
                    {u.elsewhere && ' · used in site settings or live blogs'}
                  </span>
                </p>
                <div className="kd-media__row">
                  <button
                    type="button"
                    className="kd-btn kd-btn--ghost kd-btn--sm"
                    onClick={() => navigator.clipboard?.writeText(new URL(m.url, location.origin).href).then(() => notify('Link copied.'))}
                  >
                    Copy link
                  </button>
                  {me.isEditor && (
                    <button
                      type="button"
                      className="kd-btn kd-btn--danger kd-btn--sm"
                      disabled={used}
                      title={used ? 'In use: take it out of those stories first.' : undefined}
                      onClick={() => window.confirm(`Remove “${m.title}” from the library?`) && deleteMedia(m.id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
