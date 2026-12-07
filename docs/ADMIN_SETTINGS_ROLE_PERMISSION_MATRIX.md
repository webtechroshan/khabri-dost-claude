# Admin settings: roles and permissions

Verified in `firestore.rules`, `src/utils/roles.ts` (these two lists must stay identical) and `src/components/newsroom/menu.ts`.

## How a person gets a role

1. They sign in with Google. Only verified emails count.
2. Their role comes from `staff/{lower-cased email}`, and only when that record's `status` is `active`.
3. The owner emails in `OWNER_EMAILS` are always administrators. This is the bootstrap, so the first admin can invite everyone else.
4. The newsroom listens to the staff record live, so a role change or suspension takes effect at once. The rules read the record on every write, so the server side enforces it too.

## Role levels

| Level | Roles |
|---|---|
| Administrator | `super_admin`, plus the owner emails |
| Editor | `editor_in_chief`, `senior_editor`, `editor`, `sub_editor`, plus administrators |
| Staff | `reporter`, `journalist`, `contributor`, `fact_checker`, `seo_manager`, `analyst`, plus editors |
| Reader | Everyone else, signed in or not |

## Settings permissions

| Action | Admin | Editor | Staff | Reader | Enforced by |
|---|:-:|:-:|:-:|:-:|---|
| Read settings (public document) | ✓ | ✓ | ✓ | ✓ | rules: `allow read: if true` |
| Open and save Settings (17 pages) | ✓ | – | – | – | rules `isAdmin()` + screen `<Denied>` |
| Ad slots, Google services, Daily widgets | ✓ | – | – | – | rules `isAdmin()` + screen `<Denied>` |
| E-paper editions (only the `epaperSettings` part) | ✓ | ✓ | – | – | rules: an editor may change only `epaperSettings` and `revisions` |
| Upload e-paper PDF (server route) | ✓ | ✓ | – | – | `requireRole('editor')` |
| Clear public caches (`/api/content/changed`) | ✓ | ✓ | – | – | `requireRole('editor')` |
| Settings › Backup & move: download, import, restore, read and create backups | ✓ | – | – | – | rules on `settings_backups` (`isAdmin()`, own uid, server time, known fields) + screen `<Denied>` |
| Change or delete a settings backup | – | – | – | – | rules: `allow update, delete: if false` |
| Read the activity log | ✓ | – | – | – | rules `isAdmin()` |
| Write an activity entry | ✓ | ✓ | ✓ | – | rules: fixed fields, own uid, server time |
| Edit or delete an activity entry | – | – | – | – | rules: `allow update, delete: if false` |
| Create or change administrators | owners only | – | – | – | rules on `staff/{email}` |

Hiding a menu item never counts as protection. Every row above is enforced by the rules or a server route.

## Recommendations (not built)

- **Settings for a group only** (for example “SEO manager may edit SEO settings”). This needs field-scoped rules like the e-paper rule above, one per group. Add a group only when the owner asks for it.
- **Staff keyed by user id instead of email.** A changed Google email would then keep its role. This needs a migration:
  1. copy each record to `staff_uid/{uid}` on first sign-in;
  2. switch the rules to read both;
  3. remove the email path later.

  Not urgent: today, emails are lower-cased on both sides, and a suspended or deleted record blocks access at once.
