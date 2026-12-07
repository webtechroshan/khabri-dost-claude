# Admin settings: implementation plan

Stacked pull requests, one topic each. Nothing is merged or deployed without the owner.

| Step | PR | Contents | Status |
|---|---|---|---|
| 1 | `claude/settings-safety` | Patch-only saves with revision numbers and conflict note; unsaved-change warnings on all settings screens; e-paper rule for editors; hide-from-Google fix; one link rule; changed settings in the activity log; generated and tested inventory; these docs | Built, tested |
| 2 | `claude/settings-backup` | Settings › Backup & move: export, import with preview and section choice, automatic backup before an import, restore from backups, activity entries; shared Save sends only changed parts | Built, tested |
| 3 | later | Settings search across all 287 controls (the inventory already lists label, page and group); per-field “reset to default” for theme options | Recommendation |
| 4 | later | Value checks for the main parts in `firestore.rules`; old and new values in an admin-only change history | Recommendation |
| 5 | when needed | Settings version in the feed, for several server instances; staff records keyed by user id | Recommendation |

## Things that must stay true (checked by tests)

- The 271 controls from the flow chart all exist (`settings-inventory.test.ts`).
- Every stored setting is used by the site (same test).
- A stale screen cannot overwrite a newer save (`settings-save.test.ts`).
- Editors can change only the e-paper part (rules test).
- Settings backups are admin-only and can never be changed or deleted (rules test).
- An import never includes widgets, e-paper or `apiConfig`, and refuses unsafe links, colours and Google IDs (`settings-transfer.test.ts`).
