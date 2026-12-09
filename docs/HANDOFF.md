# Khabri Dost — project handoff

**Updated:** 1 December 2026 · **Repository:** `webtechroshan/khabri-dost-claude` (GitHub) · **Default branch:** `main`

Read this first, then `CLAUDE.md` (rules for working on the code), then `docs/design-blueprint/00_START_HERE.md`.

---

## 1. What the project is

Hindi news website **खबरी दोस्त / Khabri Dost**.

| Part | Technology | Where |
|---|---|---|
| Public site | React 19 single-page app, Vite 8, Tailwind v4 + own design tokens | `src/` (entry `src/main.tsx` → `src/App.tsx`) |
| Server | Express (`server.ts` wires `server/*`): head tags per URL, 404/301, sitemaps, RSS, robots, listings API, AI SEO suggestions, e-paper upload, error log, scheduler; CSP/HSTS | `server.ts`, `server/` |
| Database / login | Firebase Firestore (named database) + Firebase Auth (Google) | `src/firebase.ts`, `firestore.rules`, `firestore.indexes.json` |
| Newsroom (admin) | 13 screens + one article editor, English UI | `src/components/newsroom/` |
| Tests | Vitest (unit), Firestore emulator (rules + scheduler), Playwright (browser matrix + newsroom) | `tests/`, `scripts/e2e-local.sh` |
| CI | GitHub Actions on every PR: typecheck, unit, build, rules, browser tests (emulators only) | `.github/workflows/ci.yml` |

Hosting target: a VPS (Hostinger was planned). **Nothing has been deployed by Claude.**

---

## 2. Current state (verified 2 December 2026)

Nineteen pull requests are open as a **stack** (each one is based on the one before; merge them in order).
GitHub retargets each to `main` when the one below it is merged. CI was green on each PR it had finished at the time of writing.

| PR | Branch | What |
|---|---|---|
| #2 | `claude/scheduled-publishing` | Server-side scheduled publishing, `publishedAt` dates |
| #3 | `claude/server-hardening` | Dead AI routes with invented output removed; CSP (nonce) + HSTS; trusted-proxy rate limits; server split into `server/*`; raw PDF upload; production-build e2e; review report |
| #4 | `claude/rules-newsletter-live` | Newsletter form → Firestore; contact/grievance forms were losing every message without a phone (fixed); live coverage editor-only; tighter rules |
| #5 | `claude/cleanup-dead-code` | Unreachable modals, popup, sudoku, legacy ads, dead services and AI Studio files removed (−6,588 lines); old docs to `docs/archive/` |
| #6 | `claude/reader-reads-quota` | Old article links showed 404 (fixed); readers read once + every 5 min instead of live listeners; list ordered by `publishedAt` |
| #7 | `claude/pagination-search` | `/api/articles`; `?page=N` for category, search, tag, author, videos; search over 1,000 articles |
| #8 | `claude/deploy-monitoring` | `docs/DEPLOYMENT.md`; browser and server errors logged as JSON lines |
| #9 | `claude/newsroom-tools` | Unsaved-changes guard, only-my-articles, bulk publish/unpublish/delete, staff search |
| #10 | `claude/live-archive-redesign` | Live timeline + `LiveBlogPosting` JSON-LD; archive by date |
| #11 | `claude/handoff-update` | Docs: handoff after #3–#10 |
| #12 | `claude/media-uploads` | Image uploads (WebP 480/960/1600, `srcset`) to `UPLOAD_DIR`; new media library (old one had stock photos); server staff routes now testable on emulators; the role lookup no longer calls production Firestore during tests |
| #13 | `claude/pages-redesign` | Policy, About, Contact, Grievance and Submit-news pages redesigned; unreviewed policy drafts no longer shown |
| #14 | `claude/epaper-redesign` | E-paper page redesigned; old reader and clipping tool removed |
| #15 | `claude/handoff-final` | Docs: handoff after #12–#14 |
| #16 | `claude/review-fixes` | Fixes from a full review: Safari uploads, index fallback, emulator-token guard, cache refresh, invented tip names |
| #17 | `claude/author-profiles` | Writer/editor public profiles (My profile), author pages, /team, Person/ProfilePage JSON-LD, publisher policy links only when published, ownership & funding policy, Discover checks in the editor |
| #18 | `claude/newsroom-internals` | New live coverage and e-paper managers (saves report failures); pdf.js removed |
| #19 | `claude/simple-editor` | Simple article body editor (replaces the 1,425-line one); phone-friendly newsroom tables and header |
| #20 | `claude/handoff-2` | This handoff |

Latest local results (top of the stack): typecheck ✓ · **110 unit** ✓ · build ✓ · **20 rules** ✓ · browser matrix **3,542/3,542** (21 pages × 14 widths) on the production build with CSP enforced ✓ · newsroom test (image upload, bulk actions, unsaved guard, profile → author page JSON-LD, live coverage → /live, e-paper upload → /epaper) ✓ · reader forms (newsletter, contact, news tip) ✓ · scheduler end-to-end ✓.

Production: **not deployed**. Rules and indexes in these PRs are **not deployed**.

Full review with file:line findings: `docs/REVIEW_2026-11-30.md`.

---

## 3. What is still open

Done items from the earlier list (newsletter, unreachable modals, legacy ads, live blog, category pagination, search,
archive, server split/CSP/HSTS/proxy/uploads/customApiKey, deploy guide, monitoring, most newsroom gaps, old docs) are in the PRs above.

### Still to do
1. **Policy texts**: every policy page says "not yet published" until the owner writes or approves the text in
   Settings → Policies (the built-in drafts are hidden on purpose; see #13). Needed before applying for AdSense.
2. **Images**: uploads go to the server disk (`UPLOAD_DIR`), not Firebase Storage, because Storage rules could not be
   confirmed to read staff roles from this project's named Firestore database. Reader tips still attach small
   compressed images inside Firestore. Old library images stored as base64 are hidden and need re-uploading.
3. **Author profiles**: every writer and editor must fill **My profile**; bylines without a profile stay plain names.
4. **Article locking** when two editors edit at once (needs a design: presence or a lease field).
5. **Comments / reader accounts**: removed (no UI). Build only if wanted, with moderation.
6. **CI uses the production project id with emulators** (safe while env vars are right); a `demo-` id needs the
   browser config to accept an override.
7. **Not verifiable here**: real Google sign-in, AdSense/Analytics/sign-in popups under the new CSP (check the console
   once after deploy), real Gemini key and model id, scheduler with a real service account, the on-page PDF view
   with a real edition, physical phones, Lighthouse on the deployed site, a manual screen-reader pass.

---

## 4. Owner actions

1. Review and merge PRs #2 → #20 in order (or say "merge" and which ones).
2. Deploy rules and indexes after merging: `npm run deploy:firestore` (it targets the named database).
3. Deploy the server by following `docs/DEPLOYMENT.md` (systemd/PM2, nginx with `client_max_body_size 45m`, `.env`).
4. Turn on billing (Blaze) or watch the Firestore quota; set up the daily backups in `DEPLOYMENT.md` §7.
5. Sign in as an owner and add staff in **Users & roles**. Re-save articles that have no `status` (Dashboard lists them).
6. Restrict the Firebase browser API key to the site's domains.
7. Fill in real details that are left blank: grievance officer, address, phone, registration number (if any), author bios,
   logo, social links, AdSense IDs, policy texts.
8. Clean old data: live blogs with the English placeholder update / stock cover; e-paper links starting with `blob:` or
   `/assets/aistudio/`. Contact messages sent before PR #4 were never saved and cannot be recovered.
9. After deploying, open the site with DevTools → Console once and report any "Content Security Policy" errors.
10. Write or approve the policy texts (privacy, terms, grievance with the officer's details, etc.) and the About text.
11. Upload the newsroom's own e-paper PDF and mark the edition published; re-upload library images still in use.
12. Ask every writer and editor to complete **My profile** (photo, job title, 80+ character bio, beats, a public profile link);
    write the **ownership and funding** policy. Both feed Google's view of who is behind the news.

---

## 5. How to run and test locally

```bash
npm ci
npm run check          # typecheck + unit tests + build
npm run test:rules     # Firestore rules + scheduler tests in the emulator (needs Java)
npm run dev            # development server (Vite) on :3000
npm run build && npm start   # production build, as deployed
```
Windows: the Firestore emulator needs `JAVA_TOOL_OPTIONS=-Djdk.net.unixdomain.tmpdir=<short writable folder>`
(otherwise it exits with "Unable to establish loopback connection").

Browser tests (the same as CI, emulators only; they build `dist-e2e/` and run the production server with CSP;
install the browser once with `npm install --no-save playwright@1.63.0 && npx playwright install chromium`):
```bash
PROJECT_ID=$(node -p "require('./firebase-applet-config.json').projectId")
npx firebase emulators:exec --only firestore,auth --project "$PROJECT_ID" "bash scripts/e2e-local.sh"
```

Owner preview with sample ("नमूना") content: `npm run preview:local` (emulators + production build on a free port; `scripts/demo-seed.mjs`). Ctrl+C stops it; on Windows check that ports 8085/9099 are free afterwards.

To browse a local copy with test data:
1. Start the emulators (firestore and auth).
2. Run `node tests/e2e/seed-emulator.mjs` with `FIRESTORE_EMULATOR_HOST` set.
3. Start `npx tsx server.ts --dev` with `VITE_FIRESTORE_EMULATOR=127.0.0.1:8085` and `VITE_AUTH_EMULATOR=127.0.0.1:9099`.
4. In the browser console, run `window.__kdTestSignIn('admin@example.test')`, then open `/admin`. `editor@example.test` and `reporter@example.test` also work.

---

## 6. Rules for whoever continues

- Follow `CLAUDE.md`. Key points:
  - Firestore rules are the security boundary.
  - No regex sanitisers.
  - No fabricated content.
  - Never test the production domain or the production Firestore.
  - Light theme, Noto fonts, one H1 per page, nothing under 12px.
- Work on a new branch from `main` (or from the top of the open stack until it is merged), run `npm run check` and the emulator tests before each commit, and open a PR. CI must be green.
- Do not deploy and do not merge without the owner's explicit approval.
- Do not invent data (people, numbers, IDs, quotes). Leave fields empty and tell the owner what is needed.
