/**
 * Serves Firebase's sign-in helper pages (/__/auth/*, /__/firebase/init.json) from this site's own domain, so the
 * Google sign-in popup shows this site's address instead of <project>.firebaseapp.com. Firebase documents this
 * as "proxy auth requests to firebaseapp.com". The browser sets authDomain to this host (src/firebase.ts), and the
 * Google OAuth client must list https://<this host>/__/auth/handler as a redirect URI.
 */
import type { Express, Request, Response } from 'express';
import { firebaseProjectId } from './config';

const PATHS = /^\/__\/(auth\/(handler|iframe|links)(\.js)?|auth\/experiments\.js|firebase\/init\.json)$/;
const KEEP_HEADERS = ['content-type', 'cache-control', 'expires', 'last-modified', 'etag'];

export function authProxyTarget(path: string, projectId = firebaseProjectId()): string | null {
  return projectId && PATHS.test(path) ? `https://${projectId}.firebaseapp.com${path}` : null;
}

/** Mount before the site's security headers: these pages are Firebase's, with their own scripts. */
export function registerAuthProxy(app: Express) {
  app.get(/^\/__\//, async (req: Request, res: Response) => {
    const target = authProxyTarget(req.path);
    if (!target) return res.status(404).end();
    try {
      const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
      const up = await fetch(target + qs, { redirect: 'manual', signal: AbortSignal.timeout(10_000) });
      res.status(up.status);
      for (const h of KEEP_HEADERS) {
        const v = up.headers.get(h);
        if (v) res.setHeader(h, v);
      }
      const loc = up.headers.get('location');
      if (loc) res.setHeader('location', loc);
      res.send(Buffer.from(await up.arrayBuffer()));
    } catch (err) {
      console.error('auth proxy failed', target, err);
      res.status(502).send('Sign-in helper is not reachable right now.');
    }
  });
}
