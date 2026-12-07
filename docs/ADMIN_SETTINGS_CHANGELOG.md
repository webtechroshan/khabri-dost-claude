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

## `claude/settings-search` (base: `claude/settings-backup`)

- "Find a setting" box at the top of the newsroom menu: searches the 287 settings by name, section, page or stored
  name; opening a match goes to its page, scrolls to the setting, marks it and puts the cursor in it. Staff only see
  settings on pages they can open. Keyboard: arrows, Enter, Escape.
- "Reset to defaults" on each theme section that has changed values (asks first; nothing is saved until Save).

## `claude/design-polish` (base: `claude/settings-search`)

- Public site: no hidden sideways overflow on phones (home main column, article byline, previous/next links).
- Newsroom on phones: name hidden in the top bar, tabs scroll with a fade, story tables show "views" after the number;
  dates no longer wrap on wider screens.
- The layout test now also measures overflow inside `.kd-app`, `main` and `.kd-main-col` (the page hides it from
  `scrollWidth`).
- Review fixes: unchanged settings screens reload after another save (RC12); editors can bump only the e-paper revision
  (RC13).
