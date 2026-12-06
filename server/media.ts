/**
 * Newsroom image uploads (staff). The browser resizes each image to WebP widths (480/960/1600) and
 * sends every size as a raw body; files go to UPLOAD_DIR/media/YYYY/MM and are served at /uploads/media/
 * with a one-year cache (names never repeat).
 * shortcut: server disk, like e-paper PDFs; move to Firebase Storage once its rules can check staff roles.
 */
import express, { type Express, type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { requireRole } from './auth';
import { rateLimiter } from './security';
import { uploadRoot } from './epaper';

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
/** 1200 and 2000 are the other choices of Settings → Media & uploads → Largest photo width. */
export const IMAGE_WIDTHS = [480, 960, 1200, 1600, 2000] as const;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** MP4 (ISO base media) has 'ftyp' at bytes 4-8; WebM starts with the EBML magic. */
export function videoKind(buf: Buffer): 'mp4' | 'webm' | null {
  if (buf.length > 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') return 'mp4';
  if (buf.length > 4 && buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return 'webm';
  return null;
}

/** Image type from the first bytes (the Content-Type header is not trusted). */
export function imageKind(buf: Buffer): 'webp' | 'jpg' | 'png' | null {
  if (buf.length > 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  return null;
}

/** Group id from the client (one per image, shared by its sizes); anything else gets a fresh id. */
export const groupId = (v: unknown) => (typeof v === 'string' && /^[a-z0-9]{8,32}$/.test(v) ? v : crypto.randomBytes(8).toString('hex'));

export function registerMediaRoutes(app: Express) {
  const root = path.join(uploadRoot(), 'media');
  app.use('/uploads/media', express.static(root, { maxAge: '365d', immutable: true, fallthrough: false, index: false }));

  app.post(
    '/api/media/upload',
    requireRole('staff'),
    rateLimiter(90, 60_000),
    express.raw({ type: ['image/webp', 'image/jpeg', 'image/png'], limit: MAX_IMAGE_BYTES }),
    (req: Request, res: Response) => {
      const body = req.body;
      const kind = Buffer.isBuffer(body) ? imageKind(body) : null;
      if (!kind) {
        res.status(400).json({ error: 'Send a WebP, JPEG or PNG image.' });
        return;
      }
      const width = Number(req.query.w);
      if (!(IMAGE_WIDTHS as readonly number[]).includes(width) && !(width > 0 && width < 480)) {
        res.status(400).json({ error: 'Unknown image width.' });
        return;
      }
      const now = new Date();
      const dir = path.join(root, String(now.getUTCFullYear()), String(now.getUTCMonth() + 1).padStart(2, '0'));
      const name = `${groupId(req.query.id)}-${width}.${kind}`;
      try {
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, name), body, { flag: 'wx' });
      } catch (e: any) {
        if (e?.code === 'EEXIST') {
          res.status(409).json({ error: 'This image size was already uploaded.' });
          return;
        }
        console.error('Image upload failed:', e);
        res.status(500).json({ error: 'Could not save the image.' });
        return;
      }
      res.json({ url: `/uploads/media/${path.relative(root, path.join(dir, name)).split(path.sep).join('/')}`, width, bytes: body.length });
    }
  );

  // Short news clips (MP4/WebM, up to 50 MB), saved as sent: no transcoding on this server.
  app.post(
    '/api/media/video',
    requireRole('staff'),
    rateLimiter(10, 60_000),
    express.raw({ type: ['video/mp4', 'video/webm'], limit: MAX_VIDEO_BYTES }),
    (req: Request, res: Response) => {
      const body = req.body;
      const kind = Buffer.isBuffer(body) ? videoKind(body) : null;
      if (!kind) {
        res.status(400).json({ error: 'Send an MP4 or WebM video.' });
        return;
      }
      const now = new Date();
      const dir = path.join(root, String(now.getUTCFullYear()), String(now.getUTCMonth() + 1).padStart(2, '0'));
      const name = `${crypto.randomBytes(8).toString('hex')}.${kind}`;
      try {
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, name), body, { flag: 'wx' });
      } catch (e) {
        console.error('Video upload failed:', e);
        res.status(500).json({ error: 'Could not save the video.' });
        return;
      }
      res.json({ url: `/uploads/media/${path.relative(root, path.join(dir, name)).split(path.sep).join('/')}`, bytes: body.length });
    }
  );
}
