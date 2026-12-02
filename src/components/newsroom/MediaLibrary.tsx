import React, { useMemo, useState } from 'react';
import { useNewsroom } from './context';
import { uploadImage } from '../../utils/imageUpload';
import type { MediaAsset } from '../../types/news';

/** Image library: upload (resized to WebP sizes on this computer), describe, copy the link, delete (editors). */
export const MediaLibrary: React.FC = () => {
  const { media, addMedia, updateMedia, deleteMedia, me, notify } = useNewsroom();
  const [busy, setBusy] = useState(false);
  const [find, setFind] = useState('');
  const images = useMemo(
    () =>
      media
        .filter((m) => m.url && !m.url.startsWith('data:'))
        .filter((m) => !find.trim() || `${m.title} ${m.altText || ''}`.toLowerCase().includes(find.trim().toLowerCase()))
        .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || '')),
    [media, find]
  );
  const legacy = media.filter((m) => m.url?.startsWith('data:')).length;

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files).slice(0, 10)) {
      try {
        const up = await uploadImage(file);
        addMedia({
          title: file.name.replace(/\.[a-z0-9]+$/i, ''),
          url: up.url,
          srcset: up.srcset,
          dimensions: `${up.width}×${up.height}`,
          type: 'image',
          uploadedBy: me.name,
        } as Omit<MediaAsset, 'id' | 'uploadedAt'>);
        notify(`Uploaded ${file.name}.`);
      } catch (e: any) {
        notify(`${file.name}: ${e?.message || 'upload failed'}`, 'error');
      }
    }
    setBusy(false);
  };

  return (
    <div className="kd-media">
      <div className="kd-toolbar">
        <label className="kd-btn kd-btn--primary" aria-disabled={busy}>
          {busy ? 'Uploading…' : 'Upload images'}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={busy} onChange={(e) => (onFiles(e.target.files), (e.target.value = ''))} />
        </label>
        <label htmlFor="md-find" className="sr-only">
          Find an image
        </label>
        <input id="md-find" className="kd-input" type="search" placeholder="Find by title or alt text" value={find} onChange={(e) => setFind(e.target.value)} />
      </div>
      <p className="kd-meta">
        JPEG, PNG or WebP up to 15 MB. Each image is resized to 480, 960 and 1600 px wide (WebP) before upload. Use only images the
        newsroom has the right to publish, and add alt text.
        {legacy > 0 && ` ${legacy} older images are stored inside the database and are not listed; re-upload the ones you still use.`}
      </p>
      {images.length === 0 ? (
        <p className="kd-denied">No uploaded images yet.</p>
      ) : (
        <ul className="kd-media__grid" role="list">
          {images.map((m) => (
            <li key={m.id} className="kd-media__item">
              <img src={m.url} srcSet={m.srcset} sizes="240px" alt="" loading="lazy" decoding="async" width={240} height={135} />
              <label className="sr-only" htmlFor={`md-alt-${m.id}`}>
                Alt text for {m.title}
              </label>
              <input
                id={`md-alt-${m.id}`}
                className="kd-input kd-input--hi"
                lang="hi"
                placeholder="Alt text (describe the image)"
                defaultValue={m.altText || ''}
                onBlur={(e) => e.target.value !== (m.altText || '') && updateMedia({ id: m.id, altText: e.target.value.trim() })}
              />
              <div className="kd-media__row">
                <span className="kd-meta">{m.dimensions || ''}</span>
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
                    onClick={() => window.confirm(`Remove “${m.title}” from the library? Articles that use it keep working.`) && deleteMedia(m.id)}
                  >
                    Remove
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
