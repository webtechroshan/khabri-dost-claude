/**
 * E-paper PDF upload (editors). The browser sends the raw PDF (Content-Type: application/pdf);
 * files are written to UPLOAD_DIR/epaper and served at /uploads/epaper/.
 * shortcut: files live on the server disk; move to Firebase Storage when uploads go there (see docs/REVIEW_2026-11-30.md).
 */
import express, { type Express, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { requireRole } from './auth';

export const MAX_PDF_BYTES = 40 * 1024 * 1024;
export const uploadRoot = () => path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));

export const isPdf = (buf: Buffer) => buf.length > 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';

export function epaperFileName(editionCode: unknown, editionDate: unknown, now = Date.now()) {
  const code = String(editionCode || 'national').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'national';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(editionDate)) ? String(editionDate) : new Date(now).toISOString().slice(0, 10);
  return `khabri-dost_${code}_${date}_${now.toString(36)}.pdf`;
}

export function registerEpaperRoutes(app: Express) {
  const dir = path.join(uploadRoot(), 'epaper');
  app.use('/uploads/epaper', express.static(dir, { maxAge: '7d', fallthrough: false, index: false }));

  app.post(
    '/api/epaper/upload-pdf',
    requireRole('editor'),
    express.raw({ type: 'application/pdf', limit: MAX_PDF_BYTES }),
    (req: Request, res: Response) => {
      const body = req.body;
      if (!Buffer.isBuffer(body) || !isPdf(body)) {
        res.status(400).json({ error: 'Send a PDF file (Content-Type: application/pdf).' });
        return;
      }
      try {
        fs.mkdirSync(dir, { recursive: true });
        const name = epaperFileName(req.query.editionCode, req.query.editionDate);
        fs.writeFileSync(path.join(dir, name), body, { flag: 'wx' });
        res.json({
          success: true,
          url: `/uploads/epaper/${name}`,
          fileName: name,
          originalName: path.basename(String(req.query.fileName || 'edition.pdf')).slice(0, 120),
          fileSizeBytes: body.length,
          fileSize: `${(body.length / (1024 * 1024)).toFixed(1)} MB`,
        });
      } catch (e) {
        console.error('E-paper upload failed:', e);
        res.status(500).json({ error: 'Could not save the PDF on the server.' });
      }
    }
  );
}
