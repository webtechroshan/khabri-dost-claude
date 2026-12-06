# Public frontend feature parity (original AI Studio build vs current)

Source: `docs/KHABRI_DOST_ORIGINAL_FEATURES_MASTER_SPEC.md` (52 feature IDs). The original code is git commit `6c9b022`.
Screenshots of the original are in `docs/design-blueprint/screenshots/existing/`.
Audit date: 3 Dec 2026, branch `claude/original-parity`.

**Owner direction (3 Dec):** the original homepage and article page design was right. Restore that look and its
features. Improve and secure them, and fix the issues. Do not turn the site into a plain news template.

**Hard rules that still apply:** real data only. That means no fake poll counts, no generated Rashifal, no gold or
silver rates from constants and no simulated viewer counts. There is no secret in the public `settings` collection,
and `firestore.rules` remains the security boundary.

Status key:
- **Done**: present and working.
- **Partial**: present, but some of the original is missing or it looks different.
- **Missing**: not in the current code.
- **Changed**: deliberately replaced for security or honesty; the reason is given in the row.
- **Owner**: waits on an owner decision or credential.

## Public frontend

| ID | Feature | Original | Current implementation | Desktop | Mobile | Backend/data | Required action |
|---|---|---|---|---|---|---|---|
| FE-HEADER-001 | Header + top utility strip + centred masthead | Working | **Restored (batch 2)**: utility pills (लाइव red, ई-पेपर, ख़बर भेजें), round social icons from Settings → Social, centred wordmark with brand dots, desktop search box (search icon on phones), red होम pill and red लाइव कवरेज button | Done | Done | settings | Editions/city picker and the live clock left out (no real editions; a ticking clock costs re-renders). Bookmarks pill waits for the owner question |
| FE-HEADER-002 | Mega menu + 5-region states menu + All-States modal | Working | **Partly restored (batch 2)**: राज्य dropdown panel with the 14 states that have pages (`/category/state/<id>`), closes on Escape or an outside click | Done | Partial | `SUBCATEGORIES.state` | Category preview mega menu; states without a page are not listed (no empty pages) |
| FE-HEADER-003 | Breaking marquee + trending hashtags | Working | Breaking + trending tickers (PR #27); **#tag chip row restored (batch 2)** on the homepage, editor-entered in Settings → Navigation, each opens a search | Done | Done | `settings.trendingTopics` | — |
| FE-HEADER-004 | Mobile slide-over drawer | Working | **Redesigned (batch 3, item 17)**: quick-action grid (लाइव, वीडियो, शॉर्ट्स, ई-पेपर, ख़बर भेजें, संग्रह), WhatsApp/Telegram channel cards, categories with subcategory chips (states), compact info links, social logos row, 44px tap targets | Done | Done | settings | — |
| FE-HOME-001 | 3-column Spotlight: slider, stack, brief ticker | Working | **Restored in this PR**: `Spotlight.tsx`, with a pausable slider (reduced-motion safe), a "ख़ास ख़बरें" panel and a numbered "बड़ी सुर्खियाँ" panel that scrolls bottom-to-top | Done | Done | articles | Admin layout settings for the slider count (later) |
| FE-HOME-002 | Regional states filter bar | Working | **Restored (batch 5)**: "राज्य:" chip strip under the trending section, listing only states that have stories; each opens `/category/state/<id>`; "सभी राज्य ›" opens the state page | Done | Done | `subcategory` | No 36-state directory: states without a page would be empty |
| FE-HOME-003 | Trending section, 4 styles | Working | **Restored (batch 5)**: under the Spotlight. Stories marked "Trending" in the editor, then the most-read of the last 7 days (real counts only). Settings → Homepage picks the style (1+4, grid, numbered list, sideways row), count and heading. The sidebar "most read" list hides on the homepage when this shows | Done | Done | `viewsCount`, `isTrending` | — |
| FE-HOME-004 | Feed + sticky utility sidebar | Working | **Restored (batch 5)**: "ताज़ा ख़बरें" with category tabs and "और ख़बरें" (6 at a time); at the end of a tab, a link to the full category page. Sidebar has the widgets (batch 7) | Done | Done | articles | — |
| FE-HOME-005 | Top categories 9-grid | Working | **Restored (batch 5)**: "श्रेणियों की ख़बरें", up to 9 categories in nav order, 3 stories each with a "सभी देखें" link; 3 columns on desktop, 1 on phones. Replaces the old lead + list blocks | Done | Done | articles | — |
| FE-HOME-006 | Video studio (player + playlist) | Working | **Restored (batch 8)**: player + side playlist (6 latest stories with a video link). YouTube loads only after a click (privacy-enhanced embed, no YouTube request before that); MP4/WebM links play in the browser player. Shorts row ("शॉर्ट्स: एक मिनट में ख़बर") opens the new `/shorts` page | Done | Done | `videoUrl` | MP4 upload to the server (backlog item 9) is still to do; YouTube and MP4 links work now |
| FE-HOME-007 | Photo gallery + lightbox | Working | **Restored (batch 8)**: "फ़ोटो गैलरी" lists stories with 2+ photos (4 columns on desktop, swipe row on phones); a card opens a full-screen lightbox (←/→ keys, Esc, captions, "पूरी ख़बर पढ़ें") | Done | Done | `galleryImages`, `galleryCaptions` | — |
| FE-CARD-001 | Card variants + bookmark/quick-read/quick edit | Working | `StoryCard` with 4 variants | Partial | Partial | — | Bookmark, read-later and quick-read buttons (after the owner answers the storage question); staff quick edit links to the newsroom |
| FE-ARTICLE-001 | Article reader, hero carousel, rich parser | Working | **Restored (batch 4)**: crumb bar (← होम / category), white rounded article card on a grey page, red category badge + location chip, tools (A−/A+, प्रिंट / PDF, real read count), deck in a red-ruled box, photo carousel with 1/N counter when `galleryImages` exist; parser unchanged | Done | Done | articles | Save (bookmark) button after the owner answers |
| FE-ARTICLE-002 | Sidebar brief ticker on the article page | Working | **Restored (batch 4)**: the same numbered "बड़ी सुर्खियाँ" panel as the homepage (`BriefPanel`), 10 latest stories | Done | n/a | articles | — |
| FE-ARTICLE-003 | E-paper clipping generator | Working | — | Missing | Missing | — | Client-side clipping card (canvas) |
| FE-ARTICLE-004 | Comments + emoji reactions | Working | — | Missing | Missing | new collections | **Owner**: comments need moderation. Reactions use per-browser dedupe and rules that allow only increments |
| FE-ARTICLE-005 | Related stories + mobile sticky bar | Working | Related ("यह भी पढ़ें") + mobile share bar | Done | Done | — | Ad mode for the sticky bar (with AD-002) |
| FE-PAGE-001 | Archive + Hindi calendar | Working | `/archive` filter list | Partial | Partial | articles | Calendar with dots on dates that have articles |
| FE-PAGE-002 | Live coverage desk | Working | `/live` timeline + event switcher | Done | Done | `liveBlogs` | Original styling |
| FE-PAGE-003 | E-paper reader + page clipping | Working | `/epaper` reader, upload in the newsroom | Partial | Partial | `server/epaper.ts` | Page clipping |
| FE-PAGE-004 | Citizen reporter submission | Working | `/submit-news` form → newsroom Inbox | Done | Done | Firestore + rules | — |
| FE-PAGE-005 | Legal / policy hub | Working (12) | 10 policies + About + Contact (12 pages) | Done | Done | settings text | — |
| FE-FOOTER-001 | 4-column footer + mobile bottom nav | Working | Footer + **new phone bar (batch 3, item 16)**: होम, ताज़ा (`/archive`), शॉर्ट्स (`/shorts`), ट्रेंडिंग (`/category/trending`, local list: pinned, marked, most read), प्रोफ़ाइल (sheet with quick links, channel cards, newsletter, newsroom sign-in) | Partial | Partial | settings | Footer accordion (item 1); bookmarks in the profile sheet wait for the owner |

## Reader utilities and sharing

| ID | Feature | Original | Current | Required action (real data only) |
|---|---|---|---|---|
| UTIL-POLL-001 | Opinion poll | Working, but with fake vote counts | **Restored (widgets batch)**: the editor sets it in Newsroom → Daily widgets. Votes go to `poll_votes/{pollId}`, and the rules allow only +1 on one option (rules test). One vote per browser (localStorage `kd-poll-<id>`), labelled "पाठकों की राय, वैज्ञानिक सर्वे नहीं". Changing the question starts a new poll from zero |
| UTIL-RASHIFAL-001 | Daily Rashifal | Working, but the text came from a generator | **Restored (widgets batch)**: the editor types the text for each sign and the date. It is shown only on that date and labelled "मनोरंजन हेतु". No generator |
| UTIL-GOLD-001 / UTIL-SILVER-001 | Gold (24K/22K/18K) and silver | Rates came from constants | **Restored (widgets batch)**: the editor enters the rates, city, source and date. Readers see "अपडेट" and "स्रोत", plus a note to confirm with their jeweller. Hidden when older than yesterday |
| UTIL-GAME-001 | Daily Sudoku | Working | Missing | Port the client-side generator (seeded by date). No server needed |
| UTIL-READER-001 | AI quick read | Working | Missing | Server AI route (server key only). Show only what the AI returned, and keep the result with the article |
| UTIL-READER-002 | Audio news (hi-IN TTS) | Working | **Done (batch 9a)**: "सुनें" in the article tools; pause / resume / stop, speed 0.8x–1.5x; reads in sentence chunks; hidden when the device has no Hindi voice; stops on leaving the story |
| UTIL-READER-003 | Bookmarks / read later | Working (localStorage) | Missing | **Owner**: can these be kept in browser storage? |
| UTIL-READER-004 | Homepage popup | Working | **Done (batch 9a)**: native dialog set in Newsroom → Settings → Homepage (5 types, title, text, image, button, delay 0–30 s, once per visit or every visit). Off by default; https or on-site links only; the newsletter type shows the signup form |
| SOCIAL-001 | Share + official channels (official logos from simple-icons, CC0; LinkedIn has no logo there, so it stays a text button) | Working | Article: WhatsApp, Facebook, X, Telegram, copy, native share | Article: LinkedIn, email and print/PDF added (batch 4); phone bar keeps 4 apps + link + native share. Still to do: social links list with add/remove (item 15); auto-share (item 18, **Owner**: platforms and tokens) |

## Ads

| ID | Feature | Current | Required action |
|---|---|---|---|
| AD-001 | 11 slots, per-device | **Restored (batch 6)**: 8 slots in Newsroom → Advertisements: header leaderboard (728×90 / phones 320×50), sidebar top, sidebar middle (300×250), sidebar sticky (300×600), in-content, article top (728×90 / 320×50), article end (336×280), sticky bottom bar. Each slot: "Show on" all / desktop / phones, direct image (optional phone image) or AdSense unit. Links must be https:// or /. The original AD-009/010/011 (three sticky ads) are one dock, so readers never get three stacked ads | Owner-entered codes only; nothing shows until a slot is configured |
| AD-002 | Sticky footer ad with close / minimise / restore | **Restored (batch 6)**: fixed bar, close (×) and minimise (−) on the left; "विज्ञापन दिखाएँ" brings it back; the choice lasts for the browser session. On phones it sits above the bottom menu / share bar. Hidden in print | Off when no ad is set |

## Publishing, admin and backend

| ID | Feature | Current | Status / action |
|---|---|---|---|
| PUB-001 / PUB-002 | Rich article editor, visual + HTML | Newsroom `ArticleEditor` + `BodyEditor` (visual / HTML) | Done |
| PUB-003 | Quick publisher desk (5 tabs) | Newsroom (new article, Inbox for citizen news) | Partial: the Google Trends tab needs an external API (**Owner**) |
| ADMIN-001 | Admin shell | Newsroom, 13 screens | Done (one shell instead of three) |
| ADMIN-002 | Brand customiser | Settings: name, logo, colour | Partial |
| ADMIN-003 | Typography studio (16 fonts) | Fixed Noto fonts; reading sizes are now tokens | Changed: Devanagari readability and speed. Reading size is controlled by the `--kd-fs-*` tokens |
| ADMIN-004 | Media library | Newsroom media | Done |
| ADMIN-005 | Users and roles | Newsroom Users (roles from `staff/{email}`) | Done |
| ADMIN-006 | Security hub, backup/restore | — | Missing: export from the Firebase console; an in-app restore is risky. **Owner** |
| ADMIN-007 | API keys page | — | Changed: keys live only in server env, never in Firestore |
| ADMIN-008 | SEO audit, sitemap, bulk SEO | Newsroom SEO screen + server sitemaps | Done |
| ADMIN-009 | Subscribers, push, popups | Audience screen | Popup settings: done (Settings → Homepage, batch 9a) |
| BACKEND-001 | AI proxy | `/api/ai/generate-seo-meta` | Partial: quick-read route to add |
| BACKEND-002 | E-paper PDF upload | `server/epaper.ts` | Done |
| BACKEND-003 | Sitemaps, news sitemap, RSS, robots | `server/seo.ts` | Done |
| BACKEND-004 | Citizen news, slugify, social webhook | Citizen news through Firestore + rules | Partial: webhook dispatch with item 18 |
| BACKEND-005 | Firestore realtime + rules | `subscribeToArticles`, `firestore.rules` | Done (rules tested, 20/20) |

## Typography (owner request)

The central tokens in `src/index.css` are:

| Token | Value |
|---|---|
| `--kd-fs-body` | 18px (was 16) |
| `--kd-fs-prose` | 18px on phone, `--kd-fs-prose-lg` 20px from 768px (was 17 / 18) |
| A+ / A++ | 22 / 24px |
| `--kd-fs-summary` | 16px |
| Newsroom | keeps 16px through `--kd-fs-ui` |
