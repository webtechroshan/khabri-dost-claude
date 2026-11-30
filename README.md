# खबरी दोस्त / Khabri Dost

Hindi news website: React 19 single-page app, Express server (`server.ts`, `server/`), Firebase Firestore + Auth.
Readers get server-rendered head tags, sitemaps and RSS; staff use the newsroom at `/admin` (Google sign-in, roles in Firestore).

## Run

```bash
npm ci
npm run dev                     # development server on :3000 (Vite)
npm run build && npm start      # production build, CSP/HSTS on
```

Environment: see `.env.example`. Never commit `.env` or the service-account file.

## Test

```bash
npm run check        # typecheck + unit tests + build
npm run test:rules   # Firestore rules in the emulator (needs Java)
```
Browser tests (emulators only, never production): `docs/HANDOFF.md` section 5.

## Docs

Start with `docs/HANDOFF.md`, then `CLAUDE.md` (rules for working on the code).
