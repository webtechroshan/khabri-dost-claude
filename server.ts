import express, { type NextFunction, type Request, type Response } from 'express';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { requireRole } from './server/auth';
import { productionConfigProblems } from './server/config';
import { ownerEmails } from './src/utils/roles';
import { registerSeoRoutes, resolvePage, renderHead, injectHead } from './server/seo';
import { startScheduler, schedulerStatus } from './server/scheduler';
import { clearContentCache } from './server/content';
import { configureProxy, securityHeaders, rateLimiter, addNonce } from './server/security';
import { registerAiRoutes } from './server/ai';
import { registerEpaperRoutes } from './server/epaper';
import { registerListingRoutes } from './server/listing';
import { registerPublicDataRoutes } from './server/publicData';
import { registerMonitoring } from './server/monitoring';
import { registerMediaRoutes } from './server/media';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** `--port N`, `--host H` and `--dev` (Vite dev server). Without `--dev` the server serves the production build. */
function argValue(name: string) {
  const i = process.argv.findIndex((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (i < 0) return undefined;
  const a = process.argv[i];
  return a.includes('=') ? a.split('=')[1] : process.argv[i + 1];
}
const PORT = Number(argValue('port')) || Number(process.env.PORT) || 3000;
const HOST = argValue('host') || process.env.HOST || '0.0.0.0';
const DEV = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';
const DIST = path.resolve(__dirname, process.env.KD_DIST_DIR || 'dist');

// White-label: the site's address and owners are deploy settings, not code.
if (!DEV) {
  const problems = productionConfigProblems();
  if (problems.length) {
    console.error(`Cannot start: ${problems.join('; ')}. See docs/WHITE_LABEL_SETUP.md.`);
    process.exit(1);
  }
  if (!ownerEmails().length) console.warn('WARNING: OWNER_EMAILS is not set, so no account has owner access. See docs/WHITE_LABEL_SETUP.md.');
}
if (process.env.FIREBASE_AUTH_EMULATOR_HOST && !DEV && !process.env.FIRESTORE_EMULATOR_HOST) {
  console.warn('WARNING: FIREBASE_AUTH_EMULATOR_HOST is set: unsigned emulator sign-in tokens are accepted. Remove it in production.');
}
const app = express();
configureProxy(app);
app.use(securityHeaders(!DEV));
// gzip for pages, scripts, styles and JSON (a 470 KB script travels as about 140 KB).
app.use(compression());
// Readers' API calls; staff routes (uploads, cache refresh), the error log and the cached reader
// data (/api/public, loaded on every page view, many readers share one mobile IP) have their own limits.
const publicApiLimit = rateLimiter(120, 60_000);
app.use('/api/', (req, res, next) =>
  /^\/(media|epaper)\/upload|^\/content\/changed|^\/client-error|^\/public\//.test(req.path) ? next() : publicApiLimit(req, res, next)
);
registerMonitoring(app); // before the 1 MB parser so its own 8 KB limit applies
app.use(express.json({ limit: '1mb' }));

registerAiRoutes(app);
registerEpaperRoutes(app);
registerMediaRoutes(app);
registerListingRoutes(app);
registerPublicDataRoutes(app);
registerSeoRoutes(app);

app.get('/api/health', (_req, res) => {
  // Only on/off is public; details are for editors (/api/scheduler/status).
  res.json({ status: 'ok', serverTime: new Date().toISOString(), scheduler: schedulerStatus().state });
});
app.get('/api/scheduler/status', requireRole('editor'), (_req, res) => {
  res.json(schedulerStatus());
});
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

/** Send index.html with the right <head>, status code or redirect for this URL. */
async function sendPage(req: Request, res: Response, template: string) {
  const url = new URL(req.originalUrl, 'http://local');
  const page = await resolvePage(url.pathname, url.search);
  if (page.redirect) {
    res.redirect(page.status === 302 ? 302 : 301, page.redirect);
    return;
  }
  if (page.status === 503) res.set('Retry-After', '3600');
  // The same noindex as the <meta> tag, for crawlers that read headers first.
  if (/noindex/.test(page.head.robots || '')) res.set('X-Robots-Tag', page.head.robots);
  const nonce = res.locals.cspNonce as string | undefined;
  const html = injectHead(template, renderHead(page.head));
  res
    .status(page.status)
    .set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
    .end(nonce ? addNonce(html, nonce) : html);
}

async function startServer() {
  if (DEV) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      root: __dirname,
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.use('*', async (req, res, next) => {
      try {
        const template = await vite.transformIndexHtml(req.originalUrl, fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8'));
        await sendPage(req, res, template);
      } catch (e: any) {
        vite.ssrFixStacktrace?.(e);
        next(e);
      }
    });
  } else {
    if (!fs.existsSync(path.join(DIST, 'index.html'))) {
      console.error(`No production build in ${DIST}. Run "npm run build" first, or start with --dev.`);
      process.exit(1);
    }
    // Hashed build assets never change; HTML is always revalidated.
    app.use('/assets', express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
    app.use(express.static(DIST, { index: false, maxAge: '1h' }));
    const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8');
    app.get('*', (req, res, next) => sendPage(req, res, template).catch(next));
  }

  // Errors: short JSON for the API, plain text for pages; details stay in the server log.
  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    const status = Number(err?.status || err?.statusCode) || 500;
    if (status >= 500) console.error(err);
    const message = status === 413 ? 'The upload is too large.' : status < 500 ? 'Bad request.' : 'Server error.';
    if (res.headersSent) return;
    if (req.originalUrl.startsWith('/api/')) res.status(status).json({ error: message });
    else res.status(status).type('text/plain').send(message);
  });

  // Publish scheduled articles on time (needs a service account; see server/scheduler.ts).
  startScheduler(() => clearContentCache()).catch((e) => console.warn('Scheduler failed to start:', e));

  const server = app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT} (${DEV ? 'development' : 'production build'})`);
  });
  server.on('error', (err: any) => {
    console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} is already in use.` : err);
    process.exit(1);
  });
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
