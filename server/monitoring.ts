/**
 * Error monitoring without a third-party account: browser errors are posted to /api/client-error and
 * written to the server log as one JSON line each (read them with `journalctl -u khabri-dost | grep client-error`).
 * Server crashes are logged the same way. Only the message, a short stack, the page path and the browser
 * name are kept: no query strings, no user data.
 */
import express, { type Express, type Request, type Response } from 'express';
import { rateLimiter } from './security';

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

/** Path only: query strings can carry search terms or tokens. */
export const safePath = (v: unknown) => {
  try {
    return new URL(clip(v, 500), 'http://x').pathname.slice(0, 200);
  } catch {
    return '';
  }
};

export function clientErrorRecord(body: Record<string, unknown>, userAgent: string) {
  return {
    type: 'client-error',
    at: new Date().toISOString(),
    message: clip(body.message, 500),
    stack: clip(body.stack, 2000),
    path: safePath(body.url),
    browser: userAgent.slice(0, 160),
  };
}

export function registerMonitoring(app: Express) {
  app.post('/api/client-error', rateLimiter(20, 60_000), express.json({ limit: '8kb' }), (req: Request, res: Response) => {
    const rec = clientErrorRecord(req.body || {}, String(req.headers['user-agent'] || ''));
    if (rec.message) console.error(JSON.stringify(rec));
    res.status(204).end();
  });

  const log = (kind: string) => (err: unknown) => {
    const e = err as Error;
    console.error(JSON.stringify({ type: kind, at: new Date().toISOString(), message: String(e?.message || err), stack: String(e?.stack || '').slice(0, 4000) }));
  };
  process.on('unhandledRejection', log('server-unhandled-rejection'));
  process.on('uncaughtException', (err) => {
    log('server-uncaught-exception')(err);
    // State is unknown after an uncaught exception; exit so systemd/PM2 restarts a clean process.
    process.exit(1);
  });
}
