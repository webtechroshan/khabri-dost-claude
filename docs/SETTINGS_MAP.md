# Settings map: every option in the admin

The owner asked for WordPress news-theme style settings (Foxiz, Newspaper, SmartMag): a Settings screen with tabs, and sub-sections inside each tab. This map lists every option: what it does, its default, and its status.

**Status key**
- **Built**: already in the admin and working on the site.
- **PR 1** (theme options): header, homepage, sidebar, listings, cards, article, footer.
- **PR 2** (site tools): notices, maintenance, SEO, feeds, uploads, ads extras, reader features.
- **PR 3** (labels and per-item options): text labels, per-category, writers, live and breaking.
- **Decision**: needs the owner's choice or an account first. Not built until then.

Rule from `CLAUDE.md`: an option appears only if it changes the public site. Every option below changes something a reader sees, or what Google and social apps read.

Settings is for administrators only. Other screens (Ads, SEO & sitemaps, Widgets, E-paper, Users) keep their own settings; this map links to them where they overlap.

---

## Tab 1. General

### 1.1 Site identity
| Option | What it does | Default | Status |
|---|---|---|---|
| Site name (Hindi) | Wordmark when there is no logo; the site name in titles, share cards, RSS and the newsroom header | — | Built |
| Site name (English) | Same name in English letters (schema.org alternateName) | — | Built |
| Footer name | Shown after © in the footer | — | Built |
| Tagline | Short line under the logo (desktop), hidden on phones | empty (hidden) | PR 1 |

### 1.2 Logo and colours
| Option | What it does | Default | Status |
|---|---|---|---|
| Logo | Header logo: upload, pick from the library, or a link | — | Built |
| Logo height | 32–56 px on desktop | 48 px | PR 1 |
| Footer logo | A separate logo for the footer (for example a white one) | header logo | PR 1 |
| Favicon | Browser tab icon | — | Built |
| Brand colour | Links, buttons, section rules; darker shades are worked out for readable text | #dc2626 | Built |

### 1.3 Announcement bar
| Option | What it does | Default | Status |
|---|---|---|---|
| Show announcement bar | A thin bar above the header on every page | off | PR 2 |
| Text | For example "चुनाव नतीजे लाइव" (max 120 characters) | — | PR 2 |
| Link | Where the bar goes when tapped (/… or https://…) | — | PR 2 |
| Colour | Brand colour, dark, or yellow (all with readable text) | brand | PR 2 |
| Readers can close it | Remembered in the reader's browser until the text changes | on | PR 2 |

### 1.4 Cookie notice
| Option | What it does | Default | Status |
|---|---|---|---|
| Show cookie notice | A small bar at the bottom until the reader accepts | off | PR 2 |
| Text | The notice text | a plain default | PR 2 |
| Link to cookie policy | Uses Policy pages → Cookie policy | on | PR 2 |

### 1.5 Maintenance mode
| Option | What it does | Default | Status |
|---|---|---|---|
| Maintenance mode | Readers see a "back soon" page; signed-in staff see the site as normal | off | PR 2 |
| Message | Text on the "back soon" page | a plain default | PR 2 |

---

## Tab 2. Header

### 2.1 Top strip (desktop)
| Option | What it does | Default | Status |
|---|---|---|---|
| Today's date | India date on the left of the strip | on | PR 1 |
| Social icons | Icons for the links filled in under Social links | on | PR 1 |
| E-paper link | Link to the e-paper page | on | Built |
| Staff login button | "Newsroom sign in" link in the phone menu; staff can always use /login | on | Built (PR 3a: Header → Phones) |
| Other language editions | Up to two links to the owner's other sites (for example an English edition) | none | Built (PR 3b: Header → Other editions) |

### 2.2 Search
| Option | What it does | Default | Status |
|---|---|---|---|
| Search button | Shows the search button and box | on | PR 1 |
| Suggestions while typing | Matching headlines appear under the box (from the newest stories already loaded) | off | Built (PR 2d) |

### 2.3 Category bar
| Option | What it does | Default | Status |
|---|---|---|---|
| Order, rename, hide categories | Navigation tab | — | Built |
| Category description | Under the category heading and as its Google description | — | Built |
| Sticky category bar | The bar stays at the top while scrolling (desktop) | on | PR 1 |

### 2.4 Tickers
| Option | What it does | Default | Status |
|---|---|---|---|
| Breaking / latest ticker | The scrolling headline strip under the header | on | PR 1 |
| Breaking label | Text of the label ("ब्रेकिंग") on the ticker, cards and story page | ब्रेकिंग | Built (PR 3a) |
| Trending ticker | The second strip with trending stories | on | PR 1 |
| Ticker speed | Slow / normal / fast; readers who ask for less motion get a still list | normal | PR 1 |
| Trending tags row | #tag chips under the tickers | — | Built |

### 2.5 Phones
| Option | What it does | Default | Status |
|---|---|---|---|
| Bottom menu bar | Home, categories, search bar at the bottom on phones | on | PR 1 |

---

## Tab 3. Homepage

### 3.1 Top slider (Spotlight)
| Option | What it does | Default | Status |
|---|---|---|---|
| Stories in the slider | 3–8; pinned and top stories come first | 5 | PR 1 |
| Headlines in the brief list | 5–15 headlines beside the slider | 10 | PR 1 |

### 3.2 Trending section
| Option | What it does | Default | Status |
|---|---|---|---|
| On/off, style, number (3–8), heading | Homepage tab → Trending section | — | Built |

### 3.3 Sections below the fold
Each section has: **on/off**, **move up/down**, **heading text** (where it has a heading).

| Section | Default | Status |
|---|---|---|
| States bar | on | PR 1 |
| Category tabs feed (with "और देखें") | on | PR 1 |
| Category blocks | on | PR 1 |
| Videos | on | PR 1 |
| Shorts | on | PR 1 |
| Photo gallery | on | PR 1 |

| Option | What it does | Default | Status |
|---|---|---|---|
| Number of category blocks | 3–9 categories, in navigation order | 9 | PR 1 |
| Stories per "और देखें" | How many more the feed shows on each tap | as today | PR 1 |
| Homepage story age | Only stories from the last N days on the homepage (7 / 30 / 90 / no limit) | no limit | PR 1 |

### 3.4 Popup
| Option | What it does | Default | Status |
|---|---|---|---|
| Type, how often, title, text, image, button, delay | Homepage tab → Popup | off | Built |

---

## Tab 4. Sidebar

| Option | What it does | Default | Status |
|---|---|---|---|
| Latest list | "ताज़ा ख़बरें" list on/off | on | PR 1 |
| Latest: number of stories | 5–10 | 8 | PR 1 |
| Latest: heading | Heading text | ताज़ा ख़बरें | PR 1 |
| Most read | "सबसे ज़्यादा पढ़ी गईं" on/off | on | PR 1 |
| Most read: period | Last 1 / 7 / 30 days | 7 days | PR 1 |
| Most read: heading | Heading text | सबसे ज़्यादा पढ़ी गईं | PR 1 |
| Widgets (weather, markets, polls, horoscope…) | Widgets screen | — | Built |
| Sidebar ads | Ads screen | — | Built |

---

## Tab 5. Category and search pages

### 5.1 Layout
| Option | What it does | Default | Status |
|---|---|---|---|
| Layout | Grid of 3, or a list with photo on the left | grid | PR 1 |
| Lead story on page 1 | Big first story on a category's first page | on | PR 1 |
| Summary under headlines | Short summary in list layout | on | PR 1 |

### 5.2 Per category
| Option | What it does | Default | Status |
|---|---|---|---|
| Category colour | Colour of that category's label and section rule (colours too light to read on white are ignored) | brand colour | Built (PR 3b: Menus & categories) |
| Category header image | 4:1 banner at the top of the category page | none | Built (PR 3b) |

---

## Tab 6. Story cards (everywhere a story is listed)

| Option | What it does | Default | Status |
|---|---|---|---|
| Category label on cards | Small label above the headline | on | PR 1 |
| Time on cards | "2 घंटे पहले" | on | PR 1 |
| Photo shape | 16:9 or 4:3 | 16:9 | PR 1 |

---

## Tab 6.1 Design (added from the Foxiz comparison)
| Option | What it does | Default | Status |
|---|---|---|---|
| Page width | 1200 / 1280 / 1360 px | as today | PR 1 |
| Section heading style | Red rule / box / underline | as today | PR 1 |
| Story text size | 17–20 px (body text never under 12 px anywhere) | as today | PR 1 |
| Headline size | Small / medium / large | medium | PR 1 |
| Rounded corners | On/off for cards and photos | on | PR 1 |

---

## Tab 7. Article page

### 7.1 Byline and dates
| Option | Default | Status |
|---|---|---|
| Label before the writer's name ("Edited By:") | empty | Built |
| Date format (Hindi / English) | Hindi | Built |
| Writer photo, name, job title, publisher name | on | Built |
| Published date, updated date | on | Built |
| Views count, location badge | on | Built |
| Reading time ("3 मिनट में पढ़ें") | off | PR 1 |

### 7.2 Reading tools
| Option | Default | Status |
|---|---|---|
| Listen button, text size button | on | Built |
| Print button | on | PR 1 |
| Default text size (normal / large) | normal | Covered by Cards & design → Story text size (17–20 px) |
| Large first letter (drop cap) | off | PR 1 |
| Underline links in the story | on | Built (PR 2d; off still underlines on hover and focus) |

### 7.3 Sharing
| Option | Default | Status |
|---|---|---|
| Share button, phone share button | on | Built |
| WhatsApp, Facebook, X, Telegram, LinkedIn, copy link | on | Built |
| Email share | on | PR 1 |

### 7.4 After the story
| Option | What it does | Default | Status |
|---|---|---|---|
| Tags | Tag chips under the story | on | PR 1 |
| About-the-writer box | | on | Built |
| Follow box | "WhatsApp channel / Google News पर फ़ॉलो करें", using Social links | off | PR 1 |
| Related stories: number | 0–8 (0 hides them) | 4 | PR 1 |
| Related stories: heading | | यह भी पढ़ें | PR 1 |
| Related stories: from | Same category, or same tags first | same category | PR 1 |

### 7.5 Photos and video in stories
| Option | Default | Status |
|---|---|---|
| Tap a gallery photo to open it full screen | on | Built (PR 2d) |
| Play the story video muted on its own | off | Built (PR 2d; not for readers who ask for less motion) |

### 7.6 Ads in stories
| Option | Default | Status |
|---|---|---|
| In-content ad slot | — | Built (Ads screen) |
| Paragraph the in-story ad follows (2–6) | 3 (fixed today) | Built (PR 2c) |

---

## Tab 8. Footer

| Option | What it does | Default | Status |
|---|---|---|---|
| About heading | Heading over the about text | site name | PR 1 |
| About text | | — | Built |
| Newsletter box | Signup box in the footer | on | PR 1 |
| Category links | Column of category links | on | PR 1 |
| Contact details, RNI number | Contact & legal tab | — | Built |
| Technology partner name and link | | — | Built |
| Copyright line | Text after "© year" | footer name | PR 1 |
| Back-to-top button | Round button after scrolling down | on | PR 1 |

---

## Tab 9. Social links (Built)
WhatsApp channel, Telegram, Facebook, X, YouTube, Instagram, Google News. Used in the header strip, footer, follow box and Google's organisation data.

## Tab 10. Policy pages (Built)
Editorial, corrections, fact-checking, privacy, terms, cookies, grievance redressal, disclaimer, DMCA, ownership and funding.

---

## Tab 11. SEO and sharing

Google Analytics, Search Console and feeds stay on the SEO & sitemaps screen (Built).

| Option | What it does | Default | Status |
|---|---|---|---|
| Homepage title | Title Google shows for the homepage | site name + tagline | Built (PR 2b) |
| Homepage description | Description Google shows for the homepage | about text | Built (PR 2b) |
| Title separator | "ख़बर \| साइट" or "ख़बर - साइट" | \| | Built (PR 2b) |
| Default share image | Used on WhatsApp/Facebook when a story has no photo | logo | Built (PR 2b) |
| X (Twitter) handle | Added to share cards | — | Built (PR 2b) |
| Google News publication name | Used in news sitemap | site name | Built (PR 2b) |
| Organisation data for Google | Built from the name, logo and social links above; no new typing | on | Built (always on; no switch needed) |

## Tab 12. Feeds and sitemap
| Option | Default | Status |
|---|---|---|
| Stories in the RSS feed (20 / 50 / 100) | as today | Built (PR 2b) |
| Full story or summary in the feed | summary | Not built: the server has no HTML cleaner for stored story HTML, and full-text feeds let copy sites take whole stories. Summary stays. |
| Category pages in the sitemap | on | Built (PR 2b) |

## Tab 13. Media and uploads
| Option | What it does | Default | Status |
|---|---|---|---|
| Compression | Light / normal / high quality WebP | normal (0.82) | Built (PR 2c) |
| Largest photo width | 1200 / 1600 / 2000 px | 1600 | Built (PR 2c) |
| Logo watermark | Logo on uploaded photos: on/off, corner, size; the original is not kept | off | Built (PR 2c) |

## Tab 14. Ads extras
The Ads screen keeps slots and AdSense (Built).
| Option | Default | Status |
|---|---|---|
| Ad label text | विज्ञापन | Built (PR 2c) |
| Hide ads for signed-in staff | off | Built (PR 2c) |

## Tab 15. Reader features
| Option | What it does | Default | Status |
|---|---|---|---|
| "अपनी ख़बर भेजें" | Reader story submissions on/off | on | Built (PR 2c) |
| Contact form | On the contact page | on | Built (PR 2c; the grievance form always stays) |
| Writer pages | Team and writer pages on/off (off: plain bylines, /team and /author pages answer 404, /team leaves the sitemap) | on | Built (PR 3b) |
| Writer social links | On the writer page | on | Built (PR 3b) |
| Add to home screen (PWA) | App name, icon and colour for phones | off | Not now (owner, Dec 2026) |

## Tab 16. Live and breaking
| Option | Default | Status |
|---|---|---|
| Breaking tag ends after 2 / 6 / 12 / 24 hours | never (manual) | Built (PR 3a: Header → Tickers; the ticker still drops them after 24 hours) |
| Live page refresh: 30 s / 1 min / 2 min | as today | Not needed: the live page already updates the moment staff post |

## Tab 17. Text labels
Every fixed word readers see, editable in one table: "ताज़ा ख़बरें", "सबसे ज़्यादा पढ़ी गईं", "यह भी पढ़ें", "ब्रेकिंग", "ट्रेंडिंग", "और देखें", "होम", "खोज", "पेज नहीं मिला", "विज्ञापन" and the rest. Empty keeps the default. Also the 404 page text. Status: **PR 3**. This is also part of white-label.

---

## Needs the owner's decision first
| Item | Why it waits |
|---|---|
| Dark mode | `CLAUDE.md` says light theme only |
| Choose fonts | Fonts are fixed to Noto Sans Devanagari + Noto Sans for Hindi readability |
| Custom CSS / header scripts | Any script is a security risk and breaks the site's content security policy |
| Comments | On or off, and who moderates |
| Push notifications | Needs a browser push key set up on the server |
| Auto-post to Telegram / Facebook / X | Needs the owner's bot or account tokens, kept on the server, never in settings |
| Sending newsletters | Needs an email service account (Brevo, Mailchimp or similar) |
| Bookmarks | Kept in the reader's browser only, or not at all |
| Redirects, backups, import/export | Batch E in `ADMIN_GAP_PLAN.md` |

## Where each tab lives in the admin
Settings gets a left-hand list of tabs (General, Header, Homepage, Sidebar, Listings, Cards, Article, Footer, Social links, Policy pages, SEO, Feeds, Media, Ads extras, Readers, Live & breaking, Text labels), with sub-sections as headed panels inside each tab, and one Save button. On phones the tab list becomes a dropdown.

---

## Compared with a live Foxiz + WordPress newsroom (Dec 2026)

The owner's own WordPress site runs the Foxiz theme (134 option sections) with Rank Math, WP Rocket, Post Views, OneSignal, Site Kit, Breadcrumb NavXT and Wp Insert. Every Foxiz section and every WordPress core setting page (General, Writing, Reading, Discussion, Media, Permalinks, Privacy) was read, nothing was changed, and each was checked against this map.

### Added to the map from that comparison
| Option | Tab | From | Status |
|---|---|---|---|
| Phone logo (separate small logo) | 1.2 Logo and colours | Foxiz Logo → Mobile Logos | PR 1 |
| Smart sticky: header hides on scroll down, shows on scroll up | 2.3 Category bar | Header → Smart Sticky | PR 1 |
| Announcement bar: homepage only | 1.3 Announcement bar | Alert Bar → Homepage Only | PR 2 |
| Sidebar on the left or right | 4 Sidebar | Sidebars → Sidebar Position | PR 1 |
| Sticky sidebar | 4 Sidebar | Sidebars → Sticky Sidebar | PR 1 |
| Slider: play by itself, seconds per slide | 3.1 Top slider | Slider Animation | PR 1 |
| "वीडियो" badge on cards | 6 Story cards | Post Format Icons | PR 1 |
| Rounded corners on/off | 6 Story cards | Round Corner | PR 1 |
| Section heading style (rule / box / underline) | new 6.1 Design | Heading Design | PR 1 |
| Page width (1200 / 1280 / 1360 px) | new 6.1 Design | Container Width | PR 1 |
| Story text size (17–20 px) and headline size (S / M / L) | new 6.1 Design | Typography (sizes only; fonts stay fixed) | PR 1 |
| Summary length on cards (words) and hide summary on phones | 5.1 Layout | Blog designs → Excerpt | PR 1 |
| Columns on category pages (2 / 3 / 4) | 5.1 Layout | Category → Columns | PR 1 |
| Stories per page (12 / 18 / 24 / 30) | 5.1 Layout | Category → Posts per Page; WordPress Reading | Built (PR 2b; 12 / 18 / 20 / 24 / 30) |
| Breadcrumb on/off per page type | 5.1 Layout, 7.1 | Breadcrumb Bar | PR 1 |
| Back-to-top on phones on/off | 8 Footer | Back to Top → Mobile | PR 1 |
| Footer columns, footer social icons, centred footer | 8 Footer | Footer → Layout, Social Icons, Centered Mode | PR 1 |
| Reading progress bar (height, colour from brand) | 7.2 Reading tools | Reading Indicator | PR 1 |
| Next / previous story links | 7.4 After the story | Next/Prev Post Pagination | PR 1 |
| Newsletter box after the story | 7.4 After the story | Content Area → Bottom Newsletter | PR 1 |
| Story text width (narrow / normal) | 7.2 Reading tools | Content Area → Paragraph Line Length | PR 1 |
| Floating share bar on the left (desktop) | 7.3 Sharing | Share on Socials → Fixed Left Share Bar | Built (PR 2d; 1440 px and wider) |
| Pinterest and Reddit share buttons | 7.3 Sharing | Share on Socials | PR 1 |
| Video keeps playing in a small window while scrolling | 7.5 Photos and video | Single Post → Floating | Built (PR 2d) |
| "Sponsored" label for paid stories (per story, label text in settings) | 7.1, editor | Sponsored Post | Built (PR 2d; article page only, not on cards) |
| Table of contents for long stories | 7.2 Reading tools | Table of Contents | Built (PR 3a; shown when a story has 3 or more subheadings) |
| Select text to share it | 7.3 Sharing | Highlight Shares | PR 3 |
| 404 page: heading, text, search box on/off | 15 Reader features | 404 Page | Built (PR 3a) |
| Popup: show after scrolling N% | 3.4 Popup | Popup Newsletter → Distance of Scroll | PR 2 |
| Cookie notice position (bottom / bottom-left) | 1.4 Cookie notice | Privacy Notice → Position | PR 2 |
| More social links: LinkedIn, Pinterest, Threads, own RSS link | 9 Social links | Social Profiles | PR 1 |
| Google: sitelinks search box, show updated date, Facebook App ID | 11 SEO | SEO Optimized | Facebook App ID built (PR 2b). Not built: sitelinks search box (Google retired it in November 2024); hiding the updated date (Google asks for the true update date). |
| AdSense auto ads code | 14 Ads extras | Adsense - Auto Ads | PR 2 |
| Sticky bottom ad on phones | 14 Ads extras | Footer Slide Up | PR 2 |
| 12 or 24 hour time | 7.1 Byline and dates | WordPress General → Time Format | PR 1 |
| Hide the whole site from Google (for a new or test domain) | 11 SEO | WordPress Reading → Search engine visibility | Built (PR 2b) |
| Export / import all settings as a file | Batch E | Restore and Backup Settings | Batch E |

### Already covered here
Logos, favicon, header ticker, tagline, live search suggestions, alert bar, footer logo and copyright, relative time ("2 घंटे पहले"), reading time, video autoplay, gallery lightbox, link underline, tags bar, author card, related stories (count, heading, source), share buttons, popup, cookie notice, social links, organisation and article schema, meta descriptions, default share image, breadcrumbs, views count (Post Views), ads slots and in-story ads (Wp Insert), Analytics and Search Console (Site Kit), image from a link (FIFU), privacy policy page, feed length and full text.

### Left out on purpose
| Foxiz / WordPress option | Why |
|---|---|
| Five header styles, template shortcodes, Elementor blocks | One tested header; page-builder shortcodes do not exist here |
| Fonts for every element (H1–H6, menus, meta…) | Fonts fixed to Noto for Hindi readability; sizes are offered instead |
| Dark mode, dark-mode logos and colours | Light theme only (`CLAUDE.md`); owner decision |
| Retina logos, Metro / iOS bookmark icons | The logo upload already makes sharp sizes; favicon covers the app icon |
| Hover effects, input styles, tooltips, SVG/GIF upload switches, Font Awesome | No visible value for readers, or always on |
| Performance switches (lazy load, srcset, preload fonts, dashicons…) | Always on in this build; there is nothing to switch off |
| Reviews and ratings, WooCommerce, mini cart, podcasts, membership | Not part of a news site here |
| AMP | Google no longer needs AMP for Top Stories; one fast page is kept |
| AdBlock detector | Annoys readers; not offered |
| Reader sign-in, bookmarks, reading history, followed topics, reactions | Needs reader accounts; owner decision |
| Comments and all Discussion settings | Owner decision (moderation) |
| Push notifications (OneSignal) | Needs a push service key; owner decision |
| Permalink structure, category base | Story URLs are fixed; changing them breaks Google links |
| Site language, timezone, week start | Fixed to Hindi and India time |
| Membership, default user role | Staff are added by email in Users & roles |
| Post by email, mail server | Not used |
| Default category for new stories | Admin-only convenience, not a public setting; can be added to the editor later |

---

## Audit, 7 December 2026: what is still missing

Checked against WordPress (General, Reading, Discussion, Media, Permalinks, Privacy), news themes (Foxiz, Newspaper, JNews) and what a white-label news product needs. Everything in the tables above marked Built is in the admin. Still open:

| Gap | Why it matters | Next step |
|---|---|---|
| English site name, and the name used in page titles and schema | `SITE_NAME` and `SITE_NAME_EN` are fixed in `src/utils/head.ts`; a second site cannot rename itself | White-label PR (waits for the owner) |
| Other text labels (ticker, sidebar, related, breaking, ad and 404 words are editable; menu words such as "होम", "खोज", "शॉर्ट्स" are not) | Only needed for a non-Hindi edition | White-label PR |
| Select text to share it | Reader convenience | Later |
| Export / import all settings | Moving a setup to a new domain (white-label) | Batch E |
| Comments, reader accounts, push notifications | Need moderation or a service account | Owner decision |
| Custom code in `<head>` / before `</body>` | Breaks the security policy (CSP) and the speed budget; Google tags already have their own fields | Not offered |
| Redirects (old URL → new URL) | Useful after moving from WordPress | Owner decision: only if old links exist |

