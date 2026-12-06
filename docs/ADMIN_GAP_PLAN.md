# Newsroom admin vs a WordPress news site: gap plan

The owner asked for the admin, editorial, media, staff and settings screens to have "full options, like WordPress news sites". This note lists what the newsroom has today, what WordPress-style news admins have that we lack, and batches to build it. Nothing here is built yet; the owner picks the order.

Rule kept from `CLAUDE.md`: show only settings that change the public site. WordPress options with no effect here (permalinks, themes and plugins, admin colour schemes, "discourage search engines", timezone; the site is fixed to IST) are left out on purpose.

## What exists today (13 screens)

| Area | Screen | Has |
|---|---|---|
| Overview | Dashboard | To-do list, recently changed stories |
| Editorial | News, Edit article | Status filter, bulk actions, editor with SEO fields, scheduling, revisions, corrections, gallery, media picker, tags |
| Editorial | Live | Live blogs |
| Editorial | Inbox | Reader submissions |
| Media | Media library | Image upload and pick |
| Staff | Users & roles | Google-account staff, 11 roles (super admin → analyst) |
| Money | Ads | Ad slots, AdSense, ads.txt |
| Readers | Audience | Newsletter signups |
| Search | SEO & sitemaps | Google Analytics, Search Console, feeds, stories that need fixing |
| Site | Settings | Branding, navigation, homepage (trending, popup), **article page (new)**, contact, social, policies |
| Site | Widgets, E-paper | Daily widgets, e-paper editions |

## Gaps, grouped into batches

### Batch A: editorial workflow
- Trash and restore instead of hard delete (30-day bin).
- Edit lock: "another editor has this story open", so two editors don't overwrite each other.
- Editor notes on a draft (internal, never public) and "send back to reporter".
- Review queue: stories waiting for an editor, oldest first.
- Calendar view of scheduled stories.

### Batch B: categories, tags and writers
- Tags screen: rename, merge duplicates, delete unused.
- Category descriptions (shown on category pages, good for SEO).
- Writer profiles edited in one place: photo, bio, social links, role. Today these live on each article.

### Batch C: media
- Search and filter by type and date; edit alt text and credit after upload.
- "Used in N stories"; delete only unused files.
- MP4 upload (backlog item 9), with a size limit.

### Batch D: staff and audit
- Activity log: who published, edited or deleted what, and when.
- Deactivate a staff member without deleting their stories.
- A read-only table of what each role can do.

### Batch E: site tools
- 301 redirects manager (old URL → new URL), for moved or renamed stories.
- Export: download all stories as JSON/CSV (backup).
- Site health: stories with missing image alt text, broken images, no description.

### Needs the owner's decision first
- **Comments**: on or off, and who moderates.
- **Auto-share to social**: needs the owner's own account tokens.
- **"Add as preferred source on Google" button** in the byline (seen in the reference screenshot): a real Google feature; needs the site's live domain.
- **Bookmarks**: kept in the reader's browser only, or not at all.

## Suggested order
A → C → B → D → E, one pull request per batch, each with tests and screenshots.
