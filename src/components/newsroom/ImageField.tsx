import React, { useState } from 'react';
import { useNewsroom, Field } from './context';
import { uploadImage } from '../../utils/imageUpload';
import type { MediaAsset } from '../../types/news';

/**
 * One image setting: upload (compressed in the browser, saved on this server, added to the media library),
 * pick from the library, or paste a link. Shows a preview and a Remove button.
 */
export const ImageField: React.FC<{ label: string; id: string; help?: string; span?: boolean; value: string; onChange: (url: string) => void }> = ({
  label,
  id,
  help,
  span,
  value,
  onChange,
}) => {
  const { media, addMedia, me, notify } = useNewsroom();
  const [busy, setBusy] = useState(false);
  const images = media.filter((m) => m.type === 'image' && m.url && !m.url.startsWith('data:')).slice(0, 80);

  const upload = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const up = await uploadImage(file);
      onChange(up.url);
      addMedia({ title: file.name.replace(/\.[a-z0-9]+$/i, ''), url: up.url, srcset: up.srcset, dimensions: `${up.width}×${up.height}`, type: 'image', uploadedBy: me.name } as Omit<MediaAsset, 'id' | 'uploadedAt'>);
      notify('Image uploaded. Save to use it on the site.');
    } catch (e: any) {
      notify(e?.message || 'Upload failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Field label={label} id={id} help={help} span={span}>
      <div className="kd-imgfield">
        {value ? <img className="kd-imgfield__preview" src={value} alt="" /> : <span className="kd-imgfield__empty">No image</span>}
        <div className="kd-imgfield__controls">
          <div className="kd-imgfield__row">
            <label className="kd-btn kd-btn--secondary kd-btn--sm" aria-disabled={busy}>
              {busy ? 'Uploading…' : 'Upload'}
              <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={(e) => (upload(e.target.files?.[0]), (e.target.value = ''))} />
            </label>
            {images.length > 0 && (
              <>
                <label className="sr-only" htmlFor={`${id}-pick`}>
                  {label}: choose from the media library
                </label>
                <select id={`${id}-pick`} className="kd-select kd-imgfield__pick" value="" onChange={(e) => e.target.value && onChange(e.target.value)}>
                  <option value="">Choose from library</option>
                  {images.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.title || m.altText || m.url}
                    </option>
                  ))}
                </select>
              </>
            )}
            {value && (
              <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => onChange('')}>
                Remove
              </button>
            )}
          </div>
          <input id={id} className="kd-input" value={value} onChange={(e) => onChange(e.target.value.trim())} placeholder="…or paste a link (https://…)" />
        </div>
      </div>
    </Field>
  );
};
