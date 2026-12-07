# Admin settings: activity log

The newsroom already had an activity log (`activity` collection, Users › Activity log). Settings use it as follows.

## Rules (verified)

- **Create:** any active staff member, only with the fields `action`, `target`, `targetId`, `byUid`, `byName` and `at`.
  - `byUid` must be the signed-in user.
  - `at` must be the server time.
  - `action` must be one of the listed actions.
  - `target` can be at most 300 characters.
- **Read:** administrators only.
- **Update and delete:** nobody. Entries cannot be edited.

## Settings entries

| Action | When | `target` |
|---|---|---|
| `settings_saved` | a save from Settings, Google services, Daily widgets or E-paper | the changed settings, for example `themeOptions.annOn, headerFooter.logoUrl … and 4 more` |
| `ads_saved` | a save from Ad slots | the changed ad fields |
| `settings_exported` | settings downloaded (export/import PR) | the parts exported |
| `settings_imported` | an import applied (export/import PR) | the parts and the backup id |
| `settings_restored` | a backup restored (export/import PR) | the parts and the backup id |

Values are never written to the log, so no secret or personal data ends up there. The previous values of an import or restore are kept in the backup it creates (export/import PR).

## Not built (recommendation)

- Old and new value for every field in each entry. This would need a separate admin-only collection, because the log's fields are fixed and short.
- Filters by admin, date or section on the Activity screen. Today the list is newest first, with the actor and the target text.
