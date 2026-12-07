# Admin settings: test results

Run on 7 December 2026, Windows 11, against the Firebase emulators only (never production).

## Automated

| Suite | Command | Result |
|---|---|---|
| Typecheck, unit tests, production build | `npm run check` | 198 tests passed, build OK |
| Firestore rules | `npm run test:rules` | 28 tests passed (includes: editors may change only e-paper; settings backups admin-only, never changed or deleted; the three new activity actions) |
| Browser matrix (production build, CSP enforced) | `scripts/e2e-local.sh` | 3920 of 3920 checks passed (23 pages × 14 widths, 320–1920 px) |
| Newsroom (signed in as seeded staff) | same run | Passed (admin at 1366 and 390 px, reporter, reader). The test now checks that Save advertisements is off until something changes. |
| Scheduled publishing | same run | Passed (due article published, future article hidden) |

Unit tests added in this work: `settings-save.test.ts` (patch keys, revisions, conflicts, changed paths, link rule),
`settings-inventory.test.ts` (271 chart settings present, 287 in all, every control wired),
`settings-transfer.test.ts` (export parts, checksum, refused files, unknown parts, unsafe links and IDs, theme
values corrected with a warning).

## Browser check of Settings › Backup & move

Playwright against the local preview (`npm run preview:local`, emulator data), signed in as the seeded test admin.

| Check | Result |
|---|---|
| Download is named `settings-<site>-<date>.json` | PASS |
| File has no `sidebarWidgets`, `epaperSettings`, `apiConfig`, nor any key that looks like a secret | PASS |
| Edited file: checksum warning shown | PASS |
| Unknown part (`sidebarWidgets`) listed as not imported | PASS |
| `javascript:` logo blocks the Branding part | PASS |
| RSS count 999 is reported and 50 is used | PASS |
| No part is ticked by default | PASS |
| A backup file is downloaded before the import | PASS |
| After import the public feed (`/api/public/feed`) has the new values; the bad logo is not imported | PASS |
| The backup is listed; Restore puts the old values back on the public feed | PASS |
| Two tabs: B imports first, A's import is refused as stale, B's value is kept | PASS |
| Settings › Notices in two tabs: the second save gets the conflict note naming only "Appearance and site options" | PASS |
| "Load the latest saved settings" shows the other tab's value | PASS |
| Saving another part (Social links) while the other tab saves Notices: no clash | PASS |
| No sideways scroll on the Backup screen at 320, 360, 375, 414, 768, 1024, 1280, 1366, 1440, 1920 px | PASS |

Two bugs were found by these checks and fixed before commit (RC10, RC11 in `ADMIN_SETTINGS_DEEP_AUDIT.md`).

## Not tested

- Production data and the live document size (testing production is not allowed).
- Several server instances (the site runs one).
- Safari and Firefox (the matrix runs Chromium).
