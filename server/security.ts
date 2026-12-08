/**
 * HTTP hardening: trusted proxy, security headers (CSP with a per-request nonce, HSTS) and a
 * bounded in-memory rate limiter keyed on the client IP Express derives from the trusted proxy.
 */
import crypto from 'crypto';
import type { Express, Request, Response, NextFunction } from 'express';

/**
 * Which proxies may set X-Forwarded-For. Default: only a proxy on the same machine (nginx on the VPS).
 * TRUST_PROXY accepts Express values, e.g. "loopback", "1" (one hop) or a subnet list.
 */
export function configureProxy(app: Express) {
  const raw = (process.env.TRUST_PROXY || 'loopback').trim();
  app.set('trust proxy', /^\d+$/.test(raw) ? Number(raw) : raw === 'false' ? false : raw);
  app.disable('x-powered-by');
}

/** Content-Security-Policy for the production build. Scripts need the page nonce; scripts they add are trusted ('strict-dynamic'). */
export function buildCsp(nonce: string, emulatorHosts: string[] = []): string {
  const local = emulatorHosts.map((h) => `http://${h} ws://${h}`).join(' ');
  return [
    "default-src 'self'",
    // 'unsafe-inline' and https: are ignored by browsers that understand nonces; they keep very old browsers working.
    `script-src 'nonce-${nonce}' 'strict-dynamic' 'unsafe-inline' https:`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    `connect-src 'self' https: wss:${local ? ` ${local}` : ''}`,
    // The auth emulator's sign-in handler is framed over plain http in local runs.
    `frame-src 'self' https:${local ? ` ${local}` : ''}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    // Local emulator runs are plain http; never upgrade them.
    ...(local ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}

/** Add the nonce to every <script> and module-preload <link> in the page template. */
export const addNonce = (html: string, nonce: string) =>
  html.replace(/<script\b/g, `<script nonce="${nonce}"`).replace(/<link rel="modulepreload"/g, `<link rel="modulepreload" nonce="${nonce}"`);

/** Headers for every response. `production` adds CSP and HSTS (the Vite dev server needs inline scripts). */
export function securityHeaders(production: boolean) {
  // Only when the server itself runs against the local emulators (tests); never set in production.
  const emulatorHosts = [process.env.FIRESTORE_EMULATOR_HOST, process.env.FIREBASE_AUTH_EMULATOR_HOST].filter((h): h is string => !!h);
  return (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (production) {
      const nonce = crypto.randomBytes(16).toString('base64');
      res.locals.cspNonce = nonce;
      res.setHeader('Content-Security-Policy', buildCsp(nonce, emulatorHosts));
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  };
}

/**
 * Fixed-window rate limiter. Each limiter has its own table, capped at `maxClients` entries
 * (oldest dropped first), so spoofed or many clients cannot grow memory without bound.
 * shortcut: per-process memory; with several server processes use nginx limit_req or a shared store.
 */
export function rateLimiter(maxRequests: number, windowMs: number, maxClients = 10_000) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const rec = hits.get(ip);
    if (!rec || now > rec.resetAt) {
      hits.delete(ip);
      if (hits.size >= maxClients) hits.delete(hits.keys().next().value as string);
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (rec.count >= maxRequests) {
      res.setHeader('Retry-After', String(Math.ceil((rec.resetAt - now) / 1000)));
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    rec.count += 1;
    next();
  };
}
