# Newsroom admin vs a WordPress news site: gap plan

The owner asked for the admin, editorial, media, staff and settings screens to have "full options, like WordPress news sites". This note lists what the newsroom has today, what WordPress-style news admins have that we lack, and batches to build it. Batches A to D are built; the owner picks the order of the rest.

Rule kept from `CLAUDE.md`: show only settings that change the public site. WordPress options with no effect here (permalinks, themes and plugins, admin colour schemes, "discourage search engines", timezone; the site is fixed to IST) are left out on purpose.

## What exists today (15 screens)

| Area | Screen | Has |
|---|---|---|
| Overview | Dashboard | To-do list, recently changed stories |
| Editorial | News, Edit article | Status filter, bulk actions, editor with SEO fields, scheduling, revisions, corrections, gallery, media picker, tags |
| Editorial | Live | Live blogs |
| Editorial | Inbox | Reader submissions |
| Media | Media library | Image upload and pick |
| Staff | Users & roles | Google-account staff, 11 roles (super admin → analyst), Active/Suspended, what each role can do |
| Staff | Activity log | The newest 300 actions (administrators) |
| Money | Ads | Ad slots, AdSense, ads.txt |
| Readers | Audience | Newsletter signups |
| Search | SEO & sitemaps | Google Analytics, Search Console, feeds, stories that need fixing |
| Site | Settings | Branding, navigation, homepage (trending, popup), **article page (new)**, contact, social, policies |
| Site | Widgets, E-paper | Daily widgets, e-paper editions |

## Gaps, grouped into batches

### Batch A: editorial workflow (built)
- Trash and restore instead of hard delete. Editors move stories to the trash (hidden from readers); Restore puts a story back as a draft. Only administrators delete for good, and the Trash tab offers to delete stories older than 30 days. Nothing is deleted automatically: the server's admin credential is only for scheduled publishing.
- "Someone has this open" warning in the editor (`locks` collection, refreshed every minute, ignored after 3 minutes). Advisory: it warns, it does not block.
- Internal notes on a story (`notes` under each article): only editors and the writer read them; notes are never edited. Editors can send a story under review back to the writer with a note.
- Review queue: the In review tab lists the oldest submission first and shows how long each has waited.
- Scheduled tab: a 14-day list by India date above the table.

### Batch B: categories, tags and writers (built)
- Tags screen (editors): every tag on the newest 200 stories with counts and near-duplicate hints; rename, merge into an existing tag, or remove from every story. Only the `tags` field is written, so "Updated on" dates do not change.
- Category descriptions in Settings → Navigation: shown under the category heading and used as the meta description.
- Writers and editors table on the profile screen (editors): every saved profile with story count and missing items; Edit opens it in the form. Members appear after their profile is saved once.

### Batch C: media (built)
- Find by title, alt text or credit; filter by type (images / videos) and month. Alt text and credit are edited on each file; picking a library image in the editor fills the photo credit.
- "Used in N stories" (the newest 200 the newsroom loads), plus a note when site settings or a live blog use the file. Remove is off for files in use and deletes only the library entry; files stay on disk.
- MP4/WebM upload up to 50 MB, checked by its bytes and saved as sent (no transcoding). Stories have a Video field (YouTube link or library video); the article page plays it in place of the lead photo.

### Batch D: staff and audit (built)
- Activity log (administrators): who created, edited, submitted, published, scheduled, unpublished, trashed, restored or deleted which story; staff, settings, ads and media changes. Entries are write-once (`activity` in `firestore.rules`: the writer must be the signed-in member, the time is the server's, nobody can edit or delete). Written by the newsroom in the browser, so it records what the newsroom app does, not edits made outside it.
- Deactivate: already there as the Active/Suspended switch on Users & roles; the rules block a suspended member, and their stories stay.
- "What each role can do" table on Users & roles, built from the same role levels the rules use.

### Built since (Dec 2026)
- Redirects (SEO › Redirects), page and category SEO (SEO › Page SEO), settings backup / import / restore (Settings › Backup & move), Google services and speed check, categories and sub-categories (News › Categories), WordPress story import, story addresses `/<category>/<words>` with 301s from old links. White-label is in progress in another session.

## Second comparison, 14 Dec 2026 (WordPress + Rank Math + news theme)

Compared with a full WordPress news admin (Posts, Pages, Media, Comments, Appearance, Users, Tools, Settings, Rank Math, Site Kit, post-views and theme options). The reference site's admin asked for a sign-in in the browser this session could use, so the comparison uses the standard WordPress, Rank Math and news-theme screens, not that site. Same rule: only what changes the public site or the newsroom's daily work; WordPress plumbing (plugins, themes, permalinks, updates, admin colours) is left out.

### Already matched
Posts list (status tabs, search, category filter, sort, columns on/off, per-page, bulk publish / unpublish / category / trash / delete), editor (SEO title, description, keywords, canonical, noindex, social title and image, slug, schedule, revisions, corrections, gallery, video, related stories, breaking / pinned / editor's pick / trending flags), trash and restore, review queue, notes, edit lock, categories and tags, media library with filters and "used in", users and roles, activity log, ads and ads.txt, menus and theme options, widgets, SEO checks, sitemaps and feeds, redirects, page SEO, settings backup, Google services, most-read (post views).

### Batch F: stories list and dashboard (small)
- Quick edit in the list: title, address words, category, tags, status, without opening the editor.
- Duplicate a story as a new draft.
- Filter by writer and by month.
- Dashboard "At a glance": counts of published, drafts, in review, scheduled, trash; a quick-draft box (title + text → draft).

### Batch G: story export (backup) — built first, see below
- Download all stories (or the filtered list) as JSON (complete, re-importable) or CSV (spreadsheet). Trash left out unless ticked.

### Batch H: pages
- Static pages (About, team, advertise, any page): title, address, body in the same editor, SEO fields, draft / published, shown at `/<address>`, optional link in the footer menu. Policy pages stay where they are.

### Batch I: SEO tools (Rank Math style)
- 404 log: addresses readers asked for that do not exist, with counts, and one click to turn one into a redirect.
- IndexNow ping on publish and update (Bing, Yandex; Google does not use it). The key is public by design, not a secret.

### Batch J: media extras
- Select many files and remove the unused ones at once.
- Rotate and crop an image before saving it.

### Needs the owner's decision first
- **Comments**: on or off, and who moderates (WordPress has them; we do not).
- **Auto-share to social**: needs the owner's own account tokens.
- **Private / password-protected stories**: WordPress has them; news sites rarely use them.
- **Dark mode**: conflicts with the light-only rule.

## Suggested order
G (done) → F → H → I → J. One pull request per batch, each with `npm run check` passing.
