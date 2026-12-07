# Admin settings: save flow

Verified in code on 7 December 2026.

## One path for every save

Each screen's Save button goes through the same chain:

1. **Screen** → `useSettingsSave(dirty).save(patch)` (`src/components/newsroom/context.tsx`).
2. **`NewsroomApp.saveSettings(patch, base)`**: records the changed setting names for the activity log.
3. **`useNewsPortalData.saveSettingsPatch(patch, base)`**: updates the newsroom copy after the write succeeds, then calls `/api/content/changed`.
4. **`newsService.patchPortalSettings(patch, base)`**: one Firestore transaction on `settings/portal_config`:
   1. Read the stored `revisions`.
   2. For each part in the patch, check that its revision still equals the one the screen opened with (`base`). If any part differs, throw `SettingsConflict` and write nothing.
   3. Write the patched parts with `mergeFields`. Each part is replaced whole and every other part is left untouched. Each saved part's revision goes up by 1.

A **part** is a top-level key: `headerFooter`, `themeOptions`, `articleMetaSettings`, `trendingConfig`, `trendingTopics`, `popupConfig`, `sidebarAdsConfig`, `googleServices`, `sidebarWidgets` or `epaperSettings`.

`apiConfig`, `revisions` and `id` are never taken from a patch (`patchKeys()` in `src/utils/settingsSave.ts`).

## Who saves which part

| Save button | Parts written | Role (rules) |
|---|---|---|
| Settings (17 pages, one Save) | headerFooter, themeOptions, articleMetaSettings, trendingConfig, trendingTopics, popupConfig | Administrator |
| Advertisements › Ad slots | sidebarAdsConfig | Administrator |
| Google › Services | googleServices | Administrator |
| Appearance › Daily widgets | sidebarWidgets | Administrator |
| Media › E-paper | epaperSettings | Editor and above |

## What the admin sees

- **Unsaved changes.**
  - The Save bar lists the settings pages with unsaved changes. Changes on all 17 pages are kept until one Save.
  - One Save sends only the parts that differ from what the page opened with. Saving the announcement text writes `themeOptions` alone, so it cannot clash with another admin changing the logo (`headerFooter`).
  - Moving to another newsroom screen asks first. Closing the tab triggers the browser's own warning.
  - Save is turned off while nothing has changed.
- **Checks before saving.** Errors appear as a message and nothing is saved:
  - links and images must be `https://…` or `/path` (`linkOk`);
  - the brand colour must be `#rrggbb`;
  - the popup needs a title when it is on;
  - Google IDs must match their formats (shown beside each field);
  - ad links must pass `linkOk`;
  - the widgets need the 24K gold rate when the rates widget is on.
- **Saving.** The button shows “Saving…” and is disabled, so a double click cannot send two saves.
- **Conflict.** If another admin (or the same admin in another tab) saved one of these parts after the page opened, the save is refused and a note offers:
  - “Load the latest saved settings”: the page reloads from the database, and unsaved changes on this page are dropped;
  - “Save mine anyway”: saves without the check.
- **Success.** A message says the public site shows the change within a minute. Server caches are cleared at once; see `ADMIN_SETTINGS_CACHE_STRATEGY.md`.
- **Failure** (network, permission). An error message appears and the form keeps the entered values, so Save can be pressed again.

## E-paper

E-paper is an action, not a form. Each upload, publish or delete builds the new list from the settings on screen at that moment, and saves with those revisions. If someone changed the e-paper in between, the save is refused and the message asks to try again. By then the screen already shows the latest list.

## Code

- `src/utils/settingsSave.ts`: `nextRevisions`, `SettingsConflict`, `changedPaths`, `summarize`, `linkOk`.
- `tests/unit/settings-save.test.ts`: tests for the code above.
- `tests/rules/firestore.rules.test.ts`: who may write which part.
