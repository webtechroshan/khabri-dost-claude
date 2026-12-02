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

/** Widths to make for an image `natural` pixels wide: never upscaled; small images keep their own width. */
export function widthsFor(natural: number): number[] {
  const fit = WIDTHS.filter((w) => w <= natural);
  return fit.length ? fit : [Math.max(1, Math.min(natural, 479))];
}

const toWebp = (bitmap: ImageBitmap, width: number) => {
  const height = Math.round((bitmap.height * width) / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, width, height);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode the image.'))), 'image/webp', 0.82));
};

/**
 * Resize an image in the browser (WebP, 480/960/1600 px wide) and upload every size to the server.
 * Throws a readable message on failure.
 */
export async function uploadImage(file: File): Promise<UploadedImage> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Choose a JPEG, PNG or WebP image.');
  if (file.size > MAX_SOURCE_BYTES) throw new Error('The image is larger than 15 MB.');
  const bitmap = await createImageBitmap(file);
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
  const parts: Array<{ url: string; width: number }> = [];
  for (const width of widthsFor(bitmap.width)) {
    const blob = await toWebp(bitmap, width);
    const res = await authFetch(`/api/media/upload?id=${id}&w=${width}`, { method: 'POST', headers: { 'Content-Type': 'image/webp' }, body: blob });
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
