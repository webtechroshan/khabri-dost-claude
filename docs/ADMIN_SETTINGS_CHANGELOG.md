# Admin settings: changelog

All changes are on stacked branches; nothing is merged or deployed.

## `claude/settings-safety` (base: `claude/settings-3b`)

- Saves write only the parts being saved, in a transaction with per-part revision numbers. A stale page gets a conflict
  note ("Load the latest saved settings" / "Save mine anyway") instead of overwriting someone else's save. (RC1, RC2)
- Unsaved-changes warning on Settings, Ads, Google and Widgets; Save is off when nothing changed; the Save bar names the
  pages with changes. (RC5)
- One link rule (`linkOk`: `https://…` or `/path`) for settings, ads, announcement, share image and edition links. (RC6)
- "Hide the whole site from Google" uses noindex (meta tag and `X-Robots-Tag`) and keeps crawling allowed; turning it
  or maintenance on asks first; a warning shows while it is on. (RC3)
- Editors can save the e-paper edition list (rules allow only `epaperSettings` for them). (RC4)
- Activity log names the settings that changed. (RC7)
- Generated 271/287 settings inventory with a test that every control is wired to the public site. (RC8)
- Removed the unused `handleUpdateSettings`. (RC9)
- Docs: deep audit, inventory, save flow, database map, roles, security, public data flow, cache strategy, audit log
  spec, implementation plan.

## `claude/settings-backup` (base: `claude/settings-safety`)

- New screen Settings › Backup & move: download settings, import from a file with a checked preview, automatic backup
  before every import or restore, restore from a backup, manual backup. Spec: `ADMIN_SETTINGS_EXPORT_IMPORT_SPEC.md`.
- New `settings_backups` collection (admins only, never changed or deleted) and three activity actions:
  `settings_exported`, `settings_imported`, `settings_restored`.
- The shared settings Save now sends only parts that really changed, so two admins on different settings pages no
  longer clash. (RC10)
- A restore can undo the first import of a part that had never been saved. (RC11)
