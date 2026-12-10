# Khabri Dost — notes for AI assistants and developers

Hindi news site: React 19 SPA + Express (`server.ts`, `server/`) + Firebase (Firestore, Auth).
Design blueprint and reports: `docs/design-blueprint/` (start with `00_START_HERE.md`; Phase 2 status in
`24_PHASE2_IMPLEMENTATION_REPORT.md`).

## Commands

- `npm run dev` — dev server (Vite middleware) on :3000 (`tsx server.ts --dev`)
- `npm start` — serves the production build in `dist/` (run `npm run build` first); sets CSP and HSTS
- `npm run check` — typecheck, unit tests, production build (run before every commit)
- `npm run test:rules` — Firestore rules tests in the emulator (needs Java)
- Browser matrix (local only, emulator-backed):
  1. `firebase emulators:start --only firestore --project <projectId>`
  2. `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 node tests/e2e/seed-emulator.mjs`
  3. `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 VITE_FIRESTORE_EMULATOR=127.0.0.1:8085 PORT=3420 npx tsx server.ts --dev`
  4. `BASE_URL=http://localhost:3420 npm run test:e2e`
  - Newsroom test: start the emulators with `--only firestore,auth`, add `VITE_AUTH_EMULATOR=127.0.0.1:9099` to the
    server command, then `BASE_URL=http://localhost:3420 npm run test:newsroom` (signs in as seeded test staff).
  - CI runs all of this: `.github/workflows/ci.yml` → `scripts/e2e-local.sh`, which tests the **production build**
    (built to `dist-e2e/`, CSP enforced; a CSP violation fails the matrix).
  - Windows: the Firestore emulator needs `JAVA_TOOL_OPTIONS=-Djdk.net.unixdomain.tmpdir=<a short writable folder>`.

## Rules that must not be broken

- `firestore.rules` is the security boundary. The server verifies Firebase ID tokens (`server/auth.ts`) and reads
  Firestore over REST under the same rules. The only admin credential is the optional service account used by the
  scheduled-publishing job (`server/scheduler.ts`, `FIREBASE_SERVICE_ACCOUNT_FILE`); use it for nothing else. Keep role lists identical in
  `firestore.rules` and `src/utils/roles.ts`.
- Staff sign in with Google or with email + password (address must be confirmed; reset by email link). Either way roles come from `staff/{email}` (owner emails are the bootstrap admins), and rules require `email_verified`.
- White-label: one copy of the code per site. Brand, address and owners are never in code: the site name comes from
  Settings (`brandFrom`/`setBrand` in `src/utils/head.ts`), the address from `SITE_URL`, owners from `OWNER_EMAILS`
  (server at run time, browser at build time, rules via `npm run deploy:firestore`). Setup: `docs/WHITE_LABEL_SETUP.md`.
- The admin is `src/components/newsroom/` (15 screens, one editor). Show only settings that change the public site.
- Never render stored HTML without `sanitizeArticleHtml()` (`src/utils/sanitizeHtml.ts`). No regex sanitisers.
  Ad code goes through `AdCode` / `AdPlacement`.
- Public views receive only `isArticlePubliclyVisible()` articles; public Firestore queries filter `status == "published"`.
- No fabricated content in defaults: no sample articles, people, numbers, credentials, ad IDs or registration
  details. The app ships no sample data; local preview articles live only in the emulator seed scripts.
- Never store secrets in the `settings` collection (public-read).
- Styling: tokens and components in `src/index.css`; light theme only; Noto Sans Devanagari + Noto Sans;
  Devanagari line-height ≥ 1.3 headings / ≥ 1.6 body; no text under 12px; one H1 per page.
- Staff API calls from the browser use `authFetch()`; new staff routes on the server use `requireRole()`.
- Server layout: `server.ts` wires modules in `server/` (`security.ts` headers/CSP/rate limits, `auth.ts`, `ai.ts`,
  `epaper.ts`, `seo.ts`, `content.ts`, `scheduler.ts`). AI routes use the server key only and never invent output.
- Speed: reader pages never load the Firebase SDK up front. Public reads go through this site's server
  (`server/publicData.ts` → `src/services/publicApi.ts`, `/api/public/*`); Firebase loads on demand via
  `loadNewsService()` / `lazySubscribe()` (staff, forms, poll, view counter, live page). Never import
  `services/newsService`, `firebase.ts` or `firebase/*` statically from public code. Fonts are self-hosted
  (`@fontsource-variable/*`, imported in `src/main.tsx`).
- Do not test against or crawl the production domain, and do not run tests against the production Firestore
  (use the emulator).
