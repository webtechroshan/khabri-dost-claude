import { authFetch } from './authFetch';

export interface UploadedImage {
  /** Largest size (use as `src`). */
  url: string;
  /** "url 480w, url 960w, …" for `srcset`. */
  srcset: string;
  width: number;
  height: number;
}

/** Largest file accepted from the computer, before resizing. */
export const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
export const WIDTHS = [480, 960, 1600];

/**
 * Settings → Media & uploads, set by the newsroom when settings load (configureUploads).
 * shortcut: module state rather than a parameter, so the five upload buttons need no changes.
 */
const opts = { quality: 0.82, maxWidth: 1600, watermark: null as null | { url: string; pos: string; size: number } };

export function configureUploads(th: Record<string, unknown>, logoUrl = '') {
  opts.quality = Number(th.imgQuality) || 0.82;
  opts.maxWidth = Number(th.imgMaxWidth) || 1600;
  opts.watermark = th.wmOn === true && logoUrl ? { url: logoUrl, pos: String(th.wmPos || 'br'), size: Number(th.wmSize) || 15 } : null;
}

/** Widths to make for an image `natural` pixels wide: never upscaled; small images keep their own width. */
export function widthsFor(natural: number, max = opts.maxWidth): number[] {
  const all = [...new Set([480, 960, ...(max > 1600 ? [1600] : []), max])];
  const fit = all.filter((w) => w <= natural);
  return fit.length ? fit : [Math.max(1, Math.min(natural, 479))];
}

/** Logo corner box for a `w`×`h` photo: `size` % of the width, 2 % margin. */
export function watermarkBox(w: number, h: number, logoW: number, logoH: number, pos: string, size: number) {
  const lw = Math.round((w * size) / 100);
  const lh = Math.round((lw * logoH) / logoW);
  const m = Math.round(w * 0.02);
  return { x: pos.endsWith('l') ? m : w - lw - m, y: pos.startsWith('t') ? m : h - lh - m, w: lw, h: lh };
}

const loadLogo = async (url: string) => {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    return await createImageBitmap(await res.blob());
  } catch {
    throw new Error('The logo for the watermark could not be loaded. Upload the logo as PNG or WebP, or turn the watermark off in Settings → Media & uploads.');
  }
};

const encode = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/** WebP where the browser can encode it; otherwise JPEG (Safari returns PNG for WebP, which is far larger). */
const toImage = async (bitmap: ImageBitmap, width: number, logo: ImageBitmap | null) => {
  const height = Math.round((bitmap.height * width) / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, width, height);
  if (logo && opts.watermark) {
    const box = watermarkBox(width, height, logo.width, logo.height, opts.watermark.pos, opts.watermark.size);
    ctx.globalAlpha = 0.85;
    ctx.drawImage(logo, box.x, box.y, box.w, box.h);
    ctx.globalAlpha = 1;
  }
  const webp = await encode(canvas, 'image/webp', opts.quality);
  const blob = webp?.type === 'image/webp' ? webp : await encode(canvas, 'image/jpeg', 0.85);
  if (!blob) throw new Error('Could not encode the image.');
  return blob;
};

/**
 * Resize an image in the browser (WebP, 480/960 px and the largest width from settings, default 1600) and upload every size to the server.
 * Throws a readable message on failure.
 */
export async function uploadImage(file: File): Promise<UploadedImage> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Choose a JPEG, PNG or WebP image.');
  if (file.size > MAX_SOURCE_BYTES) throw new Error('The image is larger than 15 MB.');
  const bitmap = await createImageBitmap(file);
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
  const logo = opts.watermark ? await loadLogo(opts.watermark.url) : null;
  const parts: Array<{ url: string; width: number }> = [];
  for (const width of widthsFor(bitmap.width)) {
    const blob = await toImage(bitmap, width, logo);
    const res = await authFetch(`/api/media/upload?id=${id}&w=${width}`, { method: 'POST', headers: { 'Content-Type': blob.type }, body: blob });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || `Upload failed (${res.status}).`);
    parts.push({ url: json.url, width });
  }
  const largest = parts[parts.length - 1];
  return {
    url: largest.url,
    srcset: parts.map((p) => `${p.url} ${p.width}w`).join(', '),
    width: largest.width,
    height: Math.round((bitmap.height * largest.width) / bitmap.width),
  };
}

export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** Upload a short MP4/WebM clip as it is (no resizing). Returns its URL; throws a readable message. */
export async function uploadVideo(file: File): Promise<{ url: string; bytes: number }> {
  if (!/^video\/(mp4|webm)$/.test(file.type)) throw new Error('Choose an MP4 or WebM video.');
  if (file.size > MAX_VIDEO_BYTES) throw new Error('The video is larger than 50 MB. Shorten or compress it, or use a YouTube link.');
  const res = await authFetch('/api/media/video', { method: 'POST', headers: { 'Content-Type': file.type }, body: file });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Upload failed (${res.status}).`);
  return json;
}
