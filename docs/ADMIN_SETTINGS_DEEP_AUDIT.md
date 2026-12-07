# Admin settings: deep audit

Date: 7 December 2026. Branch `claude/settings-safety` (stacked on PR #55).
Reference: `docs/settings-flow-reference.html` (the flow chart sent on 7 December; kept unchanged).

Every statement below is marked:
- **Verified**: read in the code or shown by a test.
- **Recommendation**: not built.
- **Open**: needs a decision or access we do not have.

Testing was done only against the Firestore emulator. Production data was not read.

## How the audit was done

1. **The save path.** I traced it from each screen's Save button to Firestore:
   - `SettingsScreen`, `Ads`, `GoogleScreen`, `WidgetsScreen`, `EPaperManager`
   - → `NewsroomApp.saveSettings`
   - → `useNewsPortalData.saveSettingsPatch`
   - → `newsService.patchPortalSettings`.
2. **The read path.** I traced it from Firestore to the reader:
   - `server/content.ts getPublicSettings` and `server/publicData.ts getSettings`
   - → `/api/public/feed`
   - → `App.tsx themeOf()` and `themeRootAttrs()`
   - → components and CSS.

   I also traced the server consumers: `server/seo.ts` (head tags, robots, sitemap, RSS, ads.txt, 404 rules) and `server/listing.ts` (page size).
3. **The settings list.** I built a list of every control that `tests/unit/settings-inventory.test.ts` re-checks on every `npm run check`. For each control the test checks three things:
   - the control is on its screen;
   - the right Save button writes it;
   - a file outside the newsroom uses it.
4. **Rules.** I read `firestore.rules` and ran `npm run test:rules`.

## Verified facts

| Area | Fact |
|---|---|
| Storage | All settings live in one document, `settings/portal_config`. No other settings document is read by the site. |
| Count | The code has **287** controls. All **271** controls in the flow chart are present. The other 16 were missing from the chart (see `ADMIN_SETTINGS_271_FIELD_INVENTORY.md`). |
| Wiring | All 287 stored settings are read by a reader-side file or by the server. 28 of them reach the page only through `themeRootAttrs()` and CSS; the scan follows that chain. |
| Writers | Settings are written from the browser with the Firebase SDK, under `firestore.rules`. The server never writes settings. The service account is used only by the scheduler. |
| Server reads | The server reads settings over the public Firestore REST API, with no credentials, under the same rules (`server/content.ts`, `server/publicData.ts`). |
| Secrets | `apiConfig` is never written: `patchKeys()` drops it. The rules also refuse `geminiApiKey` and `openaiApiKey`. The fields in `googleServices` are public IDs. |
| Policy pages | Policy texts are shown as plain paragraphs, not HTML (`LegalPolicyPageView.tsx`), so a stored script cannot run. |
| Caches | After a save, `/api/content/changed` clears every server cache, including the settings caches. The feed response may be cached by the browser for 30 s. Open reader pages re-read the feed every 5 minutes. |
| Maintenance | Readers get a 503 status with noindex. Signed-in staff see the site. |

## Root-cause register

| ID | Priority | Problem (verified) | Root cause | Status |
|---|---|---|---|---|
| RC1 | P0 | One admin's save could silently overwrite settings that someone else saved after this admin's page opened. | Every save wrote the whole in-memory settings object (`{...portalSettings, ...patch}`), and the settings form kept the copy it loaded when it opened. | **Fixed.** Only the parts being saved are written, inside a transaction. Each part has a revision number. A page that opened before another save gets a conflict note with two choices: “Load the latest” or “Save mine anyway”. |
| RC2 | P1 | Saving could not remove a key inside a part (for example a social link or a category colour). The code comment said parts were replaced; in fact they were deep-merged. | `setDoc(…, { merge: true })` merges maps. | **Fixed.** `mergeFields` replaces each saved part whole. |
| RC3 | P1 | “Hide the whole site from Google” blocked crawling in robots.txt. Google then cannot read the page's noindex tag, so pages already in the index could stay listed. | `buildRobots(true)` returned `Disallow: /`. | **Fixed.** Crawling stays allowed and the sitemap lines are dropped. Every page sends a noindex meta tag plus an `X-Robots-Tag` header. Turning the switch on asks for confirmation first, and a warning shows on every settings page while it is on. |
| RC4 | P1 | Editors could open Media › E-paper and upload a PDF, but every save of the edition list failed. | Settings rules allowed only admins to write. | **Fixed.** Editors may now change only `epaperSettings` (and its revision number). A rules test covers this. |
| RC5 | P2 | Leaving the Settings, Ads, Google or Widgets screens dropped unsaved changes without a warning. Save stayed active even with no changes. | Only the article editor reported unsaved changes. | **Fixed.** `useSettingsSave()` warns when moving to another screen or closing the tab. Save is turned off when nothing has changed, and the settings bar names the pages that have changes. |
| RC6 | P2 | Ad links and images accepted `//other-site` addresses. Settings links accepted `http://` and `//`. | Each screen had its own regex. | **Fixed.** One rule, `linkOk()`: `https://…` or `/path` only. It is also applied to the announcement, share-image and edition links, which had no check before. |
| RC7 | P2 | The activity log said “Saved site settings” but not what changed. | No diff was recorded. | **Fixed.** The log entry lists the changed settings, for example `themeOptions.annOn, headerFooter.logoUrl`. |
| RC8 | P3 | The flow chart said 271 settings; the code has 287. | The chart was drawn by hand. | **Documented.** The inventory is now generated and tested. |
| RC9 | P3 | An unused `handleUpdateSettings` wrote the whole document and ignored errors. | Leftover code. | **Removed.** |
| RC10 | P2 | The shared settings Save sent all six parts every time, so changing one notice bumped every part's revision. Another admin editing any settings page then got a conflict that named all six parts. Found in the two-tab browser test. | The form always built the full patch. | **Fixed** (backup PR). Only parts that differ from what the page opened with are sent; a Save with no real change saves nothing. Browser test: a Notices save in one tab and a Social links save in another both succeed. |
| RC11 | P2 | A restore after the first import of a part that had never been saved (for example a fresh site with no theme options yet) did nothing, so the import could not be undone. Found in the browser test before release. | The backup skipped parts that were not stored yet. | **Fixed** (backup PR). Such parts are backed up empty, so restoring returns them to the defaults. |
| RC12 | P2 | A settings screen with no edits kept showing old values after another admin saved, and its next save got a conflict note. Found in the self-review. | The screen loaded the values once, when it opened. | **Fixed** (design-polish PR). Settings, Ads, Google and Widgets reload by themselves when a newer save arrives and nothing is being edited; a screen with edits keeps them and shows the conflict note on Save as before. |
| RC13 | P2 | An editor saving the e-paper list could also raise the revision numbers of other parts, which would show admins a false conflict note. Found in the self-review. | The rule limited the changed fields to `epaperSettings` and `revisions`, but not the keys inside `revisions`. | **Fixed** (design-polish PR). Rules allow an editor to change only `revisions.epaperSettings`; a rules test checks it. |

## Not done in this branch

| ID | Item | Type |
|---|---|---|
| O1 | Field-by-field schema checks inside `firestore.rules`. Today the rules check role, size (< 400 top-level keys) and secret keys. Values are checked in the browser and clamped again by `themeOf()` when read. | Recommendation. It means listing every field in the rules, and any mistake there blocks saves on the live site. |
| O2 | Old and new values in the activity log. The log has fixed fields (rules) and a 300-character target. | Partly covered: every import and restore keeps a backup of the old values (Settings › Backup & move). Ordinary saves log only the names of the changed settings. |
| O3 | Settings search and reset. | **Done** (search PR): "Find a setting" in the newsroom menu searches all 287 settings; each theme section has "Reset to defaults" (per section, not per field). |
| O4 | Cache clearing across several server instances. Today the site runs one instance; each instance clears its own cache. | Open: only needed if the site is scaled out. |
| O5 | Staff records keyed by user id instead of email. | Recommendation. Needs a migration plan (`ADMIN_SETTINGS_ROLE_PERMISSION_MATRIX.md`). |
| O6 | Size of the live `settings/portal_config` document. | Open. Measuring it means reading production, which is not allowed. Firestore's limit is 1 MiB. The largest free-text parts are the 10 policy texts, which have no length limit; see `ADMIN_SETTINGS_DATABASE_MAP.md`. |
| O7 | Policy pages: preview and “last updated” date. | Recommendation. The texts render as plain paragraphs today. |
