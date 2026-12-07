# Admin settings: export, import and backups

Screen: Newsroom › Settings › **Backup & move** (`src/components/newsroom/BackupScreen.tsx`). Administrators only: the
menu hides it from other roles, the screen shows "not allowed" to them, and `firestore.rules` refuses their writes.
File logic: `src/utils/settingsTransfer.ts` (tests: `tests/unit/settings-transfer.test.ts`).

## What is in a file

| Part | Settings key | In the file |
|---|---|---|
| Branding, menus, contact, social and policies | `headerFooter` | yes |
| Appearance and site options (118 theme options) | `themeOptions` | yes |
| Article page (byline and sharing) | `articleMetaSettings` | yes |
| Trending section | `trendingConfig` | yes |
| Trending tags | `trendingTopics` | yes |
| Homepage popup | `popupConfig` | yes |
| Ad slots | `sidebarAdsConfig` | yes |
| Google services | `googleServices` | yes (IDs are public on the site anyway) |
| Daily widgets (gold, weather, rashifal…) | `sidebarWidgets` | **no**: daily content, not settings |
| E-paper editions | `epaperSettings` | **no**: content (PDF list) |
| AI provider choice | `apiConfig` | **no** |
| Revision numbers | `revisions` | **no** |

No secrets are stored in settings (the rules refuse API keys there), so no secret can be in a file.

File shape (`format` `khabri-dost-settings`, `version` 1):

```json
{ "format": "khabri-dost-settings", "version": 1, "exportedAt": "2026-12-07T10:00:00.000Z",
  "site": "example.com", "checksum": "<sha-256 of JSON.stringify(parts)>", "parts": { "themeOptions": { … } } }
```

File name: `settings-<site>-<yyyy-mm-dd>.json`; a backup copy is `settings-<site>-backup-<date>.json`.

## Import checks

Whole file refused (nothing changes): larger than 1 MB, not JSON, wrong `format`, other `version`, no `parts`.

Per part:

| Check | Result |
|---|---|
| Links (logo, favicon, social, category images, popup, ad banners and links, announcement, share image, other editions) must be `https://…` or `/path` | Error: part cannot be imported |
| Brand and category colours must be `#rrggbb` | Error |
| Google Analytics, Tag Manager, AdSense publisher ID, verification codes must match their formats | Error |
| Trending tags must be a list of words | Error; more than 12 are cut to 12 (warning) |
| Theme option out of range or not on the list | Warning; the allowed value from `themeOf()` is used and the warning names the range |
| Unknown theme option | Warning; skipped |
| `/path` links | Warning: the file must exist on this site too |
| Unknown part (for example `sidebarWidgets`) | Listed as "Not imported" |
| Checksum does not match | Warning banner: the file was changed or damaged; import still possible after review |

The preview lists, per part, every setting that would change with its current and imported value. Every part checkbox
starts **unticked**; parts with errors or no changes cannot be ticked. A file from another site can carry that site's
AdSense or Analytics IDs: the Google part is never ticked for you.

## Applying an import or a restore

1. A backup of the current values of the chosen parts is written to `settings_backups/{id}` (reason `before import`
   or `before restore`) and also downloaded. A part not saved yet is backed up empty, so restoring it returns the defaults.
2. The chosen parts are written in **one** transaction (`patchPortalSettings`): all parts or none.
3. The transaction compares revision numbers with those read when the file was checked. If anyone saved one of these
   parts since, nothing is written and the admin is asked to choose the file again.
4. `/api/content/changed` clears the server caches; the public site shows the change within a minute.
5. The activity log gets `settings_imported` / `settings_restored` with the part names, the source site and the
   backup id. Downloads log `settings_exported`. No values go into the log.

## Backups

- Listed newest first (15 most recent) with date, reason, parts and who saved them. Each can be downloaded or restored.
- "Save a backup now" stores all eight parts (reason `manual`).
- Rules: admins create and read; the document must name its creator (`byUid`), use the server time, a known reason and
  only the known fields; **nobody may change or delete a backup**.
- Backups are never deleted by the app. Each is at most the size of the settings it copies. Clearing old ones is a
  manual job in the Firebase console (recommendation: keep at least the last 20).

## Not included

- Stories, users, media, comments, daily widgets, e-paper.
- Merging single settings from a part: a part is imported whole (the preview shows each change).
