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

### Batch E: site tools
- 301 redirects manager (old URL → new URL), for moved or renamed stories.
- Export: download all stories as JSON/CSV (backup).
- Site health: stories with missing image alt text, broken images, no description.

### Needs the owner's decision first
- **Comments**: on or off, and who moderates.
- **Auto-share to social**: needs the owner's own account tokens.
- **"Add as preferred source on Google" button** in the byline (seen in the reference screenshot): a real Google feature; needs the site's live domain.
- **Bookmarks**: kept in the reader's browser only, or not at all.

### Asked for by the owner (Dec 2026), not built yet
- **White-label**: run one copy of the site per domain, like a WordPress theme. Brand name, domain, owner emails and logos come from setup, not code.
- **Categories**: add, rename and remove categories from the admin (today the list is fixed in code).
- **Pages**: create and manage static pages (About, Contact and others) in bulk.
- **Theme options**: WordPress news-theme style sub-settings (header layout, homepage blocks, article layout, typography, colours). Only options that change the public site. Dark mode conflicts with the light-only rule in `CLAUDE.md`; the owner decides.
- **Advanced SEO**: per-category and per-tag titles, redirects, schema options.
- **Social media**: auto-post to Telegram, Facebook, X (needs the owner's own bot or account tokens).
- **Import / export and backup**: stories, media list and settings as JSON/CSV; import from WordPress.
- **Code and speed tidy-up**.

## Suggested order
White-label (with categories) → theme options → E (backup, import/export, redirects, site health) → pages → SEO, social. One pull request per batch, each with tests and screenshots.
