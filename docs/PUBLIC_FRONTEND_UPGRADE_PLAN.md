# Public frontend upgrade plan: restore the original design, made safe

**Goal (owner, 3 Dec):** bring back the original homepage and article page look and features
(`docs/design-blueprint/screenshots/existing/`, commit `6c9b022`). Keep the new site's security, speed, SEO and
real-data rules.

The status of each feature is in `PUBLIC_FRONTEND_FEATURE_PARITY.md`.

**How the work is delivered:** one batch per stacked PR, each with tests and 390/1366 screenshots. Testing uses the
emulator only. No batch is merged or deployed without the owner.

| # | Batch | Feature IDs / backlog items | Notes |
|---|---|---|---|
| 1 | Reading sizes + Spotlight (this PR) | typography, FE-HOME-001, item 5 | Done: 18/20px tokens; slider, featured panel and bottom-to-top brief panel |
| 2 | Original header | FE-HEADER-001/002/003, item 13 | Done (PR after #28): utility pills, social icons, search box, red home and live buttons, states dropdown, #tag row (editor-entered) |
| 3 | Phone navigation | FE-HEADER-004, FE-FOOTER-001, items 16 and 17 | Done (PR after #34): bottom bar (होम, ताज़ा, शॉर्ट्स, ट्रेंडिंग, प्रोफ़ाइल), profile sheet, redesigned drawer |
| 4 | Original article page | FE-ARTICLE-001/002/005, item 2 | Done (PR after #29): card layout, A−/A+, print/PDF, read count, photo carousel, sidebar briefs, LinkedIn + email share. Save waits for the bookmarks answer |
| 5 | Homepage sections | FE-HOME-002/003/004/005 | Done (PR after #31): states bar, trending in 4 styles (Settings → Homepage), feed tabs + "और ख़बरें", 9-category grid |
| 6 | Ads | AD-001, AD-002, item 6 | Done (PR after #32): 8 configurable slots covering the original 11 (three sticky ads merged into one dock), phone sizes, device targeting, sticky dock with close / minimise / restore |
| 7 | Widgets on real data | UTIL-POLL/RASHIFAL/GOLD/SILVER | Done (PR after #30): Newsroom → Daily widgets, poll_votes rules + test, honest labels, hidden when the data is missing or old. Official social logos added in the same PR |
| 8 | Media | FE-HOME-006/007, items 3, 4 and 9 | Done (PR after #33): video player + playlist (click-to-load YouTube, MP4 links), shorts row + `/shorts` page (item 3), photo gallery + lightbox (item 4). MP4 upload (item 9) still to do |
| 9 | Reader tools | UTIL-GAME-001, UTIL-READER-001/002/004 | Audio TTS and homepage popup: done (PR after #35). Sudoku next. AI quick read waits for the owner (a public AI route costs money per reader) |
| 10 | Social | SOCIAL-001, items 15 and 18 | Social links list; auto-share once the owner gives platforms and tokens |
| 11 | People and the rest | items 14, 7, 8, 10, 11, 12; FE-PAGE-001/003, FE-ARTICLE-003/004 | Writer beats (real people only), calendar archive, clippings, comments (after a moderation decision) |

**Owner questions still open:**
1. Bookmarks in browser storage, OK?
2. Auto-share: which platforms, and who creates the tokens?
3. The real writer list.
4. Comments: on or off, and who moderates?

**The remaining deliverables are written as each batch lands:**
- component catalog
- widget status
- integration audit
- responsive results
- preservation report
- changelog
