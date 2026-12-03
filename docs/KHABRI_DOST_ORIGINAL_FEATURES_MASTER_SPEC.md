# KHABRI DOST (खबरी दोस्त) — ORIGINAL PROJECT COMPLETE FEATURE EXTRACTION & MASTER SPECIFICATION

> **Document Purpose**: Definitive, 100% read-only technical and product specification of the original **Khabri Dost (`khabridost.com`)** Hindi digital news portal built in Google AI Studio. Prepared for direct engineering handoff to Claude Code so every original feature, page, section, card format, widget, advertisement slot, admin module, role, editor mode, backend route, database collection, and design token is preserved without accidental simplification or removal.
>
> **Audit Policy & Honesty Guarantee**:
> - **100% Read-Only Audit**: Zero application files (`src/`, `server.ts`, `firestore.rules`, `index.html`, `package.json`, `vite.config.ts`) were modified during this extraction.
> - **Code-Traced Evidence**: Every feature status is assigned after tracing `Component -> UI Controls -> Event Handler -> State -> API/Service -> Firestore/Storage -> Rules`.
> - **Responsive Audit Scope**: All desktop/tablet/mobile breakpoint behaviors are verified directly from JSX/Tailwind responsive classes and viewport logic in source code (not physical-device screenshots).
> - **Exact Status Taxonomy Used Throughout**:
>   1. `ORIGINAL-IMPLEMENTED-AND-VERIFIED`
>   2. `ORIGINAL-IMPLEMENTED-BUT-UNVERIFIED`
>   3. `ORIGINAL-IMPLEMENTED-BUT-BROKEN`
>   4. `ORIGINAL-PARTIALLY-IMPLEMENTED`
>   5. `ORIGINAL-DOCUMENTED-BUT-CODE-NOT-FOUND`
>   6. `ORIGINAL-MISSING`
>   7. `EXTERNAL-SERVICE-DEPENDENT`
>   8. `CREDENTIAL-DEPENDENT`
>   9. `OPTIONAL-OR-EXPERIMENTAL`

---

## TABLE OF CONTENTS

1. [Executive Overview, Technology Stack & Architecture](#1-executive-overview-technology-stack--architecture)
2. [Complete Public Sitemap & URL Routing Architecture](#2-complete-public-sitemap--url-routing-architecture)
3. [Complete Public Frontend Inventory](#3-complete-public-frontend-inventory)
   - [3.1 Homepage (Exact Top-to-Bottom Division Order)](#31-homepage-exact-top-to-bottom-division-order)
   - [3.2 Header, Top Utility Strip, Mega Menu & 5-Region States Menu](#32-header-top-utility-strip-mega-menu--5-region-states-menu)
   - [3.3 Single News Article Page (Layout, Styles, Variants, Sidebar & Mobile Bar)](#33-single-news-article-page-layout-styles-variants-sidebar--mobile-bar)
   - [3.4 Complete News Card Inventory](#34-complete-news-card-inventory)
   - [3.5 Category, Regional State & Archive Pages](#35-category-regional-state--archive-pages)
   - [3.6 Search System](#36-search-system)
   - [3.7 Author, Editor & Staff Profile System](#37-author-editor--staff-profile-system)
   - [3.8 Video, Photo Gallery & Web Stories](#38-video-photo-gallery--web-stories)
   - [3.9 Live News & Breaking Coverage](#39-live-news--breaking-coverage)
   - [3.10 E-Paper System](#310-e-paper-system)
   - [3.11 Static & Legal Pages (12-Policy Hub)](#311-static--legal-pages-12-policy-hub)
4. [Reader Engagement & Daily Utility Features](#4-reader-engagement--daily-utility-features)
   - [4.1 Opinion Polls](#41-opinion-polls)
   - [4.2 Daily Rashifal (Horoscope)](#42-daily-rashifal-horoscope)
   - [4.3 Daily Gold Price](#43-daily-gold-price)
   - [4.4 Daily Silver Price](#44-daily-silver-price)
   - [4.5 Daily Sudoku & Other Reader Utilities](#45-daily-sudoku--other-reader-utilities)
5. [Sharing & Social Media Features](#5-sharing--social-media-features)
6. [Complete Header, Footer, Sidebar & Advertisement Inventory](#6-complete-header-footer-sidebar--advertisement-inventory)
7. [Super Admin, Admin & All User Roles (RBAC Matrix)](#7-super-admin-admin--all-user-roles-rbac-matrix)
8. [Complete Admin Sidebar & Every Admin Module Inventory](#8-complete-admin-sidebar--every-admin-module-inventory)
9. [Complete Article Publishing Lifecycle & Editor Modes](#9-complete-article-publishing-lifecycle--editor-modes)
10. [Complete Design & Visual Style System](#10-complete-design--visual-style-system)
11. [Backend, Database, APIs & Security Audit](#11-backend-database-apis--security-audit)
12. [Responsive & Multi-Device Behavior Matrix](#12-responsive--multi-device-behavior-matrix)
13. [Master Feature Inventory — Exhaustive 19-Column Tables](#13-master-feature-inventory--exhaustive-19-column-tables)
14. [Strict Separation: Original, Broken, Incomplete, Missing & Optional Features](#14-strict-separation-original-broken-incomplete-missing--optional-features)
15. [Complete Source File Reference Map & Preservation Rules](#15-complete-source-file-reference-map--preservation-rules)
16. [Final Validated Inventory Summary](#16-final-validated-inventory-summary)

---

## 1. EXECUTIVE OVERVIEW, TECHNOLOGY STACK & ARCHITECTURE

### 1.1 Product Overview
**Khabri Dost (खबरी दोस्त — `khabridost.com`)** is a full-stack, light-mode editorial Hindi news portal and WordPress-inspired Content Management System (CMS) designed for Indian regional and national digital journalism. The application combines:
- A multi-section Hindi news frontpage with 3-column Spotlight Showcase, Trending Showcase (4 switchable layouts), Regional Indian States bar (28 States + 8 UTs across 5 geographic regions), Category grids, Video bulletins, Photo Galleries, E-Paper PDF Reader with clipping, Live Coverage Desk, Citizen Reporter intake, and a 12-policy Legal & Compliance hub.
- A rich Single Article reading experience featuring multi-image hero carousels, Hindi TTS audio player, AI 3-bullet Quick Read drawer, Key Highlights box, modular 3-slot right sidebar ads, Bottom-to-Top Spotlight Brief Ticker, Gold/Silver live rates, Daily Rashifal, Reader Opinion Poll, Emoji Reactions, Firestore Comments, Article PDF export, and Mobile Sticky Bottom Bar.
- Four administrative surfaces:
  1. **`AdminBackendPanel.tsx`**: WordPress-style light-mode full-screen admin dashboard with 7 collapsible sidebar groups and 39 distinct admin tabs/views.
  2. **`AdminSettingsModal.tsx`**: Quick Studio modal with 5 groups and 22 live-synced configuration tabs.
  3. **`AdminFrontendCustomizerBar.tsx`**: Floating 10-button "Admin Live Studio" bar on the public frontend for logged-in admins/staff.
  4. **`PublisherCMS.tsx`** + **`RichPostEditorModal.tsx`** + **`WordPressVisualEditor.tsx`** + **`ArticleCard.tsx` Quick Edit** + **`ArticlePageView.tsx` Inline Headline Editor**.

### 1.2 Verified Technology Stack (`package.json`)
| Layer | Technology / Library | Version / Notes |
|---|---|---|
| **Frontend Framework** | React + React DOM | `19.2.3` (SPA, client-side view + History/Hash sync) |
| **Language** | TypeScript | `~5.8.2` |
| **Build Tool / Dev Server** | Vite (`@vitejs/plugin-react`) | `6.2.0` mounted as middleware inside `server.ts` |
| **Styling** | Tailwind CSS + `@tailwindcss/vite` | `4.1.17` (`@import "tailwindcss";` in `src/index.css`) |
| **Icons** | `lucide-react` | `0.546.0` |
| **Backend Server** | Express.js (`server.ts` run via `tsx`) | `4.21.2` (port `3000`, `express.json({ limit: '60mb' })`) |
| **Database & Auth** | Firebase (`firebase`) — Firestore + Google Auth | `12.11.0`, named Firestore DB `ai-studio-595d1ed9-f621-49b9-8c06-e20c04392313` |
| **AI Integration** | `@google/genai` | `1.29.0` (Server-side `gemini-3.8-flash` proxy routes) |
| **PDF Rendering** | `pdfjs-dist` (`public/pdf.worker.min.mjs`) | E-Paper high-DPI canvas viewer, text search, spread view |
| **PDF Generation** | `jspdf` + `html2canvas` | Client-side Article PDF & Daily E-Paper PDF export (`src/utils/pdfGenerator.ts`) |
| **External Free APIs** | Frankfurter Currency API (`api.frankfurter.app`) | Used in `GoldRateWidget.tsx` for live USD->INR exchange rate |
| **Video Embeds** | YouTube Privacy-Enhanced (`youtube-nocookie.com`) | Used in `VideoSection.tsx` & `articleContentParser.tsx` |
| **Browser APIs** | Web Speech API (`speechSynthesis`), Clipboard API, Web Share API, Canvas 2D | Audio News TTS (`hi-IN`), sharing, image compression, Sudoku, E-Paper clipping |
| **Codebase Footprint** | **113 files** under `src/` (`112` TS/TSX + `1` CSS) + `server.ts`, `firestore.rules`, `index.html`, `vite.config.ts`, `package.json`, `metadata.json` | 7 unused/orphaned component files identified |

### 1.3 System Architecture Diagram
```mermaid
flowchart TB
    subgraph Client["React 19 SPA (Browser)"]
        App["src/App.tsx<br/>View Router + History/Hash Sync + Brand CSS Vars"]
        PublicUI["Public Portal Views<br/>Home, Article, Category, Archive, LiveFeed,<br/>EPaper, SubmitNews, Legal(12), About, Contact"]
        Widgets["Reader Utilities & Modals<br/>Gold/Silver, Rashifal, Poll, Sudoku, Audio TTS,<br/>QuickRead AI, Bookmarks, ReadLater, Popup"]
        AdminUI["Admin & Publishing Surfaces<br/>AdminBackendPanel (7 groups / 39 tabs)<br/>AdminSettingsModal (22 tabs)<br/>PublisherCMS + RichPostEditorModal + QuickEdit"]
        Hooks["useNewsPortalData.ts + AuthContext.tsx"]
        LS[("localStorage / sessionStorage<br/>Fallback & Unsynced Stores")]
    end

    subgraph Express["Express Server (server.ts :3000)"]
        RateLimit["Rate Limiter (80 req/min) + Security Headers"]
        AIRoutes["AI Proxy Routes<br/>/api/ai/generate-seo-meta<br/>/api/ai/quick-read<br/>/api/ai/draft-article-seo<br/>/api/ai/generate-trend-article<br/>/api/ai/google-trends (static)<br/>/api/ai/generate-news-image (presets)"]
        UtilityRoutes["Portal API Routes<br/>/api/epaper/upload-pdf<br/>/api/citizen-news/submit & /list<br/>/api/social/webhook-dispatch<br/>/api/news/slugify<br/>/api/sitemap/sync-articles<br/>/api/admin/validate-key<br/>/api/security/audit-report<br/>/api/health"]
        SEORoutes["Crawler & Feed Routes<br/>/sitemap.xml, /news-sitemap.xml,<br/>/rss.xml, /robots.txt"]
        Disk[("public/assets/aistudio/*.pdf<br/>Persistent Disk Storage")]
    end

    subgraph Cloud["Firebase & External Services"]
        FBAuth["Firebase Auth (Google OAuth)"]
        FS[("Cloud Firestore<br/>articles, comments, bookmarks, read_laters,<br/>settings, users, admins, media, live_blogs, inquiries")]
        Gemini["Google Gemini API<br/>(gemini-3.8-flash)"]
        Frankfurter["Frankfurter API<br/>(USD -> INR)"]
        YT["YouTube Nocookie / AdSense / GA4 / GTM"]
    end

    App --> PublicUI & Widgets & AdminUI
    PublicUI & Widgets & AdminUI --> Hooks
    Hooks <--> FS
    Hooks <--> FBAuth
    Hooks <--> LS
    AdminUI & PublicUI --> RateLimit
    RateLimit --> AIRoutes & UtilityRoutes
    AIRoutes --> Gemini
    UtilityRoutes --> Disk
    SEORoutes --> FS
    Widgets --> Frankfurter & YT
```

---

## 2. COMPLETE PUBLIC SITEMAP & URL ROUTING ARCHITECTURE

The application is a React SPA without `react-router-dom`. Routing is handled centrally in `src/App.tsx` via state variables (`activeView`, `selectedCategory`, `selectedStateFilter`, `selectedArticle`, `selectedLegalPolicy`, `activeLiveBlog`) synchronized bidirectionally with both **clean URL paths** (`window.history.pushState`) and **hash URLs** (`window.location.hash`) for backward compatibility and iframe safety.

### 2.1 Complete Public Route & View Matrix
| View / Page | Clean Path(s) | Hash Route(s) | Component Rendered | Primary Entry Points | Status |
|---|---|---|---|---|---|
| **Homepage** | `/` | `#home`, empty | `App.tsx` main grid | Logo, Home nav, Mobile bottom nav | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Single Article Page** | `/article/:id`, `/news/:id`, `/:category/:slug` | `#article-:id` | `ArticlePageView.tsx` | Any article card, ticker, search, bookmarks, related | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Category Archive View** | `/category/:cat` | `#category-:cat` | `App.tsx` filtered feed + `ArticleCard` grid | Header nav, Mega Menu, Footer links, Mobile drawer | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Regional State View** | `/state/:stateName` | `#state-:stateName` | `App.tsx` state-filtered feed | States Mega Menu, `RegionalStatesFilterBar`, `AllStatesDirectoryModal` | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **News Archive & Calendar** | `/archive` | `#archive` | `ArchivePageView.tsx` | Header/Footer archive link, date filter | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Live News Coverage Desk** | `/live-feed`, `/live` | `#live-feed`, `#live` | `LiveFeedPageView.tsx` | Top LIVE TV / Live Feed button, Header nav, Mobile bottom nav | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| **E-Paper Newspaper Reader** | `/epaper`, `/e-paper` | `#epaper`, `#epaper?edition=X&date=Y` | `EPaperPageView.tsx` + `EPaperReader.tsx` | Top utility bar, Header nav, Mobile bottom nav, Footer | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Citizen Reporter Intake** | `/submit-news` | `#submit-news` | `SubmitNewsPageView.tsx` | Header/Footer "खबर भेजें", Mobile drawer | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| **About Us (Dedicated)** | `/about`, `/about-us` | `#about`, `#about-us` | `AboutUsPageView.tsx` (and also tab in `LegalPolicyPageView.tsx`) | Footer About link, Header/Legal hub | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Contact Us (Dedicated)** | `/contact`, `/contact-us` | `#contact`, `#contact-us` | `ContactUsPageView.tsx` (and also tab in `LegalPolicyPageView.tsx`) | Footer Contact link, Legal hub | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Legal & Policies Hub (12 docs)** | `/privacy-policy`, `/terms`, `/cookies`, `/dmca`, `/fact-check`, `/ethics`, `/corrections`, `/disclaimer`, `/grievance`, `/complaint` | `#policy-:type` | `LegalPolicyPageView.tsx` | Footer legal links, Article disclaimer link | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Admin Backend Panel** | `/admin` (state overlay) | `#admin` | `AdminBackendPanel.tsx` | Staff login, Admin Live Studio bar, `Ctrl+Shift+A` | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Publisher Editorial Desk** | Modal overlay | — | `PublisherCMS.tsx` | Header "लिखें/Publish" (admin/staff), Admin Live Studio bar | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Portal Settings Studio** | Modal overlay | — | `AdminSettingsModal.tsx` | Admin Live Studio bar buttons | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **Staff Login Gate** | Modal overlay | `#login` | `StaffLoginModal.tsx` | Header Staff/Admin button, Footer Staff Login | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| **Server XML / Feed Routes** | `/sitemap.xml`, `/news-sitemap.xml`, `/rss.xml`, `/robots.txt` | — | `server.ts` | Search engines, SEO Audit tab links | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |

### 2.2 Global Public Modal Overlays & Drawers (Mounted in `App.tsx`)
1. `QuickReadSlidePanel.tsx` — AI 3-bullet Quick Read right-side drawer triggered from article cards.
2. `BookmarksModal.tsx` — Saved bookmarks drawer/modal (Firestore `bookmarks` collection).
3. `ReadLaterModal.tsx` — Read Later queue modal (Firestore `read_laters` + guest `localStorage`).
4. `DailySudokuModal.tsx` — Interactive 9x9 Sudoku game modal (3 difficulties, pencil notes, undo/redo, hints, timer, print).
5. `EPaperModal.tsx` — Legacy quick-view E-Paper modal (mounted alongside full `EPaperPageView`).
6. `AllStatesDirectoryModal.tsx` — Complete directory of 28 Indian States & 8 Union Territories grouped into 5 geographic regions with search.
7. `SubscriberPreferencesModal.tsx` — Newsletter email subscription & category/digest preference selector.
8. `PortalPopup.tsx` — Admin-configurable homepage lead-capture / breaking-alert / festive popup modal.
9. `NotificationToast.tsx` — Live toast overlay for admin-broadcast push notifications.
10. `AdminFrontendCustomizerBar.tsx` — Floating bottom-center 10-button Admin Live Studio toolbar (visible when `isAdmin || isStaff`).
11. `MobileBottomNav.tsx` — Persistent mobile bottom navigation bar (5 configurable buttons, 1-click presets, hidden on `md:` desktop).

---

## 3. COMPLETE PUBLIC FRONTEND INVENTORY

### 3.1 Homepage (Exact Top-to-Bottom Division Order)
Verified directly from `src/App.tsx` (lines 1100–1480). Every major block can be toggled via `portalSettings.homepageSections` or its dedicated config:

| Order | Division Name | Component / Source | Layout & Exact Structure | Admin Toggle / Config |
|---|---|---|---|---|
| **1** | **Global Light Editorial Header** | `Header.tsx` | Sticky top bar: Utility Strip (Date, Live TV, e-Paper, Editions, City, Bookmarks, Social, Search, Auth) + Centered Masthead (Logo/Title/Tagline) + Desktop Nav with Mega Menu & 5-Region States Menu + Breaking News Marquee + Trending Hashtags Strip | `headerFooter`, `headerConfig`, `mobileSidebar` |
| **2** | **Top Header Leaderboard Ad** | `AdBanner.tsx` -> `AdSlot.tsx` | Full-width centered container (`728x90` / `970x90` desktop, `320x50` / `320x100` mobile) | `ads.headerBanner` + `headerAdCode` + `adSlots.headerBanner` |
| **3** | **Homepage Live Feed Strip (Optional)** | `App.tsx` inline strip | Live breaking pulse strip linking directly to active `LiveBlogEvent` in `LiveFeedPageView` | `homepageSections.showLiveFeedStrip` |
| **4** | **3-Column Spotlight Hero Showcase** | `SpotlightSection.tsx` + `SpotlightHeroSlider.tsx` + `SpotlightBriefTicker.tsx` | Fixed desktop height (`lg:h-[490px] xl:h-[500px]`), 12-col grid: **Col 1 (lg:col-span-6)** auto-playing Hero Carousel Slider (`SpotlightHeroSlider`) with caption overlay, category pill, arrows & dot indicators; **Col 2 (lg:col-span-3)** 4-story vertical compact stack; **Col 3 (lg:col-span-3)** Bottom-to-Top continuous scrolling news brief ticker (`SpotlightBriefTicker`) with category header & "View All" link | `spotlightLayout` (`SpotlightSettingsTab.tsx`), `homepageSections.showSpotlight` |
| **5** | **Regional States Filter Bar** | `home/RegionalStatesFilterBar.tsx` | Horizontal scrollable pill bar of major Hindi-belt & national Indian states + "सभी राज्य (36)" button opening `AllStatesDirectoryModal` | `headerFooter.stateEditions` |
| **6** | **Homepage Trending News Showcase** | `TrendingSection.tsx` | Dynamic trending stories block supporting **4 admin-selectable display styles**: `hero_grid` (1 large + 4 small), `grid` (4-col cards), `ranked_list` (numbered 01–08), `carousel` (horizontal scroll). Supports pinned articles + auto-trending views threshold (default `500`) | `trendingConfig` (`AdminBackendPanel` Trending tab & `AdminSettingsModal` Ticker tab) |
| **7** | **Main Feed + Right Utility Sidebar (12-Col Grid)** | `App.tsx` main grid | **Left/Main (lg:col-span-8)**: Category filter tabs + Primary News Feed (`ArticleCard` standard grid with Quick Read, Save, Read Later, Share, Admin Quick Edit) + Load More / Pagination. **Right Sidebar (lg:col-span-4)**: Modular Sidebar Ad Slots (`top`, `middle`, `bottom`) + `GoldRateWidget` (24K/22K/18K Gold + Silver) + `RashifalWidget` (12 Zodiac horizontal selector + daily prediction) + `OpinionPollWidget` + `SudokuGameWidget` (launch button for `DailySudokuModal`) | `sidebarWidgets`, `sidebarAdConfig`, `displayOptions` |
| **8** | **Mid-Page Advertisement Banner** | `AdBanner.tsx` -> `AdSlot.tsx` | Horizontal mid-feed banner between news sections | `ads.midPageBanner` / `inArticleAd` |
| **9** | **Top Categories 9-Section Showcase Grid** | `home/TopCategoriesGrid.tsx` | 3-column responsive grid displaying **9 featured news categories** (`national`, `politics`, `state`, `sports`, `business`, `entertainment`, `tech`, `lifestyle`, `world`), each showing **3 compact thumbnail cards** + "सभी देखें" category link | `homepageSections.showTopCategoriesGrid` |
| **10** | **Live Video Bulletin & Reels Studio** | `VideoSection.tsx` | Featured YouTube (`youtube-nocookie.com`) 16:9 embed player + scrollable right-side video playlist + live badge + category tags | `liveVideoSectionEnabled`, `liveVideoYoutubeId`, `videoGallery` (`VideoManagerTab.tsx`) |
| **11** | **Photo Gallery / Visual Stories Section** | `PhotoGallerySection.tsx` | Mobile horizontal swipeable vertical-reel layout / Desktop 4-column card grid; clicking opens full-screen keyboard-navigable Lightbox (`ArrowLeft`/`ArrowRight`/`Escape`) with captions & photo counters | `homepageSections.showPhotoGallery`, `photoStories` |
| **12** | **Desktop Sticky Side / Floating Ad (Optional)** | `App.tsx` / `AdSlot.tsx` | Optional floating/sticky desktop advertisement unit configurable in `AdvertisementTab` | `desktopStickyAd` |
| **13** | **Global Light Editorial Footer + Sticky Footer Ad** | `Footer.tsx` | 4-column editorial directory (mobile collapsible accordions), Brand logo & about text, Newsletter subscribe form, Social icons + custom channels, RNI/Partner bar, and Sticky Footer Banner Ad with left-side Close/Minimize/Restore dock persisted in `sessionStorage` | `headerFooter`, `footerBannerAd` |
| **14** | **Mobile Persistent Bottom Navigation Bar** | `navigation/MobileBottomNav.tsx` | Fixed `bottom-0` bar on mobile (`md:hidden`) with 5 customizable navigation slots (Home, Live/Latest, E-Paper, Saved/Search, Menu/Categories) | `mobileBottomNav` (`HeaderFooterSettingsTab` -> `mobile_footer`) |

---

### 3.2 Header, Top Utility Strip, Mega Menu & 5-Region States Menu
Source: `src/components/Header.tsx` (2,627 lines). Styled in **Light Editorial Theme** (crisp white background, slate borders, crimson/brand accent highlights).

1. **Top Utility Strip**:
   - Dynamic Hindi date (`getTodayHindiDate()`), Live Edition selector, "मेरा शहर" (My City quick filter), Live TV / Live Coverage pill with pulsing dot, E-Paper button, Bookmarks button with count badge, Read Later button with count badge, Social Media quick icons (WhatsApp, Telegram, Facebook, X, YouTube, Instagram + custom channels), Staff/Admin Login or User Profile dropdown.
2. **Centered Editorial Masthead**:
   - Supports custom uploaded logo (`logoUrl`) with adjustable height slider (`28px–80px`, default `48px`), optional co-displayed site title (`showSiteTitleText`), English & Hindi brand titles (`siteTitle`, `siteTitleHindi`), and device-specific tagline toggles (`showTagline`, `showTaglineDesktop`, `showTaglineMobile`).
   - Left/Right quick actions: Mobile Hamburger Drawer trigger, Search bar toggle / inline search input, Citizen Reporter ("खबर भेजें") CTA, Publisher Desk button (for staff/admin).
3. **Primary Navigation Strip (Desktop & Mobile Horizontal Bar)**:
   - Ordered from `headerFooter.navMenuItems` (customizable order, visibility, labels).
   - **Mobile Navigation Strip**: Simplified horizontal bar matching desktop behavior—clean light strip where only the selected/active item shows active highlight (`#dc2626` / red accent), no heavy pill clutter.
   - **Category Mega Menu (Desktop Hover/Click)**: Hovering a main category reveals a dropdown panel with latest category headlines, thumbnail previews, and quick sub-links.
   - **5-Region Indian States Mega Menu ("राज्य / प्रदेश")**: Organizes all **28 States + 8 Union Territories** into 5 geographic regions (North, Central/Hindi Belt, West, East/North-East, South) from `ALL_INDIAN_STATES_BY_REGION` in `src/data/seedNews.ts`, plus a button to open `AllStatesDirectoryModal`.
4. **Breaking News Marquee Ticker**:
   - Fixed "BREAKING / ताज़ा ख़बर" badge + smooth CSS marquee (`animate-marquee`) displaying articles marked `isBreaking: true` (fallback: `BREAKING_HEADLINES`).
   - Speed presets (`ultra_slow: 140s`, `slow: 90s`, `normal: 65s`, `fast: 35s`, `paused: 0s`, `custom: 20–180s`) controlled by admin and pause-on-hover.
5. **Trending Hashtags Strip**:
   - Displays clickable `#hashtags` from `portalSettings.trendingTopics`; clicking any hashtag filters the news feed via search query.
6. **Mobile Slide-Over Sidebar Drawer**:
   - Fully customizable from `MobileSidebarSettingsTab.tsx`: custom header logo/title, top quick action buttons (E-Paper, Live News, Submit News, Bookmarks), official WhatsApp & Telegram Channel Join cards, ordered category navigation + custom external links, customizable sidebar typography/font sizes, social icon bar, and inline newsletter signup.

---

### 3.3 Single News Article Page (Layout, Styles, Variants, Sidebar & Mobile Bar)
Source: `src/components/ArticlePageView.tsx` (2,853 lines) + `src/utils/articleContentParser.tsx` (531 lines).

#### Layout & Reading Chrome
- **Top Reading Progress Bar**: Fixed 3px crimson/brand bar calculating scroll percentage across the article body (toggleable via `sidebarWidgets.showReadingProgress`).
- **Desktop Sticky Mini Reading Header**: Appears when scrolling past the hero title; shows back button, truncated article headline, reading progress, and quick share icons.
- **Mobile Touch Swipe Navigation**: Left/right horizontal swipe gestures navigate to previous/next article in the feed.
- **Mobile Floating WhatsApp Share Pill**: Floating bottom-right green WhatsApp button on mobile viewports.
- **Breadcrumb Bar**: Home -> Category -> State/Location -> Current Article Title.
- **Admin Live Studio Inline Bar** *(Visible to Admin/Staff)*: Quick buttons to Edit Article in Rich Editor, Inline Headline Editor toggle, Article Meta Settings, Sidebar Widgets, and Sidebar Ad Config. *(Note: Styled in dark gradient `from-red-950 via-slate-900` — dark-mode remnant.)*

#### Article Visual Styles & Typography
- **Headline (`<h1>`)**: Styled via `renderStyledHeadline()` (`src/utils/headlineHelper.tsx`) which automatically highlights Hindi kicker text before colon (`:`) in brand crimson (`text-red-600`). Uses `--font-article-title` CSS variable.
- **Inline Headline Editor (Admin/Staff)**: Clicking edit icon beside `<h1>` opens an inline input to immediately update the article headline and save to Firestore.
- **Standfirst / Summary Box**: Highlighted lead paragraph (`--font-article-summary`) with left crimson border accent.
- **Reader Utility Action Bar (1-Line Strip)**: Font size controls (`A-`, `A+`, persisted in `localStorage('kd_reader_font_size')`), Bookmark toggle, Read Later toggle, Download PDF (`generateArticlePdf()` via jsPDF + html2canvas), Copy Link, and View Counter (`viewsCount`).
- **Byline & Credentials Strip**: Author avatar (`authorPhotoUrl`), author name, role (`authorRole`), reviewer credit (`reviewerName`), location dateline, published & updated Hindi timestamps (`formatHindiDate`), estimated reading time, Audio News TTS trigger, and horizontal social share buttons.
- **Multi-Image Hero Carousel**: Displays featured `imageUrl` plus optional `galleryImages[]` with prev/next arrows, touch swipe, slide counter badge, image caption (`imageCaption`), and photo credit (`imageCredit`).
- **Audio News Player (`AudioNewsPlayer.tsx`)**: Play/Pause/Stop controls using Web Speech API (`hi-IN`), speed selector (`0.8x`, `1.0x`, `1.25x`, `1.5x`), and animated equalizer indicator.
- **Key Highlights Box (`ArticleKeyHighlights.tsx`)**: Renders `article.highlights[]` (or auto-extracted highlights via `extractArticleHighlights()`) in a bordered editorial summary callout ("मुख्य बातें / Key Highlights").

#### Article Body Content Variants (`src/utils/articleContentParser.tsx`)
Supports both **Legacy Markdown** and **WordPress Visual HTML** via `sanitizeEditorialHtml()` + `renderArticleBlock()`:
1. **Rich Text**: `H2`, `H3`, `H4`, paragraphs, bold, italic, underline, strikethrough, inline code, links, unordered/ordered lists, tables, horizontal rules, styled Hindi pull-quotes (`<blockquote>`).
2. **Inline Shortcode Embeds**:
   - `[youtube:VIDEO_ID]` / `[video:URL]` -> Responsive 16:9 `youtube-nocookie.com` iframe embed.
   - `[tweet:URL|AUTHOR|TEXT]` -> Styled X/Twitter editorial quote card.
   - `[image:URL|CAPTION|CREDIT]` -> Responsive rounded `<figure>` with caption & credit.
   - `[factcheck:CLAIM|VERDICT|DETAIL]` -> Styled Fact-Check verification card (Claim vs Verdict badge).
   - `[callout:TEXT]` -> Highlighted amber/red editorial callout box.
3. **In-Article Mid-Content Ad Injection**: `splitArticleContent()` automatically splits paragraphs and injects an in-article ad banner mid-story.

#### Post-Content Modules
- **Article Tags Row**: Renders `article.tags[]` as `#tag` chips. *(VERIFIED BUG at `ArticlePageView.tsx:1856`: `<span>` has `cursor-pointer` but NO `onClick` handler!)*
- **Editorial Disclaimer Box**: Customizable text & styling controlled via `articleMetaSettings` / `articlePageConfig`.
- **Author Bio Card**: Toggleable card showing author avatar, name, role, bio, and link to author's articles.
- **Emoji Reactions (`Reactions.tsx`)**: 5 reactions (`like`, `love`, `insightful`, `surprised`, `funny`) persisted to Firestore `articles/{id}.reactions` via `updateArticleReaction()`.
- **Reader Comments Stream**: Real-time Firestore `comments` subscription (`subscribeToComments`), requires Google Sign-In to post (`postComment`), allows comment author or Admin to delete (`deleteComment`).
- **Related Stories Section**: Configurable title, layout grid (2/3/4 columns), container width, card density, and manual `relatedArticleIds` override or automatic same-category fallback.
- **E-Paper Article Clipping Modal (`ArticleEPaperClippingModal.tsx`)**: Component is mounted in `ArticlePageView.tsx:2827` to generate a newspaper-style shareable image clipping of the article—*(VERIFIED BUG: No button in `ArticlePageView.tsx` calls `setShowClippingModal(true)`, making it unreachable!)*

#### Right Sidebar (`lg:col-span-4`) on Single Article Page
1. **Modular Sidebar Ad Slot — Top** (`AdSlot` `sidebarTop`).
2. **Spotlight Brief Ticker** (`SpotlightBriefTicker.tsx`) — Identical bottom-to-top scrolling news brief ticker from the homepage! *(VERIFIED BUG at `ArticlePageView.tsx:2225`: `onViewAllCategory` calls `onSelectArticle({ ...article, category: cat })` instead of navigating to the category archive!)*
3. **Modular Sidebar Ad Slot — Middle** (`AdSlot` `sidebarMiddle`).
4. **Live Gold & Silver Rate Widget** (`GoldRateWidget.tsx`).
5. **Daily Rashifal Widget** (`RashifalWidget.tsx`).
6. **Reader Opinion Poll Widget** (`OpinionPollWidget.tsx`).
7. **Modular Sidebar Ad Slot — Bottom** (`AdSlot` `sidebarBottom`).

#### Mobile Sticky Bottom Bar (`ArticlePageView.tsx` lines 2590–2795)
Configurable via `articlePageConfig.mobileStickyBar.mode` in 3 modes:
- `share`: Floating WhatsApp, Facebook, X, Telegram, Copy Link buttons.
- `ad`: Mobile 320x50 anchor ad banner.
- `both`: Stacked ad strip + share bar.
*(VERIFIED BUG at lines 2641 & 2741: Telegram share link double-encodes `shareUrl` and `shareTitle` with `encodeURIComponent()` twice.)*

---

### 3.4 Complete News Card Inventory
| Card Variant | Component & File | Where Used | Visual Anatomy & Controls |
|---|---|---|---|
| **1. Standard Editorial Grid Card** | `ArticleCard.tsx` (default variant) | Homepage Main Feed, Category Pages, Archive Page, Search Results | 16:9 rounded thumbnail with hover zoom, category badge, `BREAKING` / `TOP STORY` pill, kicker-styled Hindi headline (`renderStyledHeadline`), optional excerpt (`displayOptions.showExcerptOnMobile`), author + timestamp + views meta row, **Quick Read AI (`⚡`)** button, **Bookmark** icon, **Read Later** icon, **Admin Quick Edit (`✏️`)** pencil button opening inline modal for instant Title + Category edit |
| **2. Hero Featured Card** | `ArticleCard.tsx` (`variant="hero"`) | Category lead story / Top showcase | Large wide/overlay hero card with gradient scrim, larger display headline (`font-kd-headline`), fuller summary excerpt, prominent author/date badge |
| **3. Compact Horizontal Card** | `ArticleCard.tsx` (`variant="compact"`) | `TopCategoriesGrid.tsx` (9x3), Related News, Sidebar lists | Left/Right small square/16:9 thumbnail (`w-24 h-16` or `w-28 h-20`) beside 2-line clamped headline + compact timestamp |
| **4. Spotlight Hero Carousel Slide** | `SpotlightHeroSlider.tsx` | Homepage Spotlight Col 1 (`lg:col-span-6`) | Full-height (`490px–500px`) image slide with bottom dark gradient, category + Breaking pills, large white headline, prev/next arrows, progress/dot indicators, auto-advance interval |
| **5. Spotlight 4-Story Stack Card** | `SpotlightSection.tsx` | Homepage Spotlight Col 2 (`lg:col-span-3`) | Fixed-height stack of 4 ultra-compact story cards with small thumbnail, category tag, and 2-line headline |
| **6. Bottom-to-Top Brief Ticker Item** | `SpotlightBriefTicker.tsx` | Homepage Spotlight Col 3 + Single Article Page Right Sidebar | Vertically scrolling continuous list of headline briefs with bullet dot, category mini-label, timestamp, pause-on-hover, and header "View All" button |
| **7. Trending 4-Style Cards** | `TrendingSection.tsx` | Homepage Trending Division | 4 distinct layouts: (a) `hero_grid` (1 hero + 4 side cards), (b) `grid` (4-col vertical cards), (c) `ranked_list` (numbered `01`–`08` editorial rank cards with view count badge), (d) `carousel` (horizontal snap-scroll cards) |
| **8. Photo Story / Reel Card** | `PhotoGallerySection.tsx` | Homepage Photo Gallery | Vertical portrait card on mobile (horizontal snap reel) / 4-col landscape/portrait grid on desktop with photo count badge (`📷 5 Photos`) and Lightbox launch |
| **9. Video Bulletin Playlist Card** | `VideoSection.tsx` | Homepage Video Studio | Thumbnail with Play icon overlay, duration badge, title, and active "Now Playing" highlight |

---

### 3.5 Category, Regional State & Archive Pages
- **Category Views (`App.tsx`)**: 9 primary categories defined in `CATEGORIES` (`src/data/seedNews.ts`):
  1. `national` (देश / National)
  2. `state` (राज्य / States)
  3. `politics` (राजनीति / Politics)
  4. `business` (व्यापार / Business)
  5. `entertainment` (मनोरंजन / Entertainment)
  6. `tech` (टेक / Technology)
  7. `sports` (खेल / Sports)
  8. `lifestyle` (लाइफस्टाइल / Lifestyle)
  9. `world` (दुनिया / World)
  - Displays a category header banner, article count, lead hero card + responsive 2/3-col grid of `ArticleCard`s.
- **Regional State Views (`RegionalStatesFilterBar.tsx` + `AllStatesDirectoryModal.tsx`)**: Filters articles by matching `article.location`, `article.tags`, or `article.title` against any of India's 28 States + 8 UTs.
- **Archive & Hindi Calendar Page (`ArchivePageView.tsx` — 827 lines)**:
  - Full-text keyword filter, interactive **Hindi Calendar** showing green/red dots on dates that have published articles, **7 quick date presets** (Today, Yesterday, Last 7 Days, Last 30 Days, This Month, Last Month, All Time), custom `From`–`To` date range pickers, Category dropdown, State filter, and **4 sort orders** (Newest First, Oldest First, Most Viewed, Most Liked).

### 3.6 Search System
- Located in `Header.tsx` (desktop inline/expandable search input & mobile search trigger) + `ArchivePageView.tsx`.
- Performs real-time client-side filtering across `article.title`, `article.summary`, `article.content`, `article.tags`, `article.category`, `article.location`, and `article.authorName`.
- Clicking any `#hashtag` in the Header Trending Strip pre-populates the search query and displays matching results.
- *Limitation*: Purely client-side substring matching over loaded articles; no server-side full-text search index, Hindi stemming, or autocomplete suggestions.

### 3.7 Author, Editor & Staff Profile System
- **Seed Author Profiles (`AUTHOR_PROFILES` in `src/data/seedNews.ts`)**: Maps staff names to verified portraits and editorial titles (`getAuthorPhoto()`).
- **Article Author Bio Box (`ArticlePageView.tsx`)**: Shows author photo, name, editorial role, location, and bio beneath the article content (toggleable via `articleMetaSettings`).
- **Editorial Team Profiles (`UserManagementTab.tsx`)**: Admins create/edit staff accounts with avatar upload (auto-compressed WebP) or 8 preset portraits, name, email, phone, bureau/city, bio, role (11 staff roles), and granular permissions.
- **Gap**: There is **no dedicated public `/author/:slug` standalone profile page route**; author visibility is limited to bylines, the article bottom bio box, and the About Us editorial leadership section (`AboutUsPageView.tsx`).

### 3.8 Video, Photo Gallery & Web Stories
- **Video Bulletins (`VideoSection.tsx` + `VideoManagerTab.tsx`)**: Plays YouTube live streams or recorded bulletins via `https://www.youtube-nocookie.com/embed/{id}`. Admins can manage the live stream ID, title, and playlist videos from `VideoManagerTab.tsx` or `AdminSettingsModal` -> `livevideo`.
- **Photo Stories & Galleries (`PhotoGallerySection.tsx`)**: Displays curated photo albums with a full-screen lightbox supporting keyboard navigation (`ArrowLeft`, `ArrowRight`, `Escape`), photo captions, and index counters. Managed in `HeaderFooterSettingsTab.tsx` (`photo_stories` section).
- **Web Stories (AMP Visual Stories)**: No dedicated AMP Web Stories player/format exists; the mobile horizontal swipeable portrait layout in `PhotoGallerySection.tsx` serves as a visual story reel substitute.

### 3.9 Live News & Breaking Coverage
- **Public Live Coverage Desk (`LiveFeedPageView.tsx` — 647 lines)**:
  - Sticky dark header (`bg-slate-950` — dark-mode remnant), Live pulsing badge, other active live-blogs switcher bar, broadcast mini-player toggle, tag & "Only Important / Key Updates" filters, chronological timeline of timestamped updates (`LiveBlogUpdate[]`) with pinned/breaking badges, inline images, and per-update share links.
  - **Verified Partial/Simulated Controls in `LiveFeedPageView.tsx`**:
    - `viewerCount` is simulated client-side (`14820` + random drift every 4s).
    - `autoRefresh` 30-second countdown resets to 30 without executing any re-fetch (updates actually arrive via Firestore `onSnapshot` in `subscribeLiveBlogs`).
    - `soundEnabled` toggle changes UI state only and plays no audio alert.
    - Per-update "Helpful" counter is local React state only (resets on reload).
- **Admin Manager (`LiveNewsManagerTab.tsx` — 733 lines)**: Create/edit/end live blog events, append timestamped updates with importance flag, tag, and photo; synced to Firestore `/live_blogs` + `localStorage('kd_live_blogs')`.

### 3.10 E-Paper System
- **Full-Page Newspaper Reader (`EPaperPageView.tsx` — 664 lines + `EPaperReader.tsx` + `src/utils/epaperEngine.ts`)**:
  - **5 Regional Editions**: National / Main (`national`), Delhi NCR (`delhi`), Uttar Pradesh (`up`), Bihar (`bihar`), Rajasthan/MP (`mp_cg` / configurable via `portalSettings.epaperEditions`).
  - **Date Navigation**: 7-day quick date chips (IST/Asia/Kolkata via `getKolkataDateString()`), native HTML date picker, and URL hash sync (`#epaper?edition=X&date=Y`).
  - **PDF.js Canvas Engine (`EPaperReader.tsx`)**: Uses local worker `/pdf.worker.min.mjs` (`pdfjs-dist`), renders high-DPI canvas pages, supports Single Page vs Dual-Page Spread view, Zoom In/Out/Reset, 90-degree Rotate, Page Thumbnails drawer, In-Document PDF Text Search, Touch Swipe page turning, Fullscreen toggle, Native browser PDF fallback if canvas fails, Direct PDF Download, WhatsApp/Copy Share, and **Interactive E-Paper Clipping (`EPaperPageClippingModal.tsx`)** allowing readers to crop any news clipping from the newspaper page with Khabri Dost masthead branding and download/share as PNG!
  - **Fallback PDF Generator (`downloadDailyEPaperPdf()` in `src/utils/pdfGenerator.ts`)**: Dynamically compiles published articles into a printable newspaper PDF if no uploaded PDF exists.
- **Admin Upload (`EPaperSettingsTab.tsx` — 980 lines + `POST /api/epaper/upload-pdf`)**: Uploads real `.pdf` files (validates `%PDF` magic bytes) to persistent disk at `/public/assets/aistudio/Dainik_KhabriDost_*.pdf` and registers edition metadata in `portalSettings`.

### 3.11 Static & Legal Pages (12-Policy Hub)
- **`LegalPolicyPageView.tsx`**: Unified legal, editorial standards, grievance, and institutional hub with 4 sidebar groups and **12 distinct views**:
  1. **Legal & Data**: Privacy Policy (`privacy`), Terms of Use (`terms`), Cookie Policy (`cookies`), DMCA & Copyright (`dmca`).
  2. **Editorial Standards**: Fact-Checking Policy (`factCheck`), Code of Ethics (`ethics`), Corrections Policy (`corrections`), Content Disclaimer (`disclaimer`).
  3. **Grievance Redressal (IT Rules 2021)**: Grievance Officer details (`grievance`), Interactive Formal Complaint Form (`complaint` -> saves to Firestore `/inquiries`).
  4. **Institution**: Interactive Contact Desk (`contact` -> saves to Firestore `/inquiries`), About Khabri Dost (`about`).
- **Dedicated Standalone Pages**: `AboutUsPageView.tsx` (659 lines — newsroom mission, values, editorial leadership team, bureau offices) and `ContactUsPageView.tsx` (709 lines — contact cards, interactive inquiry form saving to Firestore `/inquiries` via `submitContactInquiry()`).


---

## 4. READER ENGAGEMENT & DAILY UTILITY FEATURES

### 4.1 Opinion Polls (`OpinionPollWidget.tsx`)
- **Placement**: Homepage Right Sidebar & Single Article Page Right Sidebar (toggleable via `sidebarWidgets.showPoll` and customizable in `ArticleWidgetsSettingsTab.tsx`).
- **UI & Controls**: Displays active Hindi poll question, 2–4 clickable radio/option cards, live animated percentage progress bars after voting, total votes counter, and "मतदान सफल / Voted" badge.
- **Admin Configuration**: Admins can customize the poll question and option labels from `ArticleWidgetsSettingsTab.tsx` (stored in `portalSettings.sidebarWidgets.poll`).
- **Evidence-Backed Persistence Gap (`ORIGINAL-PARTIALLY-IMPLEMENTED`)**:
  - Initial vote counts are hardcoded seed integers (`1248`, `612`, `430`, `120` in `OpinionPollWidget.tsx`).
  - Casting a vote only mutates local React state and sets `localStorage('kd_poll_vote_' + pollId)`.
  - There is **no Firestore `/polls` collection** or backend endpoint; vote totals reset to defaults on page reload/new device.

### 4.2 Daily Rashifal (Horoscope) (`widgets/RashifalWidget.tsx` + `src/data/rashifalData.ts`)
- **Placement**: Homepage Right Sidebar & Single Article Page Right Sidebar (toggleable via `sidebarWidgets.showRashifal`).
- **UI & Controls**:
  - Displays all **12 Vedic Zodiac Signs (`OFFICIAL_ZODIAC_LIST`)**: मेष (Aries), वृषभ (Taurus), मिथुन (Gemini), कर्क (Cancer), सिंह (Leo), कन्या (Virgo), तुला (Libra), वृश्चिक (Scorpio), धनु (Sagittarius), मकर (Capricorn), कुंभ (Aquarius), मीन (Pisces).
  - Horizontal scrollable zodiac pill selector with Hindi + English labels and Unicode symbols.
  - Displays daily Hindi prediction text, Lucky Color (शुभ रंग), Lucky Number (शुभ अंक), and daily star rating.
- **Data Engine & Admin Overrides (`ORIGINAL-PARTIALLY-IMPLEMENTED`)**:
  - Uses deterministic date-seeded local Hindi generator `getDailyDynamicRashifal()` in `src/data/rashifalData.ts` so predictions rotate automatically each calendar day without external API calls.
  - Admins can enter manual daily overrides per zodiac sign in `ArticleWidgetsSettingsTab.tsx` (`portalSettings.sidebarWidgets.customRashifal`).
  - *Gap*: No dedicated `/rashifal/:sign` SEO landing pages, weekly/monthly tabs, or career/love/health sub-scores.

### 4.3 Daily Gold Price (`widgets/GoldRateWidget.tsx`)
- **Placement**: Homepage Right Sidebar & Single Article Page Right Sidebar (toggleable via `sidebarWidgets.showGoldRates`).
- **UI & Display**:
  - Shows **24K Gold (10g)**, **22K Gold (10g)**, and **18K Gold (10g)** prices in INR (`₹`) with daily delta badges (`+₹150`, `+₹130`, etc.), city reference label ("भारत सराफा भाव"), and last-updated indicator.
- **Data Engine (`ORIGINAL-PARTIALLY-IMPLEMENTED` / `EXTERNAL-SERVICE-DEPENDENT`)**:
  - Fetches live `USD -> INR` exchange rate from `https://api.frankfurter.app/latest?from=USD&to=INR`.
  - Multiplies that exchange rate against a **hardcoded USD constant (`$881` per 10g 24K)** with **hardcoded daily change deltas** (`+150`, `+130`). It does **not** fetch live spot bullion prices (XAU/USD) or Indian MCX/IBJA city rates.
  - Supports **Manual Admin Overrides** (`portalSettings.sidebarWidgets.customGoldRates`) via `ArticleWidgetsSettingsTab.tsx`.

### 4.4 Daily Silver Price (`widgets/GoldRateWidget.tsx`)
- **Placement**: Embedded in the same `GoldRateWidget.tsx` bullion card beneath Gold rates.
- **UI & Display**: Shows **Silver 1 Kg (चांदी 1 किग्रा)** rate in INR (`₹`) with daily delta badge (`+₹400`).
- **Data Engine (`ORIGINAL-PARTIALLY-IMPLEMENTED` / `EXTERNAL-SERVICE-DEPENDENT`)**:
  - Computes rate from Frankfurter `USD -> INR` rate × **hardcoded `$1028` constant** + hardcoded delta `+400`.
  - Supports **Manual Admin Override** via `ArticleWidgetsSettingsTab.tsx`.

### 4.5 Daily Sudoku & Other Reader Utilities
1. **Daily Sudoku Game (`widgets/SudokuGameWidget.tsx` + `DailySudokuModal.tsx` — 906 lines + `src/utils/sudokuGenerator.ts`)** — `ORIGINAL-IMPLEMENTED-AND-VERIFIED`:
   - Sidebar promo widget launches full-screen/modal 9x9 Sudoku board.
   - Features: 3 difficulty levels (`easy`, `medium`, `hard`), deterministic/generated valid puzzles, Pencil Notes mode, Full Undo/Redo history stack, Real-time conflict highlighting, Mistake counter (3 max), 3 Hints, Live Timer with Pause/Resume, Remaining Digit counters (1–9), Fullscreen toggle, Print Puzzle button, Rules overlay, Victory celebration screen.
2. **AI 3-Bullet Quick Read Drawer (`QuickReadSlidePanel.tsx` — 386 lines)** — `ORIGINAL-IMPLEMENTED-AND-VERIFIED` (with `CREDENTIAL-DEPENDENT` Gemini upgrade + local NLP fallback):
   - Triggered by the `⚡` Quick Read button on article cards.
   - Calls `POST /api/ai/quick-read` (Gemini 3.8 Flash on server with automatic local sentence-extraction fallback).
   - Caches results per session in memory, includes built-in Hindi Web Speech TTS reader (`speakHindiText`), Native Share / Copy Summary, and "पूरी ख़बर पढ़ें" full-article link.
3. **Audio News Reader (`AudioNewsPlayer.tsx` — 252 lines)** — `ORIGINAL-IMPLEMENTED-AND-VERIFIED`:
   - Uses browser `window.speechSynthesis` configured for `hi-IN` (`src/utils/hindiHelpers.ts`).
   - Controls: Play, Pause, Resume, Stop, playback rate selector (`0.8x`–`1.5x`), live speaking animation.
4. **Bookmarks (`BookmarksModal.tsx` + `toggleBookmark` in `newsService.ts`)** — `ORIGINAL-IMPLEMENTED-AND-VERIFIED`:
   - Persisted per authenticated Firebase user in Firestore `/bookmarks/{bm_uid_articleId}` with real-time `onSnapshot` sync (`subscribeToUserBookmarks`). Requires Google Sign-In.
5. **Read Later Queue (`ReadLaterModal.tsx` + `toggleReadLater` in `newsService.ts`)** — `ORIGINAL-IMPLEMENTED-AND-VERIFIED`:
   - Persisted in Firestore `/read_laters/{rl_uid_articleId}` for signed-in users AND seamlessly falls back to `localStorage('kd_guest_read_later')` for guest readers! Shows estimated Hindi reading time (`3 मिनट पठन`), individual remove, and Clear All.
6. **Emoji Reactions (`Reactions.tsx`)** — `ORIGINAL-IMPLEMENTED-AND-VERIFIED`:
   - 5 emoji reactions (`like`, `love`, `insightful`, `surprised`, `funny`) synced to Firestore `articles/{id}.reactions` & `likesCount`.
7. **Article Comments (`ArticlePageView.tsx`)** — `ORIGINAL-IMPLEMENTED-AND-VERIFIED`:
   - Real-time Firestore `/comments` feed (`subscribeToComments`), Google Auth required to post, author/admin delete permission enforced by `firestore.rules`.
8. **Newsletter Subscription & Reader Preferences (`SubscriberPreferencesModal.tsx` + `Footer.tsx`)** — `ORIGINAL-PARTIALLY-IMPLEMENTED`:
   - Allows readers to subscribe with email, name, preferred categories (Politics, National, Sports, Business, Tech, Cinema, State), and digest cadence (7 AM Morning, Instant Breaking, Weekly Deep Dive, All Daily).
   - *Gap*: Saved only in browser `localStorage('kd_subscribers')` via `useNewsPortalData.ts` (despite `/subscribers/{subscriberId}` rules existing in `firestore.rules`!). No real email provider (Resend/SendGrid/Mailchimp) is connected; admin "Send Newsletter" only runs a 1.2s simulated success toast.
9. **Homepage Lead-Capture / Alert Popup (`PortalPopup.tsx`)** — `ORIGINAL-IMPLEMENTED-AND-VERIFIED`:
   - Supports 5 admin-selected popup types (`breaking_alert`, `newsletter_subscribe`, `special_coverage`, `festive_greeting`, `app_install`), configurable delay seconds, session frequency, headline, description, image, and CTA button.
10. **Citizen News Submission (`SubmitNewsPageView.tsx` — 587 lines)** — `ORIGINAL-PARTIALLY-IMPLEMENTED`:
    - Public citizen journalism intake form with headline, category, location, incident date, description, up to 3 base64 image uploads (≤5MB each), video URL, anonymous whistleblower toggle, and hidden honeypot anti-spam field.
    - Submits to `POST /api/citizen-news/submit` (stored in volatile server RAM array `citizenSubmissionsStore`, max 200 items, lost on server restart) + mirrors into browser `localStorage('kd_citizen_submissions')`.
    - *Defect*: Uses 4 native `window.alert()` calls (`lines 83, 91, 116, 121`) which are blocked/discouraged inside iframes.

---

## 5. SHARING & SOCIAL MEDIA FEATURES

### 5.1 Reader-Facing Share Placements
| Placement | File | Supported Platforms / Actions | Notes / Verified Bugs |
|---|---|---|---|
| **Article Byline & Bottom Share Strip** | `ArticlePageView.tsx` | WhatsApp, Facebook, X (Twitter), Telegram, LinkedIn, Email, Copy Link, Print / PDF Export (`generateArticlePdf`) | Platform visibility individually toggleable in `AdminSettingsModal` -> `share` (`portalSettings.sharePlatforms`) |
| **Desktop Sticky Mini Reading Header** | `ArticlePageView.tsx` | WhatsApp, X, Copy Link | Appears after scrolling past hero |
| **Mobile Floating WhatsApp Pill** | `ArticlePageView.tsx` | Direct WhatsApp share | Fixed bottom-right on mobile |
| **Mobile Sticky Bottom Bar** | `ArticlePageView.tsx` (lines 2590–2795) | WhatsApp, Facebook, X, Telegram, Copy Link (`share` or `both` modes) | **VERIFIED BUG (`lines 2641, 2741`)**: Telegram URL double-encodes `shareUrl` & `shareTitle` (`encodeURIComponent` called twice), breaking Telegram share preview links! |
| **Quick Read Slide Panel** | `QuickReadSlidePanel.tsx` | Web Share API (`navigator.share`) + Copy 3-bullet summary | Working |
| **E-Paper Page & Clippings** | `EPaperPageView.tsx`, `EPaperPageClippingModal.tsx` | WhatsApp share, Copy edition URL, Download PNG Clipping, Download PDF | Working |
| **Live Coverage Updates** | `LiveFeedPageView.tsx` | Per-update WhatsApp/X/Copy share | Working |
| **Header & Footer Official Social Channels** | `Header.tsx`, `Footer.tsx`, `MobileSidebarSettingsTab.tsx` | WhatsApp Channel, Telegram Channel, Facebook, X, YouTube, Instagram + Unlimited Custom Channels (Threads, LinkedIn, Bluesky, etc.) | Managed from `HeaderFooterSettingsTab.tsx` -> `social` |

### 5.2 Social SEO, OG Cards & Auto-Share Automation
- **Dynamic Client Meta Tag Updates (`App.tsx`)**: Updates `document.title`, `<meta name="description">`, `og:title`, `og:description`, `og:image`, and `<link rel="icon">` on view/article/brand change.
  - *SEO Gap*: Because `server.ts` serves static `index.html` without server-side HTML meta-tag injection for `/article/:id`, social crawlers (WhatsApp, Facebook, X bots that do not execute JS) only see the static default tags in `index.html`.
- **Social Share Card Previewer (`admin/SocialSharePreviewModal.tsx`)**: Lets admins preview how any article looks as a Facebook, X/Twitter, and WhatsApp OpenGraph card.
- **Auto-Share Webhook Dispatcher (`PublisherCMS.tsx` -> `autoshare` tab + `POST /api/social/webhook-dispatch`)**:
  - Sends JSON `news.published` payload to Zapier, Make.com, Buffer, or Discord webhooks with SSRF protection (`isSafeExternalUrl()` blocks localhost/private IPs/metadata endpoints).
  - *Gap*: Webhook URL is stored only in `localStorage('kd_social_webhook_url')` and only triggered manually via test/share button (not automatically on every publish). Endpoint lacks admin auth verification.

---

## 6. COMPLETE HEADER, FOOTER, SIDEBAR & ADVERTISEMENT INVENTORY

### 6.1 Header Administration (`HeaderFooterSettingsTab.tsx` + `BrandCustomizerTab.tsx`)
- **Brand Identity**: English Title, Hindi Title, Tagline, Show Tagline (Global / Desktop / Mobile), Custom Logo URL + local file upload (Base64 data URL), Logo Height Slider (`28px–80px`), Show Site Title alongside Logo toggle, Custom Browser Favicon uploader, Primary & Secondary Brand Colors + 8 1-click presets.
- **Header Element Toggles**: Date display, Live TV button, E-Paper button, Search bar, Citizen News button, My City selector, Bookmarks/Read Later buttons, Breaking Ticker bar, Trending Hashtags strip, Social icons.
- **Navigation Menu Ordering**: Reorder, rename, toggle visibility, and add custom links to desktop & mobile navigation items + Indian State Editions list.
- **Mobile Drawer Customizer (`MobileSidebarSettingsTab.tsx`)**: Custom drawer logo/header, quick action buttons, WhatsApp/Telegram official channel promo cards, custom nav links, font size styling, social icons, newsletter form.

### 6.2 Footer Administration (`HeaderFooterSettingsTab.tsx` + `Footer.tsx`)
- **4-Column Light Editorial Footer**:
  - Col 1: Brand identity, footer logo (`footerLogoUrl`), newsroom bio/about paragraph, social icons + custom channels.
  - Col 2: Quick News Categories directory.
  - Col 3: Important Portal Links (E-Paper, Live News, Archive, Citizen Reporter, About, Contact) & Legal Compliance Links (Privacy, Terms, Fact-Check, Ethics, Corrections, Grievance).
  - Col 4: Newsroom Contact Desk (email, phone, address, RNI registration number `DELHIN/2026/00000`, editorial partner credit) & Newsletter email capture form.
  - **Mobile Behavior**: Columns collapse into space-saving interactive accordions on small screens.
- **Mobile Bottom Navigation (`MobileBottomNav.tsx` + `HeaderFooterSettingsTab.tsx -> mobile_footer`)**:
  - 5-button persistent mobile bar with 1-click layout presets (`BOTTOM_NAV_PRESETS`), custom icons/labels/actions, dedicated E-Paper slot, and enable/disable toggle.

### 6.3 Complete Advertisement Engine & Slot Inventory
- **Core Engine (`AdSlot.tsx` — 378 lines + `AdBanner.tsx` — 64 lines + `AdBreakpointEditor.tsx` — 500 lines)**:
  - **One-Slot-One-Source Priority Architecture**: Each slot supports 4 mutually exclusive modes:
    1. `adsense`: Google AdSense `<ins class="adsbygoogle">` unit using `adsenseClientId` (`ca-pub-...`) + `adsenseSlotId`.
    2. `private`: Direct-sold sponsor banner image (`imageUrl`), destination `linkUrl`, alt text, and "Sponsored" label.
    3. `custom` / `html`: Raw HTML/JavaScript ad network snippet (injected via `dangerouslySetInnerHTML` + dynamic `<script>` re-execution).
    4. `testing` (`isTestingMode`): Visual placeholder preview card showing slot dimensions & breakpoint label for layout QA.
  - **Per-Device Responsive Breakpoints (`AdBreakpointEditor.tsx`)**: Separate configuration overrides for **Mobile (`<640px`)**, **Tablet (`640px–1024px`)**, and **Desktop (`>=1024px`)** including enable/disable, width/height, image, or slot ID.

#### Exhaustive Advertisement Slot Matrix
| Slot ID | Placement & Screen | Recommended Sizes (Desktop / Mobile) | Admin Config Location | Status & Verified Findings |
|---|---|---|---|---|
| **AD-001** | **Top Header Leaderboard** (`App.tsx`) | `728x90` / `970x90` (Desktop), `320x50` / `320x100` (Mobile) | `AdvertisementTab` + `HeaderFooterSettingsTab` | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **AD-002** | **Homepage Mid-Page Banner** (`App.tsx`) | `728x90` / `970x90` (Desktop), `300x250` (Mobile) | `AdvertisementTab` | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **AD-003** | **Article Top Leaderboard** (`ArticlePageView.tsx:1120`) | `728x90` (Desktop), `320x50` (Mobile) | `AdvertisementTab` | **`ORIGINAL-IMPLEMENTED-BUT-BROKEN`**: `ArticlePageView` omits `adsenseClientId`, `adsenseSlotId`, `customScriptOrHtml`, and `isTestingMode` props on `AdBanner`! |
| **AD-004** | **Article In-Content Mid-Story Ad** (`ArticlePageView.tsx:1833`) | `728x90` / `300x250` | `AdvertisementTab` | **`ORIGINAL-IMPLEMENTED-BUT-BROKEN`**: Hardcodes `type="adsense"` and omits `adsenseClientId`/`adsenseSlotId`/`customScriptOrHtml`, ignoring private sponsor banners and admin AdSense IDs! |
| **AD-005** | **Article Bottom Post-Content Ad** (`ArticlePageView.tsx:2049`) | `728x90` / `336x280` | `AdvertisementTab` | **`ORIGINAL-IMPLEMENTED-BUT-BROKEN`**: Same bug — hardcodes `type="adsense"` and omits AdSense/script/testing props! |
| **AD-006** | **Modular Sidebar Top Ad** (Home & Article Right Sidebar) | `300x250` / `300x600` | `SidebarAdConfigTab` (`sidebarAdConfig.top`) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **AD-007** | **Modular Sidebar Middle Ad** (Home & Article Right Sidebar) | `300x250` | `SidebarAdConfigTab` (`sidebarAdConfig.middle`) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **AD-008** | **Modular Sidebar Bottom Sticky Ad** (Home & Article Right Sidebar) | `300x250` / `300x600` (sticky) | `SidebarAdConfigTab` (`sidebarAdConfig.bottom`) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **AD-009** | **Footer-End Sticky Banner Ad** (`Footer.tsx`) | `728x90` / `970x90` (Desktop), `320x50` (Mobile) | `AdvertisementTab` (`footerBannerAd`) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` — Includes left-side **Close / Minimize / Restore** dock persisted in `sessionStorage`! |
| **AD-010** | **Desktop Sticky Floating Ad** (`App.tsx`) | `728x90` / `300x250` | `AdvertisementTab` (`desktopStickyAd`) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| **AD-011** | **Mobile Sticky Bottom Anchor Ad** (`ArticlePageView.tsx`) | `320x50` | `AdvertisementTab` + `ArticleMetaSettingsTab` (`mobileStickyBar`) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` (works in `ad` and `both` modes) |

---

## 7. SUPER ADMIN, ADMIN & ALL USER ROLES (RBAC MATRIX)

### 7.1 Authentication Architecture (`src/context/AuthContext.tsx` + `StaffLoginModal.tsx`)
1. **Hardcoded Root Super Admin Whitelist (`AuthContext.tsx:8-9`)**:
   - `ADMIN_EMAIL = 'khabridost.com@gmail.com'`
   - `ALT_ADMIN_EMAIL = 'khabaridost.com@gmail.com'`
   - Both emails are also mirrored in `firestore.rules` `isAdmin()` helper.
2. **Three Login Flows in `StaffLoginModal.tsx`**:
   - **Tab 1 — Google Whitelist OAuth (`loginAsStaffWithGoogle`)**: Real Firebase Google Sign-In popup; verifies email against root whitelist or `kd_editorial_users`; syncs `/users/{uid}` and `/admins/{uid}` in Firestore. **This is the ONLY flow that grants valid Firestore write tokens.**
   - **Tab 2 — Direct Super Admin 1-Click (`loginAsSuperAdminDirectly`)**: Writes a `staffSession` object into `localStorage('kd_staff_session')` without any password or Firebase OAuth verification.
   - **Tab 3 — Registered Staff Email (`loginAsStaffWithEmail`)**: Looks up email in `localStorage('kd_editorial_users')` without password or OAuth.
   - **CRITICAL VERIFIED DISCREPANCY (`AuthContext.tsx:466-479`)**: `isAdmin` and `isStaff` require `!!user` (active Firebase Auth user whose email matches `staffSession.email`), OR `userProfile?.role` from Firestore, OR `isOwner`. Consequently, Tabs 2 & 3 (`loginAsSuperAdminDirectly` / `loginAsStaffWithEmail`) set `staffSession` in `localStorage` but **cannot pass `isAdmin`/`isStaff` checks or Firestore security rules** unless the browser is already signed into Firebase Google Auth with that exact email!
3. **Stale Session Re-Authentication (`isSessionStale` / `reauthenticateAdmin`)**: Admin sessions expire after `ADMIN_SESSION_TIMEOUT_MS` and prompt Google re-authentication inside `AdminBackendPanel`.

### 7.2 Complete Roles & Permissions Matrix (UI Defined vs Actually Enforced)
`UserManagementTab.tsx` defines **11 Editorial Staff Roles** with 8 granular permission booleans (`StaffPermissions`), while `AuthContext.tsx` & `firestore.rules` enforce only **3 coarse tiers**:

| Role ID (`StaffRole` / `UserProfile`) | Label | Configured UI Permissions (`DEFAULT_PERMISSIONS_BY_ROLE`) | Actual Runtime UI Enforcement (`AdminBackendPanel`) | Actual Firestore Rules Enforcement (`firestore.rules`) | Status |
|---|---|---|---|---|---|
| `super_admin` | Super Admin | All 8 flags `true` (Publish, Edit All, Delete, Media, SEO, Settings, Users, Monetization) | Full access (`isAdmin === true`) | `isAdmin()` — Full read/write across all 10 collections | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| `admin` *(Firestore `users.role`)* | Admin | Equivalent to Super Admin | Full access (`isAdmin === true`) | `isAdmin()` — Full read/write | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| `editor_in_chief` | Editor-in-Chief | All `true` except `canManageMonetization: false` | Treated as coarse `isStaff` (sees all 39 tabs; top Save button hidden unless `isAdmin`) | Only enforced if `/users/{uid}.role == 'editor'` (`isStaff()`) | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `editor` | Editor | Publish, Edit All, Delete, Media, SEO = `true`; Settings, Users, Monetization = `false` | Coarse `isStaff` — granular per-tab locks NOT checked! | `isStaff()`: Can read/create articles, edit/delete **own** articles only (`authorUid == uid`), write `/media`, `/live_blogs`, `/inquiries`; CANNOT write `/settings` | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `senior_editor` | Senior Editor | Same as Editor except `canDeleteArticles: false` | Coarse `isStaff` (no per-tab gating) | Not recognized in `firestore.rules` `isStaff()` (only checks `['admin','editor','reporter']`)! | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `sub_editor` | Sub-Editor | Publish, Edit All, Media, SEO = `true`; Delete, Settings, Users, Monetization = `false` | Coarse `isStaff` (no per-tab gating) | Not recognized in `firestore.rules` `isStaff()`! | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `reporter` | Reporter | `canAccessMediaLibrary: true` only; `canPublishDirectly: false` | Coarse `isStaff` (can still access Publish UI) | `isStaff()`: Can create articles & edit/delete own articles | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `journalist` | Journalist | Same as Reporter | Coarse `isStaff` | Not in `firestore.rules` `isStaff()` | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `contributor` | Contributor / Columnist | All 8 flags `false` (draft submission only) | Coarse `isStaff` | Not in `firestore.rules` `isStaff()` | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `seo_manager` | SEO Manager | Edit All, Media, SEO = `true`; Publish/Delete/Settings = `false` | Coarse `isStaff` | Not in `firestore.rules` `isStaff()` | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `analyst` | Data Analyst | All 8 flags `false` (read-only analytics intended) | Coarse `isStaff` | Not in `firestore.rules` `isStaff()` | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `fact_checker` | Fact Checker | `canAccessMediaLibrary: true` only | Coarse `isStaff` | Not in `firestore.rules` `isStaff()` | `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| `reader` *(Signed-in Public User)* | Authenticated Reader | Public portal + Bookmarks + Read Later + Comments + Reactions | Blocked from Admin Panel (`!isAdmin && !isStaff`) | `isSignedIn()`: Read published articles, CRUD own bookmarks/read_laters/comments/profile | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| `guest` *(Anonymous Visitor)* | Public Visitor | Public portal + Guest Read Later (`localStorage`) + Citizen News Submit + Contact Form + Sudoku + Poll (local) | Blocked from Admin Panel | Read published articles/comments/settings/media/live_blogs; Create `/inquiries`, `/subscribers`; Update article `viewsCount`/`likesCount`/`reactions` | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |


---

## 8. COMPLETE ADMIN SIDEBAR & EVERY ADMIN MODULE INVENTORY

### 8.1 Primary Admin Panel (`AdminBackendPanel.tsx` — 3,964 lines)
WordPress-style light-mode admin workspace featuring:
- **Top Header Bar**: Mobile drawer toggle, KD Admin brand badge, "Visit Live Portal" button, live save toast, **1-Click "Reset Fonts"** button, primary **"Save Changes"** button (`isAdmin` only), active Staff member badge, Exit (`X`) button.
- **Left Collapsible Sidebar**: Real-time **Menu Search Filter**, **Expand All / Collapse All** toggle, and **7 Primary Menu Groups containing 39 distinct sidebar items/views**:

#### Group 1: `Dashboard` (3 Modules)
| # | Tab ID | Sidebar Label | Source Component | Key Controls, Data & Verified Status |
|---|---|---|---|---|
| 1 | `dashboard` | Overview | Inline in `AdminBackendPanel.tsx` + `LiveTrendingKeywordsWidget.tsx` | KPI cards (Total Articles, Total Views, Breaking Count, Active Subscribers), Quick Actions, Recent Articles list, Live Trending Keywords Widget (calls `GET /api/ai/google-trends` static pool). Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 2 | `speed_vitals` | Speed & Vitals (`98/100`) | `admin/SpeedWebVitalsTab.tsx` (305L) | Performance toggles (Native Lazy Loading, WebP Compression, DNS Prefetch/Preconnect, Non-Critical Script Deferral, Mobile Viewport settings) saved to `portalSettings.speedVitals`. Note: Badge `98/100` is static UI text, not live Lighthouse telemetry. Status: `ORIGINAL-PARTIALLY-IMPLEMENTED` |
| 3 | `seo_audit` | SEO Audit & Sitemap (`PRO`) | `admin/SEOAuditTab.tsx` (953L) + `BulkSeoMetaEditor.tsx` (874L) | Live technical SEO audit scoring articles, XML Sitemap (`/sitemap.xml`), Google News Sitemap (`/news-sitemap.xml`), RSS 2.0 (`/rss.xml`), `robots.txt` links, Schema.org JSON-LD (`NewsMediaOrganization`/`NewsArticle`) inspector, Broken Link Checker, Bulk SEO Meta Tags Editor with SERP simulation. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |

#### Group 2: `Posts & Content` (7 Modules)
| # | Tab ID | Sidebar Label | Source Component | Key Controls, Data & Verified Status |
|---|---|---|---|---|
| 4 | `articles` | All Articles | `admin/BulkArticleManager.tsx` (604L) + `SocialSharePreviewModal.tsx` (255L) | Search, category/status filters, bulk selection & bulk delete/publish/breaking toggles, quick view, Social Share Card Previewer modal, open in `RichPostEditorModal`. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 5 | `new_article` | Write New Article (`NEW`) | `RichPostEditorModal.tsx` (1,813L, `inline={true}`) | Full WordPress Gutenberg-style inline article publisher (see Section 9). Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 6 | `pipeline_calendar` | Pipeline & Calendar (`SCHEDULE`) | `admin/ScheduledPipelineCalendarTab.tsx` (505L) | Visual monthly editorial calendar of scheduled, draft, pending_review, and published posts; click to edit/reschedule. Auto-promoted client-side via `checkAndPublishScheduledArticles()`. Status: `ORIGINAL-PARTIALLY-IMPLEMENTED` *(client-side cron only, no server background scheduler)* |
| 7 | `citizen_news` | Citizen News Desk | `admin/CitizenSubmissionsTab.tsx` (352L) | Reviews citizen reporter submissions (`pending` / `verified` / `rejected` / `published`), converts submission directly into draft article in editor. Status: `ORIGINAL-PARTIALLY-IMPLEMENTED` *(server RAM + browser `localStorage`, not Firestore)* |
| 8 | `live` | Live Coverage Desk | `admin/LiveNewsManagerTab.tsx` (733L) | Create/edit/archive `LiveBlogEvent` streams, post timestamped live updates with importance badges & photos, configure Live nav visibility. Synced to Firestore `/live_blogs`. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 9 | `trending` | Trending & Tickers | Inline in `AdminBackendPanel.tsx` | Toggle Trending division, title/badge, select 4 layouts (`hero_grid`, `grid`, `ranked_list`, `carousel`), item count (`4–12`), auto-trending views slider (`100–2000`), pin/unpin & reorder trending articles, Breaking Ticker speed presets + custom seconds (`20–180s`), Trending `#hashtags` add/remove. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 10 | `epaper` | E-Paper Edition (`PDF`) | `admin/EPaperSettingsTab.tsx` (980L) | Upload real PDF files via `POST /api/epaper/upload-pdf` (validates `%PDF`), assign edition region & date, view/manage dated PDF archive, toggle E-Paper visibility. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` *(security note: upload route lacks server auth)* |

#### Group 3: `Media & Assets` (3 Modules)
| # | Tab ID | Sidebar Label | Source Component | Key Controls, Data & Verified Status |
|---|---|---|---|---|
| 11 | `media` | Media Library | `admin/MediaLibraryTab.tsx` (4,280L) | Full Digital Asset Management (DAM): Custom folders (`localStorage('kd_media_folders')`), drag-drop upload with WebP compression (`imageCompressor.ts`), Aspect Ratio Cropping Presets (16:9, 4:3, 1:1, 9:16), Khabri Dost Brand Watermark Canvas Engine, Royalty-Free Stock Press Photos library, Image SEO & Alt Text Editor, Responsive Video Embed Helper, Safe Bulk Deletion. Metadata synced to Firestore `/media`. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 12 | `video_gallery` | Video Bulletins & Reels | `admin/VideoManagerTab.tsx` (694L) | Manage YouTube Live stream ID, video bulletin playlist items (YouTube ID, title, category, duration, thumbnail), toggle homepage video studio. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 13 | `photo_stories` | Photo Stories & Gallery | `admin/HeaderFooterSettingsTab.tsx` (`defaultSection="photo_stories"`) | Add/edit/delete photo gallery albums and slides displayed in `PhotoGallerySection.tsx`. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |

#### Group 4: `Appearance & Layout` (10 Modules)
| # | Tab ID | Sidebar Label | Source Component | Key Controls, Data & Verified Status |
|---|---|---|---|---|
| 14 | `brand_customizer` | Brand Customizer & Colors (`NEW`) | `admin/BrandCustomizerTab.tsx` (585L) | Live WYSIWYG masthead preview, English/Hindi site title, tagline + desktop/mobile visibility toggles, Primary & Secondary color pickers + 8 editorial presets, Header/Footer Logo & Favicon URL/file uploaders, Logo Height slider (`28–80px`), Show Title Alongside Logo toggle. Status: **`ORIGINAL-IMPLEMENTED-BUT-BROKEN`** *(color picker updates `--brand-red`/`--brand-primary` CSS vars, but Tailwind utilities across portal use hardcoded `bg-red-600`/`text-red-600`!)* |
| 15 | `homepage_sections` | Homepage Sections | `admin/HomepageSectionsSettingsTab.tsx` (403L) | Master enable/disable switches for Spotlight, Live Feed Strip, Live Header Link, Digital Video Studio, Photo Stories, Trending Strip, Breaking Ticker, Top Categories Grid. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 16 | `spotlight` | Spotlight Hero | `admin/SpotlightSettingsTab.tsx` (762L) | Configure 3-column Spotlight: Col 1 Hero Carousel (auto-play, interval, slide count, manual article pinning), Col 2 4-Story Stack (source category/pinning), Col 3 Bottom-to-Top Brief Ticker (title, category, speed, pause-on-hover). Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 17 | `settings_header` | Header & Navigation | `admin/HeaderFooterSettingsTab.tsx` (`defaultSection="header"`) | Header visibility toggles, desktop/mobile navigation menu ordering & custom links, State Editions ordering. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 18 | `typography` | Typography & Fonts (`FONTS`) | `admin/TypographySettingsTab.tsx` (832L) | Global Hindi/English font family selector (`FONT_OPTIONS` — 16 Google Fonts), 1-click editorial typography presets (`TYPOGRAPHY_PRESETS`), Base scale sliders, **18 granular section-level font overrides** (Header, Navbar, Breaking Ticker, Spotlight, Section Titles, Card Titles, Article Title, Summary, Body, Headings, Blockquote, Meta, Sidebar, Footer, Mobile Drawer, Admin Editor, etc.) + Reset Fonts confirmation modal. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 19 | `article_meta` | Article Single View | `admin/ArticleMetaSettingsTab.tsx` (1,937L) | 6 sub-tabs (`identity`, `action_bar`, `disclaimer`, `related`, `layout`, `mobile_bar`): Toggle category/breaking badges, author credentials, 1-line utility action bar, social share buttons, customizable post-content Disclaimer box, Related News grid/columns/width studio, and Mobile Sticky Bottom Bar (`share`/`ad`/`both`). Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 20 | `sidebar_widgets` | Sidebar & Rashifal | `admin/ArticleWidgetsSettingsTab.tsx` (1,315L) | Enable/disable & reorder right sidebar modules (Spotlight Brief Ticker, Gold/Silver Rates + manual rate overrides, Daily Rashifal + per-sign manual overrides, Reader Opinion Poll question/options editor, Sudoku Game promo, Reading Progress bar, WordPress-style modular widget manager). Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 21 | `mobile_sidebar` | Mobile Drawer Menu | `admin/MobileSidebarSettingsTab.tsx` (705L) | 6 configuration blocks: Drawer header & logo, Top quick action buttons, Official WhatsApp & Telegram Join cards, Menu navigation & custom links, Sidebar typography styling, Social icons & newsletter toggle. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 22 | `settings_footer` | Footer & About Section | `admin/HeaderFooterSettingsTab.tsx` (`defaultSection="footer"`) | Footer about paragraph, footer logo, RNI registration number, branding partner credit, quick links, copyright text. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 23 | `mobile_footer` | Mobile Bottom Nav (`BAR`) | `admin/HeaderFooterSettingsTab.tsx` (`defaultSection="mobile_footer"`) | 5-button persistent mobile bottom navigation bar configurator, 1-click presets (`BOTTOM_NAV_PRESETS`), dedicated E-Paper slot, sticky bar toggles. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |

#### Group 5: `Marketing & Audience` (6 Modules)
| # | Tab ID | Sidebar Label | Source Component | Key Controls, Data & Verified Status |
|---|---|---|---|---|
| 24 | `monetization` | AdSense & Monetization | `admin/AdvertisementTab.tsx` (1,327L) + `AdBreakpointEditor.tsx` (500L) | Global AdSense Publisher ID (`ca-pub-...`), Testing Mode toggle, full per-slot & per-breakpoint (Mobile/Tablet/Desktop) configurator for Header Leaderboard, In-Article Mid Ad, Sidebar Rectangle, Footer-End Sticky Banner, Desktop Sticky Floating Ad, and Mobile Sticky Bottom Anchor Ad. Status: `ORIGINAL-PARTIALLY-IMPLEMENTED` *(3 article-page slots ignore config due to missing props in `ArticlePageView.tsx`)* |
| 25 | `sidebar_ads` | Sidebar Ad Slots | `admin/SidebarAdConfigTab.tsx` (477L) | Modular configurator for Right Sidebar `Top`, `Middle`, and `Bottom` ad slots (AdSense / Private Image / Custom HTML-JS / Testing Mode + responsive breakpoints). Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 26 | `inquiries` | Contact Inquiries | `admin/ContactInquiriesTab.tsx` (457L) | Inbox for Contact Us & Grievance/Complaint submissions from Firestore `/inquiries`, status workflow (`new`, `read`, `replied`, `resolved`), internal admin notes, delete inquiry. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 27 | `subscribers` | Subscribers & VIPs | Inline in `AdminBackendPanel.tsx` | Filter subscribers by category preference, view digest format & VIP/Active badges, manually Add Reader, Delete Subscriber, Broadcast Newsletter modal. Status: `ORIGINAL-PARTIALLY-IMPLEMENTED` *(stored only in `localStorage`; newsletter send is a 1.2s UI simulation with no SMTP/ESP)* |
| 28 | `notifications` | Push Notifications | Inline in `AdminBackendPanel.tsx` | Compose headline, message, audience segment (`all`/`breaking`/`sports`/`business`), target article ID; shows live `NotificationToast` on local portal and appends to Sent History. Status: `ORIGINAL-PARTIALLY-IMPLEMENTED` *(in-app toast + `localStorage` only; no Web Push / FCM Service Worker; reach/clicks display default fallback figures `12,400`/`820`)* |
| 29 | `popups` | Reader Alerts & Popups | Inline in `AdminBackendPanel.tsx` | Enable/disable `PortalPopup`, select 5 popup types, edit title/description/image/CTA/delay/frequency, live side-by-side preview. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |

#### Group 6: `Users & Roles` (2 Modules)
| # | Tab ID | Sidebar Label | Source Component | Key Controls, Data & Verified Status |
|---|---|---|---|---|
| 30 | `users` | Editorial Team | `admin/UserManagementTab.tsx` (1,493L) | Grid / Table / Role-Matrix views, search & role filter, Create/Edit/Delete staff across 11 roles, avatar upload (WebP compressed) or 8 presets, toggle 8 granular `StaffPermissions` + allowed categories. Status: `ORIGINAL-PARTIALLY-IMPLEMENTED` *(persisted only in `localStorage('kd_editorial_users')`; granular flags not enforced in `AdminBackendPanel` or `firestore.rules`)* |
| 31 | `admins` | Admin Security & Access | `admin/AdminManagementTab.tsx` (487L) | Root Super Admin info card, **Real JSON Backup Download & Restore** (`generatePortalBackupData`/`restorePortalBackupData`), Operations Mode (Maintenance toggle + Purge Cache), Cloud Health metrics, Security Protocol Checklist + Audit Log drawer. Status: `ORIGINAL-PARTIALLY-IMPLEMENTED` *(Backup/Restore is real; Maintenance toggle, Purge Cache, 99.98%/42ms metrics, and 4 Audit Log lines are local UI mocks!)* |

#### Group 7: `System Settings` (9 Modules)
| # | Tab ID | Sidebar Label | Source Component | Key Controls, Data & Verified Status |
|---|---|---|---|---|
| 32 | `settings_general` | General & Branding | `admin/HeaderFooterSettingsTab.tsx` (`defaultSection="branding"`) | Site name, tagline, logo, contact defaults, general metadata. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 33 | `settings_social` | Social Channels & Links | `admin/HeaderFooterSettingsTab.tsx` (`defaultSection="social"`) | Official WhatsApp, Telegram, Facebook, X, YouTube, Instagram URLs + add/remove unlimited custom social channels. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 34 | `settings_policies` | Legal Policies & Compliance | `admin/HeaderFooterSettingsTab.tsx` (`defaultSection="policies"`) | Edit Grievance Officer details, RNI info, and legal policy text/metadata for `LegalPolicyPageView`. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 35 | `settings_contact` | Newsroom Contact Desk | `admin/HeaderFooterSettingsTab.tsx` (`defaultSection="contact"`) | Edit official newsroom email, phone, bureau address, working hours, map coordinates. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 36 | `google_suite` | Google Suite (GA4 & GSC) | `admin/GoogleSuiteSettingsTab.tsx` (340L) + `utils/useGoogleServices.ts` (155L) | Configure GA4 Measurement ID (`G-...`), Google Tag Manager ID (`GTM-...`), Google Search Console meta verification tag, and Google AdSense Publisher ID (`ca-pub-...`); dynamically injects scripts & meta tags into `<head>` via `useGoogleServices`. Status: `EXTERNAL-SERVICE-DEPENDENT` |
| 37 | `ai_seo_assistant` | AI SEO Assistant (`AI`) | `admin/AiSeoAssistantModule.tsx` (590L) | Standalone AI SEO Studio: Enter topic or draft -> calls `/api/ai/draft-article-seo` or `/api/ai/generate-seo-meta` -> generates Hindi title + 3 alternatives, romanized slug, meta description + 2 alternatives, focus keywords, tags, 3–4 highlights, full body draft, and 1-click "Load into Editor". Status: `CREDENTIAL-DEPENDENT` *(full Gemini 3.8 Flash with server key; works offline via NLP fallback)* |
| 38 | `api_config` | API Keys & Cloud Providers (`KEYS`) | `admin/ApiConfigTab.tsx` (661L) | Select Primary AI Engine (`gemini`, `openai`, `anthropic`), input/mask/test keys via `POST /api/admin/validate-key`, configure Google Trends region/language/refresh rate. Status: `ORIGINAL-PARTIALLY-IMPLEMENTED` *(Only Gemini is called by backend; OpenAI/Anthropic only pass regex validation and are never invoked; raw keys saved in plaintext browser `localStorage` while stripped from Firestore)* |
| 39 | `backup_restore` | Database Backup & Restore (`BACKUP`) | `admin/DatabaseBackupRestoreTab.tsx` (370L) | Dedicated full JSON database snapshot export & validated restore modal across `settings`, `articles`, `mediaAssets`, `liveBlogs`, `inquiries`, `subscribers`, and `citizenSubmissions`. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 40 | `factory_reset` | Factory Reset (`RESET`) | Inline in `AdminBackendPanel.tsx` | Restores `DEFAULT_PORTAL_SETTINGS` + resets `:root` CSS variables (`resetRootCssVariablesToDefault()`) with checkbox to preserve `apiConfig`. Status: `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |

### 8.2 Secondary Admin Surfaces
1. **`AdminSettingsModal.tsx` (1,555 lines — 5 Groups, 22 Tabs)**: Live-syncing quick customizer modal launched from the public portal's Admin Live Studio bar. Exposes 22 tabs (`homepage_sections`, `spotlight`, `articlemeta`, `sidebar_widgets`, `sidebar_ads`, `cards`, `media_library`, `brand_customizer`, `typography`, `header`, `footer`, `mobile_footer`, `mobile_sidebar`, `epaper`, `speed_vitals`, `api_config`, `google_suite`, `seo_schema`, `livevideo`, `ticker`, `share`, `ads`) plus **News Card Visibility (`cards`)** toggles and **Social Share Platforms (`share`)** toggles that are uniquely editable here!
2. **`AdminFrontendCustomizerBar.tsx` (185 lines)**: Floating bottom-center dark-glass toolbar visible on the live site to admins/staff with **10 quick-launch buttons**: Write New Post (`PublisherCMS`), Full Admin Panel (`AdminBackendPanel`), Brand Customizer, Homepage Sections, Spotlight Studio, Typography, Header/Footer, Sidebar Ads, Article Meta, and Live Coverage.
3. **`PublisherCMS.tsx` (1,842 lines — 5 Tabs)**: Streamlined Editorial Publishing Desk modal with 5 tabs: `+ नई ख़बर` (Quick Create with `WordPressVisualEditor`, SEO Health 0–100 score meter, Image Presets, AI Auto-SEO, AI Headline, AI Image Preset), `गूगल ट्रेंड्स & AI` (1-click draft or auto-publish from Trends pool), `नागरिक पत्रकार` (load citizen submissions into editor), `ऑटो-शेयर` (Zapier/Buffer/Discord webhook tester), and `सभी समाचार` (list/view/delete).

---

## 9. COMPLETE ARTICLE PUBLISHING LIFECYCLE & EDITOR MODES

### 9.1 Five Publishing & Editing Entry Points
1. **Primary WordPress-Style Publisher (`RichPostEditorModal.tsx` — 1,813 lines)**:
   - Used in `AdminBackendPanel` (`Write New Article` inline & `Edit` from `BulkArticleManager`) and `ArticlePageView` ("Edit Article").
   - **Editor vs Live Preview Toggle**: Switch seamlessly between editing workspace and formatted live preview (`renderArticleBlock`).
   - **Autosave Draft Recovery**: Auto-saves new articles every `1.5s` to `localStorage('kd_editor_autosave_draft')` with Restore/Discard banner on reopen.
   - **Duplicate Title & Slug Collision Detector**: Real-time check against `existingArticles[]` with 1-click `-2` Auto-Fix suffix button.
   - **Permalink Slug Editor**: Auto-transliterates/slugifies title; manual inline `Edit`/`OK` permalink editor (`https://khabridost.com/{category}/{urlSlug}`).
   - **Collapsible Metaboxes**: Excerpt/Summary (char counter), Key Highlights Box (add/remove numbered bullet takeaways), Yoast/RankMath-style SEO Meta Box with Google News SERP Preview, `AiSeoMetaGenerator`, `AiSeoAssistantModal`, Secondary Keywords, Canonical URL, OG Title/Description.
   - **Right Publishing Sidebar**: Status selector (`published`, `draft`, `pending_review`, `scheduled`), `scheduledFor` datetime picker, Category + Subcategory, Location/City, Reporter/Author selector + Reviewer credit + Source Attribution, Author Photo upload (auto-compressed WebP), Featured Photo (`MediaManagerModal` + local WebP upload + Caption + Alt Text + Credit), Editorial Flags (`isBreaking`, `isTopStory`, `isPinned`, `isEditorsPick`, `notifySubscribers`), Tags manager, Related Articles manual selector, Corrections log, and **Revision History** (stores up to 15 previous snapshots in `article.revisions[]` on each edit).
2. **Dual-Mode Body Editor (`admin/WordPressVisualEditor.tsx` — 1,425 lines)**:
   - **Visual WYSIWYG Mode**: `contentEditable` canvas with live formatting state tracking, Undo/Redo, Paragraph / `H2` / `H3` / `H4`, Bold (`Ctrl+B`), Italic (`Ctrl+I`), Underline (`Ctrl+U`), Strikethrough, Left/Center/Right/Justify alignment, Bullet & Numbered Lists, Blockquote, Horizontal Rule, Insert/Remove Hyperlink (`Ctrl+K`), Insert Image by URL (`<figure>`), Media Library Drawer (`Add Media`), 3x3 Table inserter, Hindi Purna Viram (`।`) 1-click button, and **4 Newsroom Embed Modals**: YouTube (`[youtube:id]`), X/Twitter (`[tweet:url|author|text]`), Fact-Check (`[factcheck:claim|verdict|detail]`), and Highlight Callout (`[callout:text]`).
   - **Code (HTML) Source Mode**: Raw HTML `<textarea>` with 16 quick-insert HTML tag buttons (`<p>`, `<strong>`, `<h2>`, `<blockquote>`, etc.) and bidirectional Markdown -> HTML conversion (`convertMarkdownToHtml`).
   - **Live Footer Metrics**: Word count, Character count, Devanagari character count (`U+0900–U+097F`), and Estimated Read Time (`words / 180` min).
3. **Quick Editorial Desk (`PublisherCMS.tsx`)**: 5-tab quick composer with real-time 0–100 SEO Health checklist (Title 35–75 chars, Meta 80–165 chars, Keywords, Image Alt, 80+ words), 8 category Unsplash presets, Trends auto-writer, Citizen loader, and Webhook tester.
4. **Article Card Quick Edit (`ArticleCard.tsx`)**: Admin-only pencil button on every public article card opens a lightweight modal to instantly update `title` and `category` via `updateArticle()` without opening the full CMS.
5. **Inline Headline Editor (`ArticlePageView.tsx`)**: Admin-only inline edit button next to `<h1>` on single article pages for 1-click headline editing and Firestore save.

### 9.2 Article Status Workflow
```mermaid
stateDiagram-v2
    [*] --> draft: Create / Save Draft
    [*] --> published: Direct Publish (Admin/Editor)
    draft --> pending_review: Submit for Review
    draft --> scheduled: Set Future scheduledFor
    draft --> published: Publish Now
    pending_review --> published: Editorial Approval
    pending_review --> draft: Request Revisions
    scheduled --> published: Client-Side Timer<br/>(checkAndPublishScheduledArticles)
    published --> draft: Unpublish
    published --> [*]: Delete (Firestore deleteDoc)
```
*(Note: `checkAndPublishScheduledArticles` in `newsService.ts` runs on the client when the app loads/polls — there is no server-side cron job to publish scheduled articles when no browser is open.)*

---

## 10. COMPLETE DESIGN & VISUAL STYLE SYSTEM

### 10.1 Visual Aesthetic & Color Palette (`src/index.css` & `src/utils/cssDefaults.ts`)
- **Overall Theme**: Clean, high-contrast **Light Editorial Newsprint** inspired by modern Indian digital broadsheets (white `#ffffff` / warm slate `#f8fafc` surfaces, crisp `#e2e8f0` borders, deep ink `#0f172a` headlines, crimson `#dc2626` primary brand accent, amber `#f59e0b` highlights).
- **CSS Custom Properties (`:root` in `src/index.css`)**:
  - `--brand-red: #dc2626` / `--brand-primary: #dc2626` / `--brand-red-hover: #b91c1c` / `--brand-secondary: #1e293b`
  - **CRITICAL BRAND CUSTOMIZER DISCONNECT (`ORIGINAL-IMPLEMENTED-BUT-BROKEN`)**: `App.tsx` and `BrandCustomizerTab.tsx` update these `:root` CSS variables dynamically when an admin picks a custom primary brand color, **but Tailwind classes across `Header.tsx`, `ArticleCard.tsx`, `ArticlePageView.tsx`, `SpotlightSection.tsx`, `TrendingSection.tsx`, `Footer.tsx`, and buttons hardcode `bg-red-600`, `text-red-600`, `border-red-600` instead of referencing `var(--brand-primary)`**. Therefore, changing the brand color only updates elements using inline styles or CSS var helpers, NOT the sitewide accent color!

### 10.2 Typography System (`index.html`, `src/index.css`, `TypographySettingsTab.tsx`)
- **16 Google Fonts Loaded in `index.html`** *(Performance concern: single render-blocking stylesheet request)*:
  `Noto Sans Devanagari`, `Rozha One`, `Yatra One`, `Khand`, `Mukta`, `Hind`, `Teko`, `Tiro Devanagari Hindi`, `Karma`, `Martel`, `Gotu`, `Eczar`, `Kalam`, `Laila`, `Poppins`, `Inter`, `Merriweather`, `Playfair Display`.
- **Semantic Font Utility Classes (`src/index.css`)**:
  `.font-kd-header`, `.font-kd-navbar`, `.font-kd-headline`, `.font-kd-body`, `.font-kd-meta`, `.font-kd-card-title`, `.font-kd-article-title`, `.font-kd-article-summary`, `.font-kd-article-body`, `.font-kd-section-title`, `.font-kd-ticker`, `.font-kd-footer` — wired to **18 granular `--font-*` CSS variables** managed in `TypographySettingsTab.tsx` and resettable via `resetRootCssVariablesToDefault()` (`src/utils/cssDefaults.ts`).
- **Hindi Kicker Headline Styling (`src/utils/headlineHelper.tsx`)**: Splits headlines on `:` and styles the leading kicker segment in crimson bold (`text-red-600`) for scannable Indian print-newspaper hierarchy.

### 10.3 Layout Grid & Component Conventions
- **Main Container**: `max-w-7xl mx-auto px-3 sm:px-4 lg:px-6` (1280px desktop max width).
- **2-Column Content Grid**: 12-column Tailwind grid (`lg:grid-cols-12 gap-6`): Main content `lg:col-span-8` + Right sidebar `lg:col-span-4`.
- **Spotlight Grid**: `lg:grid-cols-12 lg:h-[490px] xl:h-[500px]` (`6 + 3 + 3` column split).
- **Border Radius & Elevation**: Rounded cards (`rounded-xl` / `rounded-2xl`), hairline borders (`border-slate-200`), subtle editorial shadows (`shadow-2xs` / `shadow-xs`).
- **Verified Dark-Mode Remnants in Light-Mode Portal**:
  1. `LiveFeedPageView.tsx` — Dark sticky top nav & dark hero banner (`bg-slate-950`).
  2. `SubmitNewsPageView.tsx` — Dark breadcrumb & hero header (`bg-slate-900`).
  3. `ArticlePageView.tsx` — Admin Live Studio inline bar (`from-red-950 via-slate-900`).
  4. `PublisherCMS.tsx` — Dark modal header (`bg-slate-900`).
  5. `admin/AiSeoAssistantModal.tsx` — Fully dark modal (`18` dark `bg-slate-900/950` blocks).
  6. `admin/MediaLibraryTab.tsx` — Dark preview overlays (`18` dark blocks).

---

## 11. BACKEND, DATABASE, APIS & SECURITY AUDIT

### 11.1 Complete Express Backend Routes Inventory (`server.ts` — 1,607 lines)
Global middleware: Security headers (`X-Content-Type-Options: nosniff`, `X-XSS-Protection: 1; mode=block`, `Referrer-Policy`, `Permissions-Policy`), In-memory API rate limiter (`80 req/min/IP` on `/api/*`), `express.json({ limit: '60mb' })`, `sanitizeString()` helper.

| # | Method & Route | Purpose | Auth Check | External / Data Dep | Verified Status & Findings |
|---|---|---|---|---|---|
| 1 | `POST /api/ai/generate-seo-meta` | Generate Hindi SEO title (+3 alts), slug, meta desc (+2 alts), keywords, tags, highlights, alt text | None | Gemini `gemini-3.8-flash` (fallback: `generateFallbackSeo`) | `CREDENTIAL-DEPENDENT` — Accepts `customApiKey` for Gemini only; ignores OpenAI/Anthropic providers! |
| 2 | `POST /api/ai/quick-read` | Generate 3-bullet Hindi Quick Read summary | None | Gemini `gemini-3.8-flash` (fallback: `generateFallbackQuickRead`) | `CREDENTIAL-DEPENDENT` — Works reliably with local NLP fallback |
| 3 | `POST /api/admin/validate-key` | Validate API keys (`gemini`, `openai`, `anthropic`, `google_trends`) | None | Gemini real API ping; OpenAI/Anthropic **regex-only check** | `ORIGINAL-PARTIALLY-IMPLEMENTED` — Only Gemini performs live API check; OpenAI/Anthropic/Trends only check string format/length |
| 4 | `POST /api/ai/draft-article-seo` | Full Hindi article + SEO bundle drafter (350–500 words) | None | Gemini `gemini-3.8-flash` (fallback: template article) | `CREDENTIAL-DEPENDENT` |
| 5 | `GET /api/ai/google-trends` | Return trending India Hindi topics | None | **Hardcoded 8-item `GOOGLE_TRENDS_DATA` array** | `ORIGINAL-PARTIALLY-IMPLEMENTED` — Static curated data; never calls real Google Trends / SerpApi |
| 6 | `POST /api/ai/generate-trend-article` | Human-style Hindi article writer from trend topic | None | Gemini `gemini-3.8-flash` (fallback: template) | `CREDENTIAL-DEPENDENT` |
| 7 | `POST /api/social/webhook-dispatch` | Forward `news.published` JSON payload to Zapier/Buffer/Discord | **None (Security Gap)** | External webhook URL (SSRF-guarded by `isSafeExternalUrl`) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` *(needs server admin auth)* |
| 8 | `POST /api/citizen-news/submit` | Citizen reporter intake with honeypot & XSS sanitization | Public (Honeypot) | **Volatile RAM array `citizenSubmissionsStore`** (max 200) | `ORIGINAL-PARTIALLY-IMPLEMENTED` — Lost on server restart; not saved to Firestore |
| 9 | `GET /api/citizen-news/list` | List citizen submissions (redacts phone/email unless header present) | **Weak check**: `Boolean(req.headers['x-admin-key'] \|\| req.headers['authorization'])` | Volatile RAM array | **`ORIGINAL-IMPLEMENTED-BUT-BROKEN` (Security Flaw)** — Any non-empty header value bypasses PII redaction! |
| 10 | `POST /api/ai/generate-news-image` | Suggest featured photo for headline/category | None | **Hardcoded 6 Unsplash URLs** (`categoryPresets`) | `ORIGINAL-PARTIALLY-IMPLEMENTED` — Does NOT generate AI images; returns static category stock photos |
| 11 | `GET /api/security/audit-report` | Returns security checklist JSON | None | **Static hardcoded JSON** | `ORIGINAL-PARTIALLY-IMPLEMENTED` — Inaccurately reports `X-Frame-Options: SAMEORIGIN` as active even though it was removed for iframe compatibility |
| 12 | `POST /api/sitemap/sync-articles` | Sync client Firestore articles into server `sitemapArticlesRegistry` | **None (Security Gap)** | In-memory array | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` *(needs admin auth; lost on restart until re-synced)* |
| 13 | `POST /api/news/slugify` | Transliterate Devanagari Hindi headline -> clean Latin URL slug | None | Local Devanagari map | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 14 | `POST /api/epaper/upload-pdf` | Validate `%PDF` magic bytes & save PDF to `public/assets/aistudio/` (+ `dist/`) | **None (Critical Security Gap)** | Local disk FS (`60mb` limit) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` *(unauthenticated arbitrary PDF upload risk!)* |
| 15 | `GET /sitemap.xml` | Dynamic XML sitemap (fetches Firestore REST + `sitemapArticlesRegistry`) | Public | Firestore REST API (`ai-studio-applet-webapp-f480d` fallback) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` *(hardcoded `https://khabridost.com` base URL)* |
| 16 | `GET /news-sitemap.xml` | Google News 48-hour XML sitemap (`xmlns:news`) | Public | `sitemapArticlesRegistry` | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 17 | `GET /rss.xml` | Standard RSS 2.0 feed (latest 30 articles) | Public | `sitemapArticlesRegistry` | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 18 | `GET /robots.txt` | Search engine directives disallowing `/admin`, `/#admin`, `/#login` | Public | Static response | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |
| 19 | `GET /api/health` | Health check (`status: 'ok'`, `serverTime`) | Public | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` |

### 11.2 Cloud Firestore Collections & `firestore.rules` Audit
Firebase DB ID: `ai-studio-595d1ed9-f621-49b9-8c06-e20c04392313` (`src/firebase.ts`).
| Collection | Read Rule | Write Rules | Client Usage (`newsService.ts` / `AuthContext.tsx`) | Security / Persistence Notes |
|---|---|---|---|---|
| `/articles/{id}` | Public if published or no status; Admin/author for drafts | Create: signed-in valid; Update: Admin / author / public (`viewsCount`, `likesCount`, `reactions` only); Delete: Admin or author | `subscribeToArticles`, `publishArticle`, `updateArticle`, `deleteArticle`, `incrementArticleViews`, `updateArticleReaction` | Solid rules; note any signed-in user passes `isSignedIn()` on create unless restricted to `isStaff()` |
| `/comments/{id}` | Public (`true`) | Create: `isSignedIn()` valid; Update/Delete: Admin or author | `subscribeToComments`, `postComment`, `deleteComment` | Well-secured |
| `/bookmarks/{id}` | Owner (`userId == auth.uid`) | Create/Delete: Owner | `subscribeToUserBookmarks`, `toggleBookmark` | Well-secured |
| `/read_laters/{id}` | Owner (`userId == auth.uid`) | Create/Delete: Owner | `subscribeToUserReadLater`, `toggleReadLater`, `removeReadLaterItem`, `clearAllUserReadLater` | Well-secured (+ guest `localStorage` fallback) |
| `/settings/{id}` | **Public (`true`)** | Write: `isAdmin()` | `fetchPortalSettings`, `subscribeToPortalSettings`, `savePortalSettings` (`portal_config`) | `savePortalSettings()` strips raw AI API keys before writing to Firestore (good), though raw keys remain in browser `localStorage` |
| `/users/{uid}` | **Public (`true`)** | Create/Update: Owner (cannot self-escalate role) or Admin; Delete: Admin | `AuthContext.tsx` | **Privacy Risk**: `allow read: if true` exposes all user emails & profile documents publicly! |
| `/admins/{uid}` | Self or `isAdmin()` | Write: `isAdmin()` | `AuthContext.tsx` | Properly restricted |
| `/media/{id}` | Public (`true`) | Write: `isAdmin() \|\| isStaff()` | `subscribeMediaAssets`, `saveMediaAsset`, `updateMediaAssetRecord`, `deleteMediaAssetRecord` | Good |
| `/live_blogs/{id}` | Public (`true`) | Write: `isAdmin() \|\| isStaff()` | `subscribeLiveBlogs`, `saveLiveBlogRecord`, `updateLiveBlogRecord`, `deleteLiveBlogRecord` | Good |
| `/inquiries/{id}` | `isAdmin() \|\| isStaff()` | Create: Public valid ID; Update/Delete: Admin or Staff | `submitContactInquiry`, `subscribeToContactInquiries`, `updateContactInquiryStatus`, `deleteContactInquiry` | Good |
| `/subscribers/{id}` | `isAdmin()` | Create: Public valid ID; Update/Delete: Admin | **UNUSED BY CLIENT!** Client saves subscribers only to `localStorage` | Rules exist, client persistence missing |
| `/test/{docId}` | Public (`true`) | Denied | Firebase connection probe (`src/firebase.ts`) | Diagnostic only |

### 11.3 Browser `localStorage` & `sessionStorage` Persistence Map
| Key | Scope | Purpose | Synced to Firestore? |
|---|---|---|---|
| `kd_portal_settings` | `localStorage` | PortalSettings cache (+ **plaintext `apiConfig` keys!**) | Partial (all except raw AI keys synced to `/settings/portal_config`) |
| `kd_editorial_users` | `localStorage` | Editorial team staff profiles & 11-role permissions | **NO** (local-only!) |
| `kd_subscribers` / `kd_newsletter_subscribers` | `localStorage` | Newsletter subscribers & VIPs | **NO** (local-only!) |
| `kd_push_notifications` | `localStorage` | Admin-dispatched toast notification history | **NO** (local-only!) |
| `kd_citizen_submissions` | `localStorage` | Citizen journalism reports mirror | **NO** (local + server RAM only!) |
| `kd_staff_session` | `localStorage` | Active staff session object & timestamp | Derived from Google Auth / Direct login |
| `kd_guest_read_later` / `kd_read_later_cache_*` | `localStorage` | Guest Read Later queue & offline cache | Signed-in synced to `/read_laters` |
| `kd_media_assets` & `kd_media_folders` | `localStorage` | Media cache + custom DAM folders | Assets synced to `/media`; folders local-only |
| `kd_live_blogs` & `kd_contact_inquiries` | `localStorage` | Offline fallback caches | Synced to `/live_blogs` & `/inquiries` |
| `kd_editor_autosave_draft` | `localStorage` | 1.5s autosaved new-article draft recovery | Local draft until published |
| `kd_poll_vote_*` | `localStorage` | Reader poll vote lock per poll ID | **NO** (local-only!) |
| `kd_reader_font_size` & `kd_reader_font_family` | `localStorage` | Reader A-/A+ font scaling preferences | Local reader preference |
| `kd_social_webhook_url` | `localStorage` | Auto-share webhook URL in `PublisherCMS` | **NO** (local-only!) |
| Footer Sticky Ad state | `sessionStorage` | Close / Minimize / Restore dock state in `Footer.tsx` | Session UI preference |

### 11.4 Environment Variables Referenced
| Variable | Required / Optional | Used In | Purpose |
|---|---|---|---|
| `GEMINI_API_KEY` | Optional (Required for live AI) | `server.ts` | Server-side `@google/genai` client (`gemini-3.8-flash`); graceful NLP fallback if absent |
| `PORT` / `APP_PORT` / `DEFAULT_APP_PORT` | Optional (default `3000`) | `server.ts` | Express listening port |
| `HOST` | Optional (default `0.0.0.0`) | `server.ts` | Bind host |
| `NODE_ENV` | Optional (`development` / `production`) | `server.ts` | Switches Vite middleware vs static `dist/` serving |
| `DISABLE_HMR` | Optional | `server.ts`, `vite.config.ts` | Disables Vite HMR inside AI Studio iframe |
| `FIREBASE_PROJECT_ID` | Optional (hardcoded fallback) | `server.ts` (`/sitemap.xml`) | Firestore REST query project ID |

---

## 12. RESPONSIVE & MULTI-DEVICE BEHAVIOR MATRIX

> **Verification Disclosure**: All responsive rules below were audited directly from Tailwind breakpoint classes (`sm:`, `md:`, `lg:`, `xl:`) and viewport listeners (`window.innerWidth`) in source code—not via physical device testing.

| Feature / Area | Mobile (`320px–639px`) | Tablet (`640px–1023px`) | Desktop (`1024px–1920px`) |
|---|---|---|---|
| **Header & Masthead** (`Header.tsx`) | Compact utility bar, Hamburger drawer button, centered logo/title, simplified single-row horizontal scroll nav strip (active item highlighted cleanly), slide-over customizable drawer | Expanded utility bar, inline search, compact horizontal nav | Full top utility bar, centered masthead + tagline, full desktop nav with hover Category Mega Menu & 5-Region States Mega Menu |
| **Spotlight Hero** (`SpotlightSection.tsx`) | Stacked vertically: Hero carousel on top -> 4-story stack -> Brief Ticker below | 2-column hybrid stack | Fixed-height 3-column grid (`lg:h-[490px] xl:h-[500px]`): `6 + 3 + 3` cols |
| **Main Feed + Sidebar** (`App.tsx`) | Single column: Main feed followed by stacked utility widgets | 2-col card grid, sidebar stacks below | 12-col split: `lg:col-span-8` feed + `lg:col-span-4` sticky right sidebar |
| **Single Article Page** (`ArticlePageView.tsx`) | Touch swipe prev/next article, Floating WhatsApp pill, Mobile Sticky Bottom Bar (`share`/`ad`/`both`), single-col body + stacked right sidebar below | Single-col reading layout, wider hero | Sticky Mini Reading Header on scroll, `lg:col-span-8` article + `lg:col-span-4` sidebar (3 modular ad slots + Spotlight Brief Ticker + Gold + Rashifal + Poll) |
| **Photo Gallery** (`PhotoGallerySection.tsx`) | Horizontal snap-scrolling portrait story reel | 2–3 column grid | 4-column editorial card grid + full-screen keyboard lightbox |
| **Footer & Bottom Nav** (`Footer.tsx`, `MobileBottomNav.tsx`) | 4 footer columns collapse into accordions; persistent 5-button `MobileBottomNav` fixed at bottom; mobile footer ad `320x50` | 2-column footer grid; `MobileBottomNav` hidden at `md:` | 4-column full directory + Sticky Footer Ad (`728x90`/`970x90`) with left Close/Minimize/Restore dock |
| **Ad Slots** (`AdSlot.tsx`) | Uses `<640px` `mobile` breakpoint config | Uses `640–1023px` `tablet` breakpoint config | Uses `>=1024px` `desktop` breakpoint config |
| **Admin Panel** (`AdminBackendPanel.tsx`) | Slide-over sidebar drawer (`w-72`) with backdrop overlay; responsive scrollable tables | Static sidebar (`md:w-64`) + scrollable canvas | Fixed `w-64` WordPress sidebar + wide multi-column studio canvas |


---

## 13. MASTER FEATURE INVENTORY — EXHAUSTIVE 19-COLUMN TABLES

> Every major original feature across Frontend, Utilities, Sharing, Advertising, Publishing, Admin, and Backend is cataloged below using the exact 19-column specification schema and 9-status evidence-based taxonomy.

### 13.1 Public Frontend — Header, Homepage, Cards, Article Page, Pages & Footer

| Feature ID | Feature name | Division | Route or screen | UI component | Source file | Design | Controls | User action | Backend | Database | Role | Desktop | Mobile | Integration | Status | Current gap | Preservation rule | Improvement |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `FE-HEADER-001` | Light Editorial Header & Centered Masthead | Frontend | Global (`/`) | `Header` | `src/components/Header.tsx` | White bg, crisp slate hairline borders, centered logo/brand title + Hindi tagline, top utility strip | Date, Live TV, e-Paper, City, Bookmarks, Read Later, Search, Social icons, Login/Profile | Navigates views, opens modals, triggers search/auth | None (client state) | `settings/portal_config` | All | Full utility bar + centered masthead + tagline | Compact bar + hamburger trigger + centered brand | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Hardcoded `red-600` accents don't follow `--brand-primary` | Keep light editorial theme, top utility strip & centered masthead | Bind accent colors to CSS vars (`var(--brand-primary)`) |
| `FE-HEADER-002` | Desktop Mega Menu & 5-Region States Mega Menu | Frontend | Global Nav | `Header`, `AllStatesDirectoryModal` | `src/components/Header.tsx`, `src/components/modals/AllStatesDirectoryModal.tsx` | Full-width dropdown panel with category previews & 5-region grid of 28 States + 8 UTs | Hover/click category items, state pills, "All 36 States" modal button | Filters feed by category or Indian state | None (client filter) | `articles`, `settings/portal_config` | All | Hover dropdown Mega Menus | Simplified single-row horizontal nav + slide-over drawer | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | State filtering matches text substrings rather than structured `state` field | Preserve 5-region Indian States menu & clean active-only mobile nav bar | Add dedicated `state` field on `NewsArticle` schema |
| `FE-HEADER-003` | Breaking News Marquee & Trending Hashtags Strip | Frontend | Global Header Bottom | `Header` | `src/components/Header.tsx` | Fixed crimson BREAKING badge + smooth CSS marquee (`animate-marquee`) + `#hashtag` chips | Clicking headline opens article; clicking `#tag` filters search; pause on hover | Opens breaking story or runs hashtag search | None | `articles`, `settings/portal_config` | All | Full-width marquee + inline hashtag row | Compact scrolling marquee + horizontal swipe tags | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | None | Keep speed presets (`ultra_slow` to `fast`/custom `20-180s`) & pause-on-hover | Add ARIA live region & reduced-motion support |
| `FE-HEADER-004` | Customizable Mobile Slide-Over Sidebar Drawer | Frontend | Global Mobile Overlay | `Header` | `src/components/Header.tsx` | Slide-in drawer with logo, quick action buttons, WhatsApp/Telegram channel cards, links, newsletter | Close, quick buttons, category links, channel CTAs, subscribe input | Navigates portal, opens social channels, subscribes | None | `settings/portal_config` | All | Hidden on desktop (`md:hidden`) | Full-height left slide-over drawer | WhatsApp / Telegram links | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Newsletter form inside drawer writes to `localStorage` only | Preserve all 6 admin-configurable drawer blocks | Persist drawer newsletter signups to Firestore `/subscribers` |
| `FE-HOME-001` | 3-Column Spotlight Hero Showcase | Frontend | `/` | `SpotlightSection`, `SpotlightHeroSlider`, `SpotlightBriefTicker` | `src/components/SpotlightSection.tsx`, `src/components/SpotlightHeroSlider.tsx`, `src/components/SpotlightBriefTicker.tsx` | Fixed height `lg:h-[490px] xl:h-[500px]`, 12-col (`6+3+3`): Hero Carousel + 4-Story Stack + Bottom-to-Top Brief Ticker | Slide prev/next arrows, dots, story click, ticker hover pause, "View All" | Auto-advances hero; opens articles; pauses vertical ticker | None | `articles`, `settings/portal_config` | All | 3-column fixed-height showcase | Vertical stacked sequence | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | None | Keep exact 3-column layout, fixed desktop height, and bottom-to-top ticker | Add swipe gesture support to hero carousel |
| `FE-HOME-002` | Regional States Filter Bar | Frontend | `/` | `RegionalStatesFilterBar` | `src/components/home/RegionalStatesFilterBar.tsx` | Horizontal scrollable state chip strip + "All States (36)" button | State pills, clear filter, open directory modal | Filters homepage/state feed by selected state | None | `articles`, `settings/portal_config` | All | Full horizontal bar | Touch horizontal scroll | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Substring matching can false-match state names | Keep quick regional state bar + 36-state directory modal | Filter by indexed Firestore `state` field |
| `FE-HOME-003` | Homepage Trending News Division (4 Display Styles) | Frontend | `/` | `TrendingSection` | `src/components/TrendingSection.tsx` | Switchable `hero_grid` (1+4), `grid` (4-col), `ranked_list` (01–08), `carousel` | Layout controlled by admin; card clicks open articles | Displays pinned + auto-trending stories (`>= threshold` views) | None | `articles`, `settings/portal_config` | All | Full 4-style layouts | 1-col stack or horizontal snap carousel | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | None | Keep all 4 switchable layout modes, pinning, and auto-views threshold | Add "Trending Now" timeframe window (24h/7d) |
| `FE-HOME-004` | Main News Feed & Right Utility Sidebar | Frontend | `/` | `App`, `ArticleCard`, Widgets | `src/App.tsx`, `src/components/ArticleCard.tsx` | 12-col split: `lg:col-span-8` category tabs + card grid + Load More; `lg:col-span-4` sticky sidebar | Category tabs, Load More, card actions, sidebar widgets | Filters feed, paginates cards, interacts with sidebar | None | `articles` | All | 2-column (8+4) grid | Single-column stacked feed then sidebar | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Loads all articles in memory before slicing | Preserve 8+4 editorial layout and sidebar widget stack | Add Firestore cursor-based pagination |
| `FE-HOME-005` | Top Categories 9-Section Showcase Grid | Frontend | `/` | `TopCategoriesGrid` | `src/components/home/TopCategoriesGrid.tsx` | 3-column grid of 9 core categories, each with 3 compact thumbnail stories | Story clicks, "सभी देखें" category CTA | Opens article or category archive | None | `articles` | All | 3-column grid (3x3) | 1-column stack | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Categories list fixed to 9 core categories | Keep 9-category x 3-card compact showcase | Allow admin ordering/selection of showcased categories |
| `FE-HOME-006` | Live Video Bulletin & Reels Studio | Frontend | `/` | `VideoSection` | `src/components/VideoSection.tsx` | 16:9 YouTube player + scrollable side playlist with live pulse badge | Playlist item select, play video | Switches embedded YouTube video (`youtube-nocookie.com`) | None | `settings/portal_config` | All | Side-by-side player + playlist | Player on top, playlist below | YouTube Embed API (`youtube-nocookie.com`) | `EXTERNAL-SERVICE-DEPENDENT` | Requires valid YouTube IDs | Keep privacy-enhanced `youtube-nocookie.com` embed & playlist UI | Add lazy iframe facade thumbnail for LCP speed |
| `FE-HOME-007` | Photo Gallery & Keyboard Lightbox | Frontend | `/` | `PhotoGallerySection` | `src/components/PhotoGallerySection.tsx` | Mobile swipeable portrait reel / Desktop 4-col grid; full-screen dark lightbox | Click album -> prev/next/close + `ArrowLeft`/`ArrowRight`/`Escape` | Opens multi-photo lightbox with captions & counter | None | `settings/portal_config` | All | 4-column card grid + lightbox | Horizontal snap-scroll portrait reel + lightbox | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | None | Keep dual mobile-reel / desktop-grid layout & keyboard lightbox | Add touch swipe & pinch-to-zoom inside lightbox |
| `FE-CARD-001` | Multi-Variant News Card & Admin Quick Edit | Frontend | Home, Category, Archive | `ArticleCard` | `src/components/ArticleCard.tsx` | 3 variants (`standard`, `hero`, `compact`), 16:9 zoom image, kicker headline, meta row | Click open, Quick Read (`⚡`), Bookmark, Read Later, Admin Quick Edit (`✏️`) modal (Title + Category) | Opens article/drawer, toggles saved state, saves quick edit to Firestore | `updateArticle`, `toggleBookmark`, `toggleReadLater` | `articles`, `bookmarks`, `read_laters` | All (Quick Edit: Admin/Staff) | 2/3-col grid cards | Full-width or compact cards | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Quick Edit modal only edits Title & Category (not status/breaking) | Keep all 3 variants, Quick Read trigger & Admin Quick Edit pencil | Add Breaking/Status toggles to Quick Edit modal |
| `FE-ARTICLE-001` | Single Article Reader, Hero Carousel & Rich Content Parser | Frontend | `/article/:id`, `#article-:id` | `ArticlePageView`, `ArticleKeyHighlights` | `src/components/ArticlePageView.tsx`, `src/utils/articleContentParser.tsx`, `src/components/ArticleKeyHighlights.tsx` | Reading progress bar, sticky mini header, multi-image carousel, kicker `<h1>`, A-/A+, Key Highlights, sanitized HTML/Markdown + 5 shortcodes | Carousel arrows/swipe, A-/A+, Save, Read Later, PDF Export, Admin Inline Headline Edit | Reads story, adjusts font size, downloads PDF, navigates prev/next via swipe | `incrementArticleViews`, `updateArticle` | `articles` | All (Inline Edit: Admin/Staff) | 8+4 layout + sticky mini header | Single-col + swipe nav + floating WhatsApp + sticky bottom bar | `jspdf`, `html2canvas`, `youtube-nocookie.com` | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Article tags (`line 1856`) lack `onClick`; Admin Live Studio bar uses dark gradient | Keep full reading chrome, shortcodes, inline headline edit & PDF export | Wire tag clicks to search filter; convert Admin bar to light theme |
| `FE-ARTICLE-002` | Single Article Right Sidebar Spotlight Brief Ticker | Frontend | `/article/:id` Right Sidebar | `SpotlightBriefTicker` inside `ArticlePageView` | `src/components/ArticlePageView.tsx:2225`, `src/components/SpotlightBriefTicker.tsx` | Identical bottom-to-top continuous ticker from Homepage Spotlight | Hover pause, article click, "View All" button | Opens clicked brief story | None | `articles` | All | Right sidebar `lg:col-span-4` | Stacked below article body | None | `ORIGINAL-IMPLEMENTED-BUT-BROKEN` | `onViewAllCategory` mutates current article's category (`onSelectArticle({ ...article, category: cat })`) instead of opening category archive! | Keep bottom-to-top ticker in single article sidebar | Pass real `onSelectCategory(cat)` handler from `App.tsx` |
| `FE-ARTICLE-003` | Article E-Paper Clipping Generator Modal | Frontend | `/article/:id` | `ArticleEPaperClippingModal` | `src/components/ArticleEPaperClippingModal.tsx`, `src/components/ArticlePageView.tsx:226,2827` | Newspaper clipping card renderer with masthead, dateline & PNG download | Modal mounted on `showClippingModal` state | Intended to export article as newspaper clipping PNG | None (Canvas 2D) | `articles` | All | Modal overlay | Full-screen modal | None | `ORIGINAL-IMPLEMENTED-BUT-BROKEN` | **Unreachable UI**: No button in `ArticlePageView.tsx` calls `setShowClippingModal(true)`! | Preserve clipping modal component | Add "E-Paper Clip / कटिंग" button in Article 1-line utility bar |
| `FE-ARTICLE-004` | Article Comments & Emoji Reactions | Frontend | `/article/:id` | `Reactions`, `ArticlePageView` | `src/components/Reactions.tsx`, `src/components/ArticlePageView.tsx` | 5 emoji reaction pills + live Firestore comments stream with avatar & delete | Click emoji reaction, write/submit comment, delete own/admin comment | Real-time Firestore updates via `onSnapshot` | `updateArticleReaction`, `postComment`, `deleteComment` | `articles`, `comments` | Read/React: All; Comment: Signed-in; Delete: Author/Admin | Full width under article | Stacked compact cards | Firebase Auth & Firestore | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | No comment moderation queue or reply threading | Keep 5-emoji reactions & real-time Firestore comments | Add threaded replies & admin moderation status |
| `FE-ARTICLE-005` | Customizable Related Stories & Mobile Sticky Bottom Bar | Frontend | `/article/:id` | `ArticlePageView` | `src/components/ArticlePageView.tsx:2590-2795` | Configurable related news grid + fixed mobile bottom bar (`share`/`ad`/`both` modes) | Related card clicks; WhatsApp/FB/X/Telegram/Copy buttons; mobile 320x50 ad | Navigates to related stories or shares article | None | `articles`, `settings/portal_config` | All | Related grid visible; mobile bar hidden (`md:hidden`) | Fixed sticky bottom bar | Social share URLs | `ORIGINAL-IMPLEMENTED-BUT-BROKEN` | Telegram link in Mobile Sticky Bar (`lines 2641, 2741`) double-encodes URL & title! | Keep 3-mode Mobile Sticky Bar & Related Stories customizer | Fix double `encodeURIComponent()` on Telegram URL |
| `FE-PAGE-001` | News Archive & Interactive Hindi Calendar Page | Frontend | `/archive`, `#archive` | `ArchivePageView` | `src/components/ArchivePageView.tsx` | Two-column filter sidebar + Hindi calendar with article date dots + results grid | Keyword input, calendar date click, 7 date presets, From-To dates, category, state, 4 sort modes | Filters & sorts full portal archive client-side | None | `articles` | All | Sidebar calendar + results grid | Stacked filters + calendar + results | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Client-side filtering only over loaded articles | Keep Hindi calendar with date dots, 7 presets & 4 sort orders | Add server/Firestore date-range query for large archives |
| `FE-PAGE-002` | Live News & Breaking Coverage Desk | Frontend | `/live-feed`, `#live-feed` | `LiveFeedPageView` | `src/components/LiveFeedPageView.tsx` | Sticky dark nav, live pulsing header, event switcher, chronological timestamped timeline | Event tabs, "Key Updates Only" filter, tag filter, broadcast mini-player, auto-refresh countdown, sound toggle, Helpful button | Views real-time Firestore live blog updates & shares entries | `subscribeLiveBlogs` | `live_blogs` | All | Full timeline + sidebar broadcast widget | Stacked timeline | Firestore Realtime | `ORIGINAL-PARTIALLY-IMPLEMENTED` | `viewerCount` is random simulated drift; 30s countdown never fetches; `soundEnabled` plays no audio; "Helpful" is local state only; dark header clashes with light theme | Keep live event timeline, key-updates filter & Firestore sync | Remove fake viewer counter or connect real presence; add real Web Audio ping; unify to light editorial header |
| `FE-PAGE-003` | Full-Page E-Paper PDF Reader & Page Clipping | Frontend | `/epaper`, `#epaper` | `EPaperPageView`, `EPaperReader`, `EPaperPageClippingModal` | `src/components/EPaperPageView.tsx`, `src/components/EPaperReader.tsx`, `src/components/EPaperPageClippingModal.tsx` | 5 regional editions, 7-day chips, date picker, PDF.js high-DPI canvas, single/dual spread, crop clipper | Edition tabs, date chips/picker, zoom, rotate, thumbnails, in-doc text search, crop clip PNG, download PDF, share | Renders real uploaded PDFs (or generated fallback PDF) & exports branded PNG clippings | `resolveEPaperEdition`, `downloadDailyEPaperPdf` | `settings/portal_config`, disk `/public/assets/aistudio/*.pdf` | All | Dual spread + thumbnails + toolbar | Single page + touch swipe + zoom | `pdfjs-dist` (`/pdf.worker.min.mjs`), `jspdf` | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Legacy `EPaperModal.tsx` also exists alongside `EPaperPageView` | Keep PDF.js canvas reader, 5 regional editions, text search & clipping tool | Consolidate `EPaperModal` into `EPaperPageView` |
| `FE-PAGE-004` | Citizen Reporter News Submission Portal | Frontend | `/submit-news`, `#submit-news` | `SubmitNewsPageView` | `src/components/SubmitNewsPageView.tsx` | Hero header + multi-field intake form + drag/upload 3 images (<=5MB) + whistleblower toggle + honeypot | Inputs, file picker, anonymous toggle, submit -> ticket ID confirmation | POSTs sanitized submission to Express API + `localStorage` fallback | `POST /api/citizen-news/submit` | Server RAM (`citizenSubmissionsStore`) + `localStorage` | All | Centered 2-col form card | Single-col form | None | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Submissions lost on server restart (not in Firestore); uses 4 native `window.alert()` calls; dark hero header | Keep citizen reporter workflow, 3-photo upload, anonymous toggle & ticket ID | Save submissions to Firestore `/citizen_submissions`; replace `window.alert()` with inline banners |
| `FE-PAGE-005` | Unified 12-Policy Legal, Editorial, Grievance & Contact Hub | Frontend | `/privacy-policy`, `/terms`, `/about`, `/contact`, `#policy-*` | `LegalPolicyPageView`, `AboutUsPageView`, `ContactUsPageView` | `src/components/LegalPolicyPageView.tsx`, `src/components/AboutUsPageView.tsx`, `src/components/ContactUsPageView.tsx` | 4-category sidebar (12 docs) + standalone About Us & Contact Us pages | Policy tab navigation, formal Grievance/Complaint form, Contact form | Reads legal policies; submits inquiries/complaints to Firestore `/inquiries` | `submitContactInquiry` | `inquiries`, `settings/portal_config` | All | Left sticky policy index + document canvas | Mobile dropdown/tabs + stacked form | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | `ContactUsPageView.tsx` has 1 `window.alert()` call | Preserve all 12 legal/IT-Rules-2021 policies & Firestore inquiry intake | Replace `window.alert()` with inline status banner |
| `FE-FOOTER-001` | Light Editorial 4-Col Footer & Mobile Bottom Nav | Frontend | Global Footer | `Footer`, `MobileBottomNav` | `src/components/Footer.tsx`, `src/components/navigation/MobileBottomNav.tsx` | Light 4-col directory, brand bio, newsletter, social + custom channels, RNI bar, sticky footer ad + mobile 5-button bottom nav | Mobile footer accordions, newsletter input, sticky ad Close/Minimize/Restore dock, 5 bottom nav buttons | Navigates portal, subscribes newsletter, collapses/restores sticky footer ad | None | `settings/portal_config`, `localStorage`, `sessionStorage` | All | 4-col footer + sticky ad dock | Collapsible accordions + fixed 5-button bottom bar | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Newsletter form writes only to `localStorage` | Keep light editorial 4-col footer, sticky ad dock & customizable 5-button mobile bar | Sync newsletter signups to Firestore `/subscribers` |

---

### 13.2 Reader Engagement, Daily Utilities & Social Sharing

| Feature ID | Feature name | Division | Route or screen | UI component | Source file | Design | Controls | User action | Backend | Database | Role | Desktop | Mobile | Integration | Status | Current gap | Preservation rule | Improvement |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `UTIL-POLL-001` | Live Reader Opinion Poll Widget | Utility | Home & Article Sidebar | `OpinionPollWidget` | `src/components/OpinionPollWidget.tsx` | Bordered editorial card with question, radio options, animated percentage bars | Click option to vote | Displays instant % tally & locks vote in `localStorage` | None | `localStorage('kd_poll_vote_*')` only | All | Right sidebar widget | Stacked widget | None | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Hardcoded initial counts (`1248, 612, 430, 120`); votes are never saved to Firestore and reset on refresh! | Keep poll widget UI & admin question/option customization | Create Firestore `/polls/{id}` collection with atomic `increment(1)` transactions |
| `UTIL-RASHIFAL-001` | Daily Rashifal (12 Vedic Zodiac Signs) | Utility | Home & Article Sidebar | `RashifalWidget` | `src/components/widgets/RashifalWidget.tsx`, `src/data/rashifalData.ts` | Card with scrollable 12-sign Hindi pill bar, prediction text, lucky color/number, star rating | Click any of 12 zodiac signs | Switches daily horoscope prediction | None (deterministic local generator) | `settings/portal_config` (manual admin overrides) | All | Right sidebar widget | Stacked widget with horizontal zodiac scroll | None | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Deterministic local rotation only; no dedicated `/rashifal/:sign` SEO pages or weekly/monthly tabs | Keep 12-zodiac selector, Hindi predictions & admin manual override | Add dedicated Rashifal page & category breakdowns (Career/Love/Health) |
| `UTIL-GOLD-001` | Daily Gold Price Widget (24K / 22K / 18K) | Utility | Home & Article Sidebar | `GoldRateWidget` | `src/components/widgets/GoldRateWidget.tsx` | Bullion rate card showing 24K, 22K, 18K (10g) INR rates & daily change badges | Refresh / view rates (admin manual override supported) | Fetches USD->INR rate and displays computed INR prices | Client `fetch` to Frankfurter | `settings/portal_config` (manual overrides) | All | Right sidebar widget | Stacked widget | `api.frankfurter.app` (FX only) | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Uses hardcoded USD constant (`$881`) & hardcoded daily deltas (`+150`, `+130`), NOT live spot gold (XAU) or IBJA city rates | Keep 24K/22K/18K display & admin manual override | Connect real bullion spot API or server-cached IBJA feed + city selector |
| `UTIL-SILVER-001` | Daily Silver Price Display (1 Kg) | Utility | Home & Article Sidebar | `GoldRateWidget` | `src/components/widgets/GoldRateWidget.tsx` | Integrated silver rate row beneath Gold rates with `+₹400` delta badge | View rate (admin manual override supported) | Computes INR 1 Kg silver price from Frankfurter FX | Client `fetch` to Frankfurter | `settings/portal_config` (manual overrides) | All | Inside bullion widget | Inside bullion widget | `api.frankfurter.app` (FX only) | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Uses hardcoded `$1028` constant & hardcoded `+400` delta | Keep Silver 1 Kg display & admin manual override | Connect real live XAG/INR bullion API |
| `UTIL-GAME-001` | Daily Sudoku Interactive Game | Utility | Sidebar Widget + Modal | `SudokuGameWidget`, `DailySudokuModal` | `src/components/widgets/SudokuGameWidget.tsx`, `src/components/DailySudokuModal.tsx`, `src/utils/sudokuGenerator.ts` | Promo card launching interactive 9x9 Sudoku modal with number pad & controls | Difficulty (Easy/Med/Hard), Pencil notes, Undo/Redo, Erase, 3 Hints, Pause/Timer, Print, Fullscreen | Generates valid puzzles, tracks conflicts/mistakes/victory | None (client engine) | React state | All | Centered/Fullscreen modal | Responsive touch keypad modal | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Game progress & high scores not saved across reloads | Preserve complete 9x9 Sudoku game with pencil mode, undo/redo & hints | Persist daily completion streaks & best times in `localStorage`/Firestore |
| `UTIL-READER-001` | AI 3-Bullet Quick Read Slide Panel | Utility | Article Cards -> Right Drawer | `QuickReadSlidePanel` | `src/components/QuickReadSlidePanel.tsx` | Slide-over drawer showing 3 crisp Hindi bullets, 15s read badge, takeaway, TTS & share | Open via `⚡`, Listen (Hindi TTS), Share/Copy, Open Full Story, Close | Calls `POST /api/ai/quick-read` (caches per session) | `POST /api/ai/quick-read` | Session memory cache | All | Right slide-over drawer | Full-width bottom/side drawer | Gemini 3.8 Flash (fallback: local NLP) + Web Speech API | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Requires `GEMINI_API_KEY` for AI quality (graceful fallback otherwise) | Keep `⚡` Quick Read button, 3-bullet drawer & Hindi TTS | Persist AI summaries on Firestore `articles/{id}` to avoid repeat LLM calls |
| `UTIL-READER-002` | Audio News TTS Player (`hi-IN`) | Utility | `/article/:id` | `AudioNewsPlayer` | `src/components/AudioNewsPlayer.tsx`, `src/utils/hindiHelpers.ts` | Compact inline audio strip with Play/Pause/Stop & speed pills | Play, Pause/Resume, Stop, Speed (`0.8x`–`1.5x`) | Reads Hindi article aloud via browser `speechSynthesis` | None | None | All | Inline bar under byline | Compact bar | Browser Web Speech API | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Voice quality depends on OS Hindi voice pack | Keep inline Hindi TTS player & speed selector | Add paragraph progress highlight & optional server TTS fallback |
| `UTIL-READER-003` | Bookmarks & Read Later Queues | Utility | Header / Cards / Modals | `BookmarksModal`, `ReadLaterModal` | `src/components/BookmarksModal.tsx`, `src/components/ReadLaterModal.tsx` | Modal lists with thumbnails, category badges, read-time & remove buttons | Toggle Bookmark, Toggle Read Later, Open article, Remove, Clear All | Syncs Bookmarks (signed-in) & Read Later (signed-in + guest fallback) | `toggleBookmark`, `toggleReadLater` | Firestore `/bookmarks`, `/read_laters` + `localStorage` | Bookmarks: Signed-in; Read Later: All | Modal dialog | Full-screen sheet | Firebase Firestore | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Bookmarks require Google login while Read Later supports guests | Keep both queues and guest Read Later fallback | Support guest Bookmarks with merge-on-login |
| `UTIL-READER-004` | Homepage Lead-Capture & Alert Popup | Utility | Homepage Overlay | `PortalPopup` | `src/components/PortalPopup.tsx` | Modal supporting 5 types (breaking, newsletter, special, festive, app) with image & CTA | Close, CTA button, optional newsletter submit | Displays after configured delay & session frequency | None | `settings/portal_config`, `sessionStorage` | All | Centered modal | Responsive modal | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | None | Keep all 5 popup types & admin live preview | Add click/conversion impression counter |
| `SOCIAL-001` | Multi-Platform Social Sharing & Official Channels | Frontend | Header, Footer, Article, E-Paper, Live | `Header`, `Footer`, `ArticlePageView`, `SocialSharePreviewModal` | `src/components/ArticlePageView.tsx`, `src/components/admin/SocialSharePreviewModal.tsx` | Platform-colored share buttons + admin OG previewer for FB/X/WhatsApp | WhatsApp, FB, X, Telegram, LinkedIn, Email, Copy Link, Print/PDF | Opens platform share intent or copies canonical link | `POST /api/social/webhook-dispatch` | `settings/portal_config` | All (Previewer/Webhook: Admin) | Full inline bars + sticky mini header | Floating WhatsApp + Mobile Sticky Bar | Web Share API, External Webhooks | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Telegram double-encoded in mobile sticky bar; no SSR OG tag injection for bots; webhook URL local-only | Keep all share placements, platform toggles & OG previewer | Fix Telegram encoding; add server-side OG meta injection for `/article/:id` |

---

### 13.3 Advertising, Publishing, Admin CMS & Backend APIs

| Feature ID | Feature name | Division | Route or screen | UI component | Source file | Design | Controls | User action | Backend | Database | Role | Desktop | Mobile | Integration | Status | Current gap | Preservation rule | Improvement |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `AD-001` | Multi-Source Responsive Ad Engine & Breakpoint Editor | Admin / Frontend | All Pages + Admin `monetization` / `sidebar_ads` | `AdSlot`, `AdBanner`, `AdvertisementTab`, `SidebarAdConfigTab`, `AdBreakpointEditor` | `src/components/AdSlot.tsx`, `src/components/AdBanner.tsx`, `src/components/admin/AdvertisementTab.tsx`, `src/components/admin/SidebarAdConfigTab.tsx` | One-slot-one-source engine (AdSense / Private Image / Custom HTML-JS / Testing Mode) with Mobile/Tablet/Desktop overrides | Source radio, Publisher/Slot ID, Image/Link upload, Custom HTML, Breakpoint tabs, Testing Mode | Renders appropriate ad per viewport width | None | `settings/portal_config` | View: All; Edit: Admin | Desktop breakpoints (`>=1024px`) | Mobile (`<640px`) & Tablet (`640-1023px`) | Google AdSense (`adsbygoogle.js`) | `ORIGINAL-PARTIALLY-IMPLEMENTED` | **Verified Bug**: `ArticlePageView.tsx` (lines `1120, 1833, 2049`) omits AdSense/customScript/testing props on Top/In-Content/Bottom `AdBanner` & hardcodes `type="adsense"` on mid/bottom! | Preserve one-slot-one-source engine, 3 modular sidebar slots & sticky footer dock | Pass full `portalSettings.ads` / `adSlots` props to all 3 `ArticlePageView` `AdBanner` instances |
| `AD-002` | Sticky Footer Banner Ad with Close/Minimize/Restore Dock | Frontend / Admin | Global Footer | `Footer`, `AdvertisementTab` | `src/components/Footer.tsx`, `src/components/admin/AdvertisementTab.tsx` | Fixed bottom bar with left-side Close (`X`), Minimize (`-`), and Restore pill persisted in `sessionStorage` | Close, Minimize, Restore, Click ad | Lets reader dismiss or minimize ad without losing layout | None | `settings/portal_config`, `sessionStorage` | All | `728x90` / `970x90` sticky bar | `320x50` above mobile bottom nav | Google AdSense / Private / HTML | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | None | Preserve left-side Close/Minimize/Restore dock & `sessionStorage` state | Add optional auto-hide timer & impression tracking |
| `PUB-001` | WordPress Gutenberg-Style Rich Article Publisher | Admin | Admin `new_article` / Edit Article | `RichPostEditorModal` | `src/components/RichPostEditorModal.tsx` | 2-col WordPress light workspace (70% canvas + 30% sidebar metaboxes) + Editor/Preview tabs | Title, Subtitle, Permalink slug edit, Visual/HTML body, Excerpt, Key Highlights, SEO/SERP box, Status, Schedule, Author/Reviewer, Featured photo, Flags, Tags, Related, Revisions | Creates/updates articles in Firestore, saves 15 revisions, autosaves drafts every 1.5s, detects duplicate slugs | `publishArticle`, `updateArticle`, `/api/ai/generate-seo-meta` | Firestore `/articles`, `localStorage` autosave | Admin, Staff | 12-col split (`8+4`) | Stacked vertical editor | Gemini AI (optional), WebP compressor | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Scheduled posts rely on client-side promotion (`checkAndPublishScheduledArticles`) | Preserve autosave recovery, duplicate slug detector, 15 revisions & all metaboxes | Add server-side cron for scheduled posts & visual revision diff viewer |
| `PUB-002` | Dual-Mode WordPress Visual WYSIWYG & Code (HTML) Editor | Admin | Inside `RichPostEditorModal` & `PublisherCMS` | `WordPressVisualEditor` | `src/components/admin/WordPressVisualEditor.tsx` | Light toolbar + `contentEditable` WYSIWYG canvas / Monospace HTML `<textarea>` + live word/Devanagari stats | Visual/Code switcher, Undo/Redo, H2–H4, B/I/U/S, Align, Lists, Quote, HR, Link, Image, Media Drawer, 3x3 Table, `।` Purna Viram, 4 Embed Modals (YouTube/Tweet/FactCheck/Callout) | Composes rich semantic HTML with legacy Markdown backward compatibility | None | Writes to article `content` | Admin, Staff | Full toolbar | Compact wrapping toolbar | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Uses deprecated `document.execCommand` (works in modern browsers, could be modernized later) | Keep BOTH Visual and Code (HTML) modes, Hindi Purna Viram button & all 4 embed modals | Migrate to TipTap/ProseMirror while keeping identical shortcode & HTML mode parity |
| `PUB-003` | Quick Editorial Publisher Desk (5-Tab Modal) | Admin | Frontend Header / Live Studio -> Write | `PublisherCMS` | `src/components/PublisherCMS.tsx` | 5-tab modal (`+ नई ख़बर`, `गूगल ट्रेंड्स & AI`, `नागरिक पत्रकार`, `ऑटो-शेयर`, `सभी समाचार`) | SEO Health 0–100 checklist, Image presets, AI Headline/SEO/Image, Trends 1-click write, Citizen load, Webhook test | Rapid publishing from desk, trends, or citizen tips | `publishArticle`, `/api/ai/*`, `/api/social/webhook-dispatch` | Firestore `/articles`, `localStorage` | Admin, Staff | Wide `max-w-5xl` modal | Full-screen scrollable modal | Gemini AI, External Webhooks | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Uses native `alert()`/`confirm()`; dark modal header; AI Headline uses 3 local templates; AI Image returns static Unsplash presets | Keep 5-tab rapid editorial desk & 0–100 SEO Health checklist | Replace native `alert()`/`confirm()`, unify light header, connect real AI image generation |
| `ADMIN-001` | WordPress-Style Admin Backend Shell & 7-Group Sidebar | Admin | `/admin`, `#admin` | `AdminBackendPanel` | `src/components/AdminBackendPanel.tsx` | Light WordPress workspace: Top bar (Reset Fonts, Save, Staff Badge) + Collapsible 7-group / 39-tab sidebar with live search | Menu search, Expand/Collapse All, 39 tabs, Save Changes, Reset Fonts, Factory Reset | Manages entire CMS & portal configuration | `savePortalSettings`, Firestore listeners | Firestore + `localStorage` | Admin, Staff (RBAC Gate) | Fixed `w-64` sidebar + canvas | Slide-over `w-72` drawer | Firebase Auth & Firestore | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Only enforces coarse `isAdmin \|\| isStaff` gate; granular per-tab `StaffPermissions` are not enforced | Keep 7-group structure, live menu search & all 39 admin tabs | Enforce granular `StaffPermissions` per sidebar tab & action |
| `ADMIN-002` | Admin Brand Customizer & Dynamic Theme Studio | Admin | `brand_customizer` tab | `BrandCustomizerTab` | `src/components/admin/BrandCustomizerTab.tsx` | Live WYSIWYG masthead preview, bilingual brand naming, tagline toggles, Primary/Secondary color pickers + 8 presets, Logo/Favicon uploaders & height slider | Inputs, toggles, color pickers, 8 presets, file uploads, `28–80px` slider, Save | Saves brand identity to `portalSettings.headerFooter`, updates `document.title`, favicon & `:root` CSS vars | `savePortalSettings` | `settings/portal_config` | Admin | Multi-column customizer + live preview | Single-col stacked | None | `ORIGINAL-IMPLEMENTED-BUT-BROKEN` | **CSS Disconnect**: Sets `--brand-red` / `--brand-primary` on `:root`, but Tailwind utilities hardcode `bg-red-600`/`text-red-600`, so sitewide colors don't change! Also 2 `alert()` calls | Keep Brand Customizer tab, live preview, logo/favicon uploader & 8 presets | Map Tailwind theme accent color to `var(--brand-primary)` across all components |
| `ADMIN-003` | Typography & 18-Section Font Studio | Admin | `typography` tab | `TypographySettingsTab` | `src/components/admin/TypographySettingsTab.tsx`, `src/utils/cssDefaults.ts` | Global font picker (16 Google Fonts), 1-click presets, base scales, 18 per-section font overrides + Reset modal | Font selects, size sliders, preset buttons, 1-click Reset Fonts | Updates `:root` `--font-*` CSS variables live & persists | `savePortalSettings` | `settings/portal_config` | Admin | Multi-col preview + controls | Stacked | Google Fonts (`index.html`) | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | `index.html` loads all 16 font families upfront (render-blocking) | Keep 18-section font granularity & 1-click Reset Fonts | Dynamically load only active selected Google Fonts |
| `ADMIN-004` | Editorial Media Library & Image DAM Suite | Admin | `media` tab | `MediaLibraryTab`, `MediaManagerModal` | `src/components/admin/MediaLibraryTab.tsx`, `src/components/MediaManagerModal.tsx` | Full DAM with folders, drag-drop WebP compressor, aspect-ratio cropper, Khabri Dost watermark engine, stock press library, Alt/SEO editor, bulk delete | Upload, crop, watermark, folder filter, Alt/Caption edit, video embed helper, bulk delete | Compresses images client-side (`imageCompressor.ts`) and syncs metadata to Firestore `/media` | `saveMediaAsset`, `updateMediaAssetRecord`, `deleteMediaAssetRecord` | Firestore `/media`, `localStorage('kd_media_folders')` | Admin, Staff | Multi-col asset grid + inspector | Responsive grid | Canvas 2D, Unsplash Stock | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Base64 images stored in Firestore docs hit 1MB document limit; folders local-only | Keep WebP compressor, aspect cropper, watermark engine & Image SEO editor | Upload binary media to Firebase Storage/R2 and store CDN URLs in Firestore |
| `ADMIN-005` | Editorial Team & 11-Role User Management | Admin | `users` tab | `UserManagementTab` | `src/components/admin/UserManagementTab.tsx` | Grid/Table/Matrix views, 11 staff roles, 8 granular permission checkboxes, allowed categories, avatar uploader | Search, role filter, Add/Edit/Delete user modals, permission toggles | Manages editorial team list | None (React + `localStorage`) | `localStorage('kd_editorial_users')` ONLY | Admin | Full table & permission matrix | Card stack | None | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Staff roster is browser `localStorage`-only (not synced to Firestore); 8 granular permissions & 8 of 11 roles not enforced by `AdminBackendPanel` or `firestore.rules` | Keep 11-role structure, permission matrix & staff profile fields | Persist editorial roster to Firestore `/users` + enforce permissions in UI & rules |
| `ADMIN-006` | Admin Security Hub, Operations & Backup/Restore | Admin | `admins` & `backup_restore` tabs | `AdminManagementTab`, `DatabaseBackupRestoreTab` | `src/components/admin/AdminManagementTab.tsx`, `src/components/admin/DatabaseBackupRestoreTab.tsx` | Real JSON Backup/Restore cards + Operations (Maintenance/Purge) + Health + Audit Log | Download JSON Backup, Upload & Confirm Restore, Maintenance checkbox, Purge Cache, View Audit Log | Backup/Restore exports/imports real Firestore+local data; Maintenance/Purge/Metrics/Audit Log are local mocks | `generatePortalBackupData`, `restorePortalBackupData` | Firestore + `localStorage` | Admin | 3-col cards + restore modal | Single-col stack | None | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Maintenance Mode toggle, Purge Cache, `99.98%`/`42ms` metrics, and 4 Audit Log lines are hardcoded UI mocks! | Keep real JSON Backup & Restore engine | Wire Maintenance Mode to `portalSettings` + `App.tsx`; build real Firestore `/audit_logs` |
| `ADMIN-007` | API Keys & Cloud Providers Configuration | Admin | `api_config` tab | `ApiConfigTab` | `src/components/admin/ApiConfigTab.tsx` | Engine selector (Gemini/OpenAI/Anthropic), masked key inputs, Test Key buttons, Google Trends region/language/refresh | Radio cards, password inputs + eye toggle, Test Key, Save | Tests keys via `POST /api/admin/validate-key`; saves to `portalSettings.apiConfig` | `POST /api/admin/validate-key` | `localStorage` (raw keys) / Firestore (non-secret metadata only) | Admin | 3-col engine cards + key rows | Stacked | Gemini API | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Claims "ENCRYPTED STORAGE" yet writes plaintext keys to `localStorage`; OpenAI/Anthropic only pass regex check & are never called by backend; keys don't sync across admin browsers | Keep Gemini provider settings & Trends config | Move all API keys to server-side secret manager / `.env` only |
| `ADMIN-008` | SEO Audit, Sitemap, Schema & Bulk SEO Editor | Admin | `seo_audit` tab | `SEOAuditTab`, `BulkSeoMetaEditor` | `src/components/admin/SEOAuditTab.tsx`, `src/components/admin/BulkSeoMetaEditor.tsx` | Technical audit checklist, Sitemap/RSS/Robots links, JSON-LD inspector, Broken Link Checker, Bulk Meta Editor with SERP preview | Audit scan, bulk edit titles/descriptions/keywords, copy schema | Inspects article SEO health & updates articles in bulk | `updateArticle`, `/sitemap.xml`, `/news-sitemap.xml`, `/rss.xml`, `/robots.txt` | Firestore `/articles` | Admin, Staff | Split table + SERP simulator | Scrollable table | Search Engines | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | None | Keep Bulk SEO Editor, SERP simulator & dynamic XML feeds | Add automated sitemap ping & Core Web Vitals telemetry |
| `ADMIN-009` | Subscribers, Push Notifications & Portal Settings Studio | Admin | `subscribers`, `notifications`, `popups`, `AdminSettingsModal`, `AdminFrontendCustomizerBar` | `AdminBackendPanel`, `AdminSettingsModal`, `AdminFrontendCustomizerBar` | `src/components/AdminBackendPanel.tsx`, `src/components/AdminSettingsModal.tsx`, `src/components/AdminFrontendCustomizerBar.tsx` | Subscriber table + Newsletter modal, Push composer + history, 22-tab Quick Settings Studio, 10-button floating Live Studio bar | Category filters, Add/Delete subscriber, Send Newsletter, Dispatch Push, Live Studio shortcuts | Manages audience & live portal settings | `savePortalSettings` | `localStorage` (subscribers/notifs), Firestore (`settings`) | Admin, Staff | Full tables + floating bottom bar | Scrollable tables + compact floating bar | None | `ORIGINAL-PARTIALLY-IMPLEMENTED` | Subscribers & Push Notifications are `localStorage`-only; Newsletter send is simulated toast; Push is in-app toast only (no FCM/Web Push); reach/clicks show hardcoded `12,400`/`820` | Keep floating 10-button Live Studio bar, 22-tab Settings Modal & Popup Manager | Persist subscribers to Firestore `/subscribers`; integrate real ESP & FCM Web Push |
| `BACKEND-001` | Express AI Proxy Suite (`gemini-3.8-flash`) | Backend | `/api/ai/*` (5 endpoints) | Express API | `server.ts` | Server-side JSON REST endpoints with rate limit (`80 req/min`) & XSS sanitization | `POST generate-seo-meta`, `quick-read`, `draft-article-seo`, `generate-trend-article`, `generate-news-image`; `GET google-trends` | Proxies `@google/genai` with automatic offline NLP fallbacks | `@google/genai` SDK | In-memory | Public / Admin | N/A (API) | N/A (API) | Google Gemini API | `CREDENTIAL-DEPENDENT` | `google-trends` is 8-item static array; `generate-news-image` is 6 static Unsplash URLs; AI endpoints lack admin auth (except public `quick-read`) | Keep server-side Gemini proxy & resilient NLP fallbacks | Require verified Firebase ID Token on admin AI routes; connect real Trends & Imagen |
| `BACKEND-002` | E-Paper PDF Upload & Disk Storage Route | Backend | `POST /api/epaper/upload-pdf` | Express API | `server.ts:1302-1352` | Accepts base64 PDF (up to `60mb`), verifies `%PDF` header, writes to `public/assets/aistudio/` & `dist/` | JSON body `{ fileName, base64Data, editionDate, editionCode }` | Persists real newspaper PDF file to disk and returns public URL | Node `fs` | Local filesystem | **Unauthenticated (Risk!)** | N/A (API) | N/A (API) | None | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | **Critical Security Gap**: No Firebase Admin token verification on upload endpoint! Ephemeral container disk resets on redeploy | Keep real PDF validation (`%PDF`) & edition URL resolution | Verify Firebase Admin ID token via `firebase-admin` & store PDFs in Cloud Storage |
| `BACKEND-003` | Dynamic XML Sitemaps, Google News Sitemap, RSS 2.0 & Robots | Backend | `/sitemap.xml`, `/news-sitemap.xml`, `/rss.xml`, `/robots.txt` | Express API | `server.ts:1354-1540` | Standards-compliant XML/RSS/text responses with `Cache-Control` headers | Crawler `GET` requests + `POST /api/sitemap/sync-articles` | Serves live article URLs from Firestore REST + in-memory registry | Firestore REST API | `articles` + RAM registry | Public | N/A (Crawler) | N/A (Crawler) | Google Search / News | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | Base URL hardcoded to `https://khabridost.com`; `/api/sitemap/sync-articles` lacks auth | Keep all 4 crawler endpoints & Google News 48-hour XML schema | Read domain dynamically from `PORTAL_BASE_URL` / Firestore settings |
| `BACKEND-004` | Citizen News API, Slugify & Social Webhook Dispatcher | Backend | `/api/citizen-news/*`, `/api/news/slugify`, `/api/social/webhook-dispatch` | Express API | `server.ts:943-1299` | JSON REST endpoints with SSRF URL guard, honeypot trap & Devanagari transliteration | `POST/GET` JSON requests | Stores citizen tips in RAM, transliterates Hindi slugs, forwards webhooks | Express `fetch` | Volatile RAM (`citizenSubmissionsStore`) | Mixed | N/A (API) | N/A (API) | External Webhooks | `ORIGINAL-IMPLEMENTED-BUT-BROKEN` | `GET /api/citizen-news/list` bypasses PII redaction for ANY non-empty `x-admin-key`/`authorization` header! Citizen tips lost on restart; webhook dispatch unauthenticated | Keep Devanagari slugify, honeypot check & SSRF `isSafeExternalUrl` guard | Verify real Firebase Admin ID token on `/list` & `/webhook-dispatch`; store citizen news in Firestore |
| `BACKEND-005` | Cloud Firestore Real-Time Service & Security Rules | Backend | Cloud Firestore | `newsService.ts`, `firestore.rules` | `src/services/newsService.ts`, `firestore.rules` | Real-time `onSnapshot` subscriptions across 10 collections with localStorage fallbacks | CRUD functions + Full JSON Backup/Restore | Syncs articles, comments, bookmarks, read_laters, settings, media, live_blogs, inquiries | Firebase SDK v12 | Named Firestore DB `ai-studio-595d1ed9-...` | Role-gated via `firestore.rules` | Real-time sync | Real-time sync | Firebase Firestore & Auth | `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | `/users/{userId}` has `allow read: if true` (exposes user emails); `/articles` create allows any signed-in user rather than `isStaff()` | Keep real-time subscriptions, offline fallbacks & JSON backup/restore | Restrict `/users` read to self/admin & `/articles` create to `isAdmin() \|\| isStaff()` |

---

## 14. Strict Separation: Original, Broken, Incomplete, Missing & Optional Features

To prevent any scope confusion during Claude Code migration or parity audits, every capability is strictly separated into five non-overlapping categories. **Never mix Section `14.A–14.C` (actual original codebase features) with Section `14.D` (missing standard portal recommendations) or Section `14.E` (optional future expansions).**

### 14.A Original Features (Verified Working & External/Credential-Dependent)

These **35 original features** exist in the repository and function as implemented (`33 ORIGINAL-IMPLEMENTED-AND-VERIFIED` + `1 EXTERNAL-SERVICE-DEPENDENT` + `1 CREDENTIAL-DEPENDENT`):

#### Verified Working Original Features (`33`)
1. `FE-HEADER-001` — Light Editorial Header & Centered Masthead (`src/components/Header.tsx`)
2. `FE-HEADER-002` — Desktop Mega Menu & 5-Region, 36-State/UT States Mega Menu (`src/components/Header.tsx`, `src/components/modals/AllStatesDirectoryModal.tsx`)
3. `FE-HEADER-003` — Breaking News Marquee & Trending Hashtags Strip (`src/components/Header.tsx`)
4. `FE-HEADER-004` — Customizable Mobile Slide-Over Sidebar Drawer (`src/components/Header.tsx`, `src/components/admin/MobileSidebarSettingsTab.tsx`)
5. `FE-HOME-001` — 3-Column Spotlight Hero Showcase (5-col Slider + 4-col Featured Stack + 3-col Bottom-to-Top Brief Ticker) (`src/components/SpotlightSection.tsx`, `SpotlightHeroSlider.tsx`, `SpotlightBriefTicker.tsx`)
6. `FE-HOME-002` — Regional States Filter Bar (`src/components/home/RegionalStatesFilterBar.tsx`)
7. `FE-HOME-003` — Homepage Trending News Division with 4 Admin-Selectable Styles (`classic`, `card-grid`, `split-highlight`, `ticker-strip`) (`src/components/TrendingSection.tsx`)
8. `FE-HOME-004` — Main News Feed (Grid / List / Compact Density + Pagination) & Right Utility Sidebar (`src/App.tsx`)
9. `FE-HOME-005` — Top Categories 9-Section Showcase Grid (`src/components/home/TopCategoriesGrid.tsx`)
10. `FE-HOME-007` — Photo Gallery & Keyboard Lightbox (`src/components/PhotoGallerySection.tsx`)
11. `FE-CARD-001` — Multi-Variant News Card (9 formats) & Admin Inline Quick Edit (`src/components/ArticleCard.tsx`)
12. `FE-ARTICLE-001` — Single Article Reader, Hero Carousel, Key Highlights & Rich Content Parser (`src/components/ArticlePageView.tsx`, `ArticleKeyHighlights.tsx`, `src/utils/articleContentParser.tsx`) *(Note: non-functional hashtag pill click is tracked as a sub-defect in `14.B`)*
13. `FE-ARTICLE-004` — Article Comments & 6-Emoji Reactions (`src/components/ArticlePageView.tsx`, `src/components/Reactions.tsx`)
14. `FE-PAGE-001` — News Archive & Interactive Hindi Calendar Page (`src/components/ArchivePageView.tsx`)
15. `FE-PAGE-003` — Full-Page E-Paper PDF Reader (`pdfjs-dist` v5.x) & Canvas Page Clipping Tool (`src/components/EPaperPageView.tsx`, `EPaperReader.tsx`, `EPaperPageClippingModal.tsx`, `EPaperModal.tsx`, `src/utils/epaperEngine.ts`)
16. `FE-PAGE-005` — Unified 12-Policy Legal, Editorial, Grievance & Contact Hub (`src/components/LegalPolicyPageView.tsx`, `AboutUsPageView.tsx`, `ContactUsPageView.tsx`)
17. `FE-FOOTER-001` — Light Editorial 4-Column Footer & Mobile Bottom Navigation Bar (`src/components/Footer.tsx`, `src/components/navigation/MobileBottomNav.tsx`)
18. `UTIL-GAME-001` — Daily Sudoku Interactive Game (3 difficulties, timer, hints, validation) (`src/components/widgets/SudokuGameWidget.tsx`, `src/components/DailySudokuModal.tsx`, `src/utils/sudokuGenerator.ts`)
19. `UTIL-READER-001` — AI 3-Bullet Quick Read Slide Panel (`src/components/QuickReadSlidePanel.tsx`)
20. `UTIL-READER-002` — Audio News TTS Player (`hi-IN` Web Speech API with speed/play/pause/stop) (`src/components/AudioNewsPlayer.tsx`)
21. `UTIL-READER-003` — Bookmarks & Read Later Queues (`src/components/BookmarksModal.tsx`, `src/components/ReadLaterModal.tsx`)
22. `UTIL-READER-004` — Homepage Lead-Capture & Alert Popup (`src/components/PortalPopup.tsx`)
23. `AD-002` — Sticky Footer Banner Ad with Close / Minimize / Restore Dock (`src/components/Footer.tsx`, `src/components/admin/AdvertisementTab.tsx`)
24. `PUB-001` — WordPress Gutenberg-Style Rich Article Publisher (1,813 lines) (`src/components/RichPostEditorModal.tsx`)
25. `PUB-002` — Dual-Mode WordPress Visual WYSIWYG & Code (HTML) Editor (`src/components/admin/WordPressVisualEditor.tsx`)
26. `PUB-003` — Quick Editorial Publisher Desk (5-Tab Modal) (`src/components/PublisherCMS.tsx`)
27. `ADMIN-001` — WordPress-Style Admin Backend Shell & 7-Group, 40-Tab Sidebar (`src/components/AdminBackendPanel.tsx`)
28. `ADMIN-003` — Typography & 18-Section Granular Font Studio (`src/components/admin/TypographySettingsTab.tsx`)
29. `ADMIN-004` — Editorial Media Library & Image DAM Suite with Client-Side Compression (`src/components/admin/MediaLibraryTab.tsx`, `src/components/MediaManagerModal.tsx`, `src/utils/imageCompressor.ts`)
30. `ADMIN-008` — SEO Audit, Sitemap Sync, Schema & Bulk SEO Meta Editor (`src/components/admin/SEOAuditTab.tsx`, `src/components/admin/BulkSeoMetaEditor.tsx`, `src/components/admin/AiSeoMetaGenerator.tsx`)
31. `BACKEND-002` — E-Paper PDF Upload & Disk Storage Route (`POST /api/epaper/upload-pdf` in `server.ts`) *(Note: lacks server-side admin auth guard — tracked in Security Gaps)*
32. `BACKEND-003` — Dynamic XML Sitemaps, Google News Sitemap, RSS 2.0 & `robots.txt` (`server.ts`)
33. `BACKEND-005` — Cloud Firestore Real-Time Service & Security Rules (`src/services/newsService.ts`, `firestore.rules`, `src/hooks/useNewsPortalData.ts`)

#### External-Service & Credential-Dependent Original Features (`2`)
34. `FE-HOME-006` (`EXTERNAL-SERVICE-DEPENDENT`) — Live Video Bulletin & Reels Studio (`src/components/VideoSection.tsx`, `src/components/admin/VideoManagerTab.tsx`) — requires external `youtube-nocookie.com` iframe access.
35. `BACKEND-001` (`CREDENTIAL-DEPENDENT`) — Express AI Proxy Suite (`gemini-3.8-flash`) (`server.ts`, `src/components/admin/AiSeoAssistantModule.tsx`, `AiSeoAssistantModal.tsx`, `src/utils/aiSeoGenerator.ts`) — requires valid `GEMINI_API_KEY` env var (note: `GET /api/ai/google-trends` and `POST /api/ai/generate-news-image` return static arrays even with a key).

---

### 14.B Original But Broken Features

These **5 primary features** (`ORIGINAL-IMPLEMENTED-BUT-BROKEN`) plus **2 targeted sub-defects** exist in the original codebase and have verified, reproducible bugs in source code:

| ID | Feature / Defect | Exact File & Line(s) | Verified Root Cause | Required Fix (Preserving Original Design) |
|---|---|---|---|---|
| `ADMIN-002` | **Admin Brand Customizer Color Not Re-Theming Portal** | `src/components/admin/BrandCustomizerTab.tsx`, `src/App.tsx`, `src/index.css` | Updates CSS custom properties `--brand-red` / `--brand-primary` on `:root`, but Tailwind utilities across `Header`, `Footer`, `ArticleCard`, `SpotlightSection`, and `ArticlePageView` hardcode `bg-red-600`, `text-red-600`, `border-red-600`, `hover:text-red-600`. | Bind brand utility accents via Tailwind `@theme` CSS variable tokens or dynamic CSS variable utility classes so changing primary brand color updates all red brand accents globally. |
| `FE-ARTICLE-002` | **Article Sidebar Brief Ticker "View All" Corrupts Article Category** | `src/components/ArticlePageView.tsx:2225` | Passes `onViewAllCategory={(cat) => onSelectArticle({ ...article, category: cat as any })}`, which mutates the active article object instead of navigating to the category archive. | Wire `onViewAllCategory` to `onSelectCategory(cat)` so clicking "सभी देखें" opens the corresponding Category Archive view. |
| `FE-ARTICLE-003` | **Unreachable Article E-Paper Clipping Modal** | `src/components/ArticlePageView.tsx:226, 2827` | `ArticleEPaperClippingModal` is fully built and conditionally rendered via `showClippingModal`, yet no toolbar or header button calls `setShowClippingModal(true)`. | Add a visible "E-Paper क्लिपिंग / Print Clipping" button in the single article action bar that triggers `setShowClippingModal(true)`. |
| `FE-ARTICLE-005` | **Mobile Sticky Share Bar Telegram Link Double-Encoding** | `src/components/ArticlePageView.tsx:2641, 2741` | `shareUrl` and `shareTitle` are already URI-encoded, then wrapped a second time in `encodeURIComponent(...)` inside the Telegram `t.me/share/url` anchor. | Pass raw unencoded URL/title into a single `encodeURIComponent(...)` call for Telegram links. |
| `BACKEND-004` | **Weak Header-Existence Auth Bypass on Citizen News PII List** | `server.ts:1102-1115` | `GET /api/citizen-news/list` checks `Boolean(req.headers['x-admin-key'] || req.headers['authorization'])` — any arbitrary non-empty header value returns unredacted reporter phone numbers and emails. | Verify a real Firebase Admin ID token (with staff/admin role claim) or timing-safe `ADMIN_API_SECRET` before returning unredacted PII. |
| `FE-ARTICLE-001` *(sub-defect)* | **Non-Functional Article Tag Pills** | `src/components/ArticlePageView.tsx:1856` | Renders `<span className="... cursor-pointer">#{cleanTag}</span>` with pointer cursor styling but zero `onClick` handler. | Wire tag pill clicks to trigger tag/search filtering on the main portal view. |
| `AD-001` *(sub-defect)* | **Article Page `AdBanner` Missing Admin Config Props** | `src/components/ArticlePageView.tsx:1120, 1833, 2049` | Top, In-Content, and Bottom `AdBanner` instances omit `adsenseClientId`, `adsenseSlotId`, `customScriptOrHtml`, and `isTestingMode`; mid & bottom hardcode `type="adsense"` ignoring private banners and admin AdSense IDs. | Pass the complete `portalSettings.ads` slot configuration (matching Homepage `AdSlot` behavior) into all single-article ad positions. |

> **Additional Code-Quality Defect Across 13 Components**: Native `window.alert()` / `window.confirm()` calls appear in `SubmitNewsPageView.tsx`, `ContactUsPageView.tsx`, `PublisherCMS.tsx`, `BrandCustomizerTab.tsx`, `BulkArticleManager.tsx`, `BulkSeoMetaEditor.tsx`, `EPaperSettingsTab.tsx`, `LiveNewsManagerTab.tsx`, `MobileSidebarSettingsTab.tsx`, `SEOAuditTab.tsx`, `UserManagementTab.tsx`, `VideoManagerTab.tsx`, and `MediaManagerModal.tsx`. Replace with non-blocking in-app toast / confirmation dialogs to avoid iframe blocking.

---

### 14.C Original But Incomplete Features

These **12 original features** (`ORIGINAL-PARTIALLY-IMPLEMENTED`) exist in the codebase with real UI and partial logic, but rely on local browser storage, hardcoded seed data, simulated metrics, or non-persistent server memory:

1. `UTIL-POLL-001` **Opinion Poll Widget** (`OpinionPollWidget.tsx`): Votes update local React state and `localStorage('kd_poll_vote_*')` only; baseline counts (`1248, 612, 430, 120`) are hardcoded with no Firestore vote persistence or global tallying.
2. `UTIL-RASHIFAL-001` **Daily Rashifal Widget** (`RashifalWidget.tsx`, `src/data/rashifalData.ts`): Uses deterministic client-side text generation with optional admin override; lacks dedicated SEO `/rashifal/:sign` routes, weekly/monthly tabs, or automated astrology feed.
3. `UTIL-GOLD-001` **Daily Gold Price Widget** (`GoldRateWidget.tsx`): Fetches real `USD→INR` FX from Frankfurter API, then multiplies hardcoded USD gold baseline (`$881`) and renders hardcoded daily deltas (`+150`, `+130`) instead of live Indian bullion spot prices.
4. `UTIL-SILVER-001` **Daily Silver Price Display** (`GoldRateWidget.tsx`): Same FX-multiplied hardcoded USD silver baseline (`$1028`) and hardcoded `+400` daily change.
5. `FE-PAGE-002` **Live News Coverage Desk** (`LiveFeedPageView.tsx`): Uses simulated live viewer count (`14820` ± random drift), a 30-second countdown timer that resets without fetching new data, a `soundEnabled` toggle that never plays audio, local-only "Helpful" upvote state, and a dark header remnant (`bg-slate-900`) inconsistent with the Light Editorial theme.
6. `FE-PAGE-004` **Citizen Reporter Submission Portal** (`SubmitNewsPageView.tsx`, `CitizenSubmissionsTab.tsx`, `server.ts`): Backend stores submissions in an ephemeral RAM array (`citizenSubmissionsStore`) wiped on every server restart, paired with client `localStorage` fallback and a dark hero banner remnant.
7. `SOCIAL-001` **Social Sharing & Official Channels** (`Header.tsx`, `Footer.tsx`, `ArticlePageView.tsx`, `SocialSharePreviewModal.tsx`): Client-side share intents and preview modal work, but there is no server-side OpenGraph/Twitter meta tag injection for social crawler bots (WhatsApp/Facebook/X scrape default `index.html` tags), and webhook URLs persist only in `localStorage`.
8. `AD-001` **Multi-Source Responsive Ad Engine** (`AdSlot.tsx`, `AdBanner.tsx`, `AdvertisementTab.tsx`, `AdBreakpointEditor.tsx`): Full homepage/sidebar multi-source rendering and breakpoint editor work, but single-article `AdBanner` placements miss admin config props (`14.B`), and there is no ad impression/click analytics or campaign start/end scheduling.
9. `ADMIN-005` **Editorial Team & 11-Role User Management** (`UserManagementTab.tsx`, `StaffLoginModal.tsx`): 11 roles and 8 granular `StaffPermissions` booleans are stored solely in `localStorage('kd_editorial_users')`; granular permission flags are not enforced inside `AdminBackendPanel.tsx` or `firestore.rules`; Direct Super Admin and Email/Password login tabs set a local session only and cannot satisfy Firebase Auth (`request.auth != null`) rules without Google OAuth.
10. `ADMIN-006` **Admin Security Hub & Operations** (`AdminManagementTab.tsx`, `DatabaseBackupRestoreTab.tsx`): JSON Backup/Restore works genuinely, whereas Maintenance Mode toggle, Purge Cache button, `99.98%` / `42 ms` health telemetry, and 4 Security Audit Log entries are hardcoded UI placeholders. (`SpeedWebVitalsTab.tsx` also displays a static `98/100` sidebar badge.)
11. `ADMIN-007` **API Keys & Cloud Providers Configuration** (`ApiConfigTab.tsx`, `newsService.ts`): UI claims `"ENCRYPTED STORAGE"`, yet keys are stored in plaintext inside browser `localStorage('kd_portal_settings')` and stripped before Firestore writes (preventing cross-browser admin sync); OpenAI and Anthropic fields only run regex format checks and are never invoked by `server.ts`.
12. `ADMIN-009` **Subscribers, Push Notifications & Settings Studio** (`AdminBackendPanel.tsx`, `AdminSettingsModal.tsx`, `SubscriberPreferencesModal.tsx`): Subscribers remain `localStorage`-only despite `/subscribers` rules already defined in `firestore.rules`; Newsletter dispatch is a simulated 1.2-second toast; Push notifications trigger an in-app `NotificationToast` only (no Web Push / FCM); reach/click analytics fall back to hardcoded `12,400` / `820`. *(Additionally, `PUB-001` scheduled publishing runs client-side via `checkAndPublishScheduledArticles` rather than a server-side cron job, and `server.ts` `/api/security/audit-report` returns a static JSON payload inaccurately reporting `X-Frame-Options: SAMEORIGIN`.)*

---

### 14.D Missing Standard News-Portal Features (Recommendations Only)

> **Status: `MISSING-STANDARD-PORTAL-FEATURE`** — None of the items below exist in the original Khabri Dost codebase. They are strictly documented as recommended engineering improvements and must **never** be confused with original features.

1. **Server-Side OpenGraph / Twitter Card Meta Injection (SSR / Edge Pre-rendering)**: Dynamically inject per-article `og:title`, `og:description`, `og:image`, `article:published_time`, and `NewsArticle` JSON-LD on `/article/:id` and `/:category/:slug` so WhatsApp, Facebook, X, and Telegram link previews show the actual Hindi headline and cover image.
2. **Dedicated Author / Staff Profile Pages (`/author/:slug`)**: Public byline pages showing author bio, beat, social links, verification badge, and paginated archive of articles by that journalist.
3. **Server-Side Scheduled Publishing Worker / Cron**: Background job on `server.ts` (or Cloud Scheduler) that automatically transitions `status: 'scheduled'` articles to `'published'` at `scheduledAt` even when no admin browser is open.
4. **Cloud Firestore Persistence for Polls, Subscribers, Editorial Users & Citizen News**: Migrate `kd_poll_vote_*`, `kd_subscribers`, `kd_editorial_users`, and RAM-only `citizenSubmissionsStore` into real Firestore collections with atomic counters (`increment(1)`).
5. **End-to-End RBAC Enforcement & Express Firebase Admin Token Verification**: Enforce the 11 editorial roles and 8 granular `StaffPermissions` flags across `AdminBackendPanel`, `firestore.rules` (restricting `/articles` create to `isStaff()` and `/users` read to self/admin), and Express admin routes (`/api/epaper/upload-pdf`, `/api/sitemap/sync-articles`, `/api/social/webhook-dispatch`, `/api/citizen-news/*`, `/api/ai/*`).
6. **Firebase Storage / Object CDN Media Upload Pipeline**: Replace Base64 Data-URI image storage inside Firestore documents (which risks hitting Firestore's 1 MiB document limit) with signed uploads to Firebase Storage / S3 / R2 with WebP resizing.
7. **Dedicated Comment Moderation Queue & Threaded Replies**: Admin approve/reject/spam workflow, profanity filter, and nested reader replies on articles.
8. **Article Revision Diff Viewer & One-Click Rollback**: Visual side-by-side comparison of saved article revisions in `RichPostEditorModal` / `AdminBackendPanel`.
9. **Persistent Security & Editorial Audit Log Collection**: Real Firestore `auditLogs` collection recording who published, edited, deleted, changed roles, or modified portal settings with timestamp and IP/UID.
10. **Full-Text Hindi + Hinglish Search Engine**: Dedicated search index (e.g., Algolia / Meilisearch / Typesense or Firestore tokenization) with Devanagari normalization, transliteration support, and dedicated `/search?q=` results page.
11. **Ad Campaign Scheduling & Impression/Click Analytics**: Start/end dates, daily caps, A/B rotation, and real CTR tracking for private ad banners.
12. **Dynamic On-Demand Google Fonts Loader**: Inject `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?...">` dynamically when an admin selects any of the 20+ Hindi/English fonts in `TypographySettingsTab` that are not statically preloaded in `index.html`.
13. **Real Core Web Vitals (RUM) & Uptime Telemetry**: Capture real `web-vitals` (`LCP`, `INP`, `CLS`, `TTFB`) from readers instead of static `98/100` / `99.98%` placeholder gauges.
14. **Unified Light Editorial Theme Sweep**: Remove remaining dark-section headers in `LiveFeedPageView.tsx` and `SubmitNewsPageView.tsx` so 100% of public pages adhere strictly to the Light Editorial design system.

---

### 14.E Optional Future Features

> **Status: `OPTIONAL-FUTURE-FEATURE`** — High-value optional roadmap items outside standard MVP parity. Implement only upon explicit stakeholder approval.

1. **AMP / Google Web Stories Visual Swipe Format**: Full-screen vertical tappable stories with auto-advance timers, audio, and `amp-story` schema for Google Discover traffic.
2. **Progressive Web App (PWA) & Real FCM Web Push Notifications**: Service worker offline article caching, "Add to Home Screen" install prompt, and Firebase Cloud Messaging background push alerts for Breaking News.
3. **Live Indian Bullion API Integration (IBJA / MCX / MetalpriceAPI)**: Real-time city-wise 24K/22K/18K Gold and 1 Kg Silver rates with historical 7-day / 30-day sparkline charts.
4. **Real-Time Google Trends / SerpApi Integration**: Live Indian trending topics feed replacing the static 8-item response in `GET /api/ai/google-trends`.
5. **AI Studio Neural Voice TTS (Gemini / Google Cloud Neural2 Hindi)**: High-definition studio-grade Hindi audio articles cached per post, upgrading browser `SpeechSynthesis`.
6. **Multi-Language Portal Switcher (Hindi / English / Regional Editions)**: Automatic or editorial bilingual editions with `hreflang` SEO tags.
7. **Reader Membership, Paywall & Razorpay / UPI Subscriptions**: Ad-free E-Paper pass, premium investigative journalism lock, and recurring billing.
8. **AI-Powered Automated News Image Generation (Imagen / Gemini Image)**: Replace static Unsplash fallbacks in `POST /api/ai/generate-news-image` with real editorial illustration generation and watermarking.
9. **Dedicated Mobile App Wrapper (Capacitor / React Native)**: Native Android Play Store & iOS App Store distribution sharing the same backend and push infrastructure.

---

## 15. Complete Source File Reference Map & Claude Code Preservation Rules

### 15.1 Root & Configuration Files (`7`)

| File Path | Role |
|---|---|
| `server.ts` | 1,607-line Express + Vite dev/prod server hosting all 19 `/api/*`, XML sitemap, Google News sitemap, RSS 2.0, `robots.txt`, and static E-Paper PDF routes |
| `firestore.rules` | Firestore RBAC security rules covering 10 application collections + `test` connectivity check |
| `index.html` | HTML entry point, Devanagari/English Google Fonts preload, base SEO & OpenGraph metadata |
| `package.json` | Dependencies (`react`, `vite`, `express`, `firebase`, `@google/genai`, `pdfjs-dist`, `jspdf`, `lucide-react`, `tailwindcss`, etc.) and build/dev scripts |
| `vite.config.ts` | Vite SPA bundler configuration and Tailwind CSS v4 plugin setup |
| `metadata.json` | AI Studio applet identity (`Khabri Dost`), description, and capabilities |
| `src/index.css` | Global Tailwind v4 import (`@import "tailwindcss";`), CSS custom properties (`--brand-red`, `--font-*`), marquee animations, and print/scrollbar rules |

### 15.2 Complete `src/` Inventory (`113` Files Total)

#### Entry, Core Context, Data & Hooks (`10`)
- `src/main.tsx` — React root mount + `AuthProvider` wrapper
- `src/App.tsx` — Root router (clean paths + hash routes), 14-block Homepage composer, global modal host, dynamic brand/CSS variable injector
- `src/index.css` — Global design tokens and animations
- `src/firebase.ts` — Firebase App, Auth (`GoogleAuthProvider`), and Firestore initialization
- `src/context/AuthContext.tsx` — Dual auth state (Firebase Google OAuth + local staff session)
- `src/hooks/useNewsPortalData.ts` — Real-time Firestore subscriptions + `localStorage` cache/fallback hydration
- `src/services/newsService.ts` — 1,368-line Firestore CRUD layer for articles, settings, live news, videos, e-papers, polls, ads, comments, reactions, contact inquiries, and scheduled publishing helper
- `src/data/portalDefaults.ts` — Complete default `PortalSettings` object (brand, header, footer, 18-section typography, 11 ad slots, sidebar, SEO, popups)
- `src/data/rashifalData.ts` — 12 Vedic zodiac signs metadata and daily Rashifal generator
- `src/data/seedNews.ts` — Rich Hindi seed articles, breaking news, categories, and initial demo content

#### TypeScript Domain Types (`3`)
- `src/types/news.ts` — Core domain types (`NewsArticle`, `PortalSettings`, `Category`, `TrendingStyle`, `AdSlotConfig`, `StaffUser`, `StaffPermissions`, `LiveUpdate`, `VideoItem`, `PhotoGalleryItem`, etc.)
- `src/types/epaper.ts` — E-Paper edition, issue, page, and clipping interfaces
- `src/types/pdfjs.d.ts` — Ambient TypeScript declarations for PDF.js worker integration *(type declaration only)*

#### Utilities (`11`)
- `src/utils/aiSeoGenerator.ts` — Client wrappers for `/api/ai/*` endpoints (SEO metadata, headline optimizer, summary, slug)
- `src/utils/articleContentParser.tsx` — Safe rich-HTML / block / image / quote / embed parser for single article rendering
- `src/utils/articleHighlights.ts` — 3-bullet key highlights extractor for `ArticleKeyHighlights` & `QuickReadSlidePanel`
- `src/utils/cssDefaults.ts` — Default CSS variable generator and dynamic style-sheet injector
- `src/utils/epaperEngine.ts` — PDF.js worker version-matched loader, canvas page renderer, and crop/clipping engine
- `src/utils/headlineHelper.tsx` — Hindi headline kicker / colon / highlight formatting helper
- `src/utils/hindiHelpers.ts` — Hindi relative dates, Devanagari numerals, category Hindi labels, and Hinglish slug utilities
- `src/utils/imageCompressor.ts` — Browser canvas image compression and WebP/JPEG resizing utility
- `src/utils/pdfGenerator.ts` — `jsPDF`-based printable article & E-Paper clipping PDF exporter
- `src/utils/sudokuGenerator.ts` — Deterministic daily Sudoku puzzle generator, validator, and solver
- `src/utils/useGoogleServices.ts` — Dynamic GA4, GTM, AdSense, and Google Search Console meta/script injector

> *Count verification*: `10` Entry/Context/Data/Hooks + `3` Types + `11` Utils + `43` Public/Shared Components + `39` Active Admin/Editor Components + `7` Orphaned Components = **`113` total files in `src/`**.

#### Public Layout, Pages, Cards & Reader Components (`43`)
- `src/components/Header.tsx` — Top utility bar, Light Editorial centered masthead, desktop/mobile category nav, Mega Menu, 5-Region States Mega Menu, Breaking News marquee, Trending hashtags, Search bar, Mobile slide-over drawer
- `src/components/Footer.tsx` — Light Editorial 4-column footer, social links, 12 legal links, newsletter signup, Sticky Footer Banner Ad with Close/Minimize/Restore dock
- `src/components/navigation/MobileBottomNav.tsx` — Fixed mobile bottom 5-tab navigation bar (Home, Live, E-Paper, Saved, Menu)
- `src/components/SpotlightSection.tsx` — 3-column Homepage Spotlight orchestrator
- `src/components/SpotlightHeroSlider.tsx` — 5-column interactive hero carousel
- `src/components/SpotlightBriefTicker.tsx` — 3-column bottom-to-top scrolling news ticker (reused on both Homepage Spotlight and Single Article right sidebar)
- `src/components/home/RegionalStatesFilterBar.tsx` — Interactive state/UT pill bar with quick filtering & directory trigger
- `src/components/home/TopCategoriesGrid.tsx` — 9-category structured homepage showcase grid
- `src/components/modals/AllStatesDirectoryModal.tsx` — Full 36 Indian States & Union Territories directory grouped across 5 regions
- `src/components/TrendingSection.tsx` — 4-style homepage Trending News division (`classic`, `card-grid`, `split-highlight`, `ticker-strip`)
- `src/components/ArticleCard.tsx` — 9-variant news card renderer + Admin inline Quick Edit overlay
- `src/components/VideoSection.tsx` — Video bulletin & vertical Reels studio (`youtube-nocookie.com`)
- `src/components/PhotoGallerySection.tsx` — Multi-photo gallery grid + keyboard-accessible lightbox
- `src/components/ArticlePageView.tsx` — Full Single Article page (breadcrumb, hero carousel, audio TTS, highlights, parsed rich body, inline ads, reactions, comments, related stories, right sidebar with bottom-to-top ticker, mobile sticky bottom bar)
- `src/components/ArticleKeyHighlights.tsx` — Styled "मुख्य बातें" (Key Highlights) box inside articles
- `src/components/ArticleEPaperClippingModal.tsx` — Branded newspaper clipping & PDF/image download modal *(currently unreachable via UI — see `FE-ARTICLE-003`)*
- `src/components/AudioNewsPlayer.tsx` — Hindi `hi-IN` Web Speech API TTS bar
- `src/components/Reactions.tsx` — 6-emoji article reaction strip
- `src/components/QuickReadSlidePanel.tsx` — Slide-over 3-bullet AI/heuristic Quick Read drawer
- `src/components/ArchivePageView.tsx` — Date-filterable News Archive with interactive Hindi calendar
- `src/components/LiveFeedPageView.tsx` — Breaking & Live Blog coverage desk
- `src/components/EPaperPageView.tsx` — Full-page E-Paper edition/date switcher & reader shell
- `src/components/EPaperReader.tsx` — Root-level E-Paper viewer component
- `src/components/epaper/EPaperReader.tsx` — Dedicated PDF.js interactive multi-page newspaper reader with zoom, thumbnails & clipping trigger
- `src/components/EPaperModal.tsx` — Quick E-Paper modal preview
- `src/components/EPaperPageClippingModal.tsx` — Interactive drag-crop newspaper clipping exporter
- `src/components/SubmitNewsPageView.tsx` — Citizen Reporter news submission form
- `src/components/AboutUsPageView.tsx` — Standalone About Us & Masthead page
- `src/components/ContactUsPageView.tsx` — Standalone Contact Us & Grievance submission page
- `src/components/LegalPolicyPageView.tsx` — 12-policy Legal, Editorial, Fact-Check, Grievance & Compliance Hub
- `src/components/AdSlot.tsx` — Responsive multi-source ad slot orchestrator (AdSense / Private Banner / Custom HTML / Responsive Breakpoints)
- `src/components/AdBanner.tsx` — Core ad unit renderer
- `src/components/OpinionPollWidget.tsx` — Interactive sidebar reader poll
- `src/components/widgets/RashifalWidget.tsx` — 12-sign Daily Vedic Rashifal widget
- `src/components/widgets/GoldRateWidget.tsx` — Daily Gold (24K/22K/18K) & Silver (1 Kg) bullion rate widget
- `src/components/widgets/SudokuGameWidget.tsx` — Sidebar Daily Sudoku mini-widget
- `src/components/DailySudokuModal.tsx` — Full interactive Sudoku game modal
- `src/components/BookmarksModal.tsx` — Saved Bookmarks modal
- `src/components/ReadLaterModal.tsx` — Read Later queue modal
- `src/components/PortalPopup.tsx` — Admin-configurable lead-capture / alert popup
- `src/components/SubscriberPreferencesModal.tsx` — Reader newsletter & alert preferences modal
- `src/components/NotificationToast.tsx` — In-app breaking news / action toast notification
- `src/components/StaffLoginModal.tsx` — 3-tab Staff/Admin login gate (Google OAuth / Direct Super Admin / Email-Password)

#### Admin, Publisher & CMS Components (`39` Active: `6` Top-Level + `33` in `src/components/admin/`)
- **Top-Level Admin & Editor Shells (`6` active)**:
  - `src/components/AdminBackendPanel.tsx` — 3,964-line WordPress-style Admin Backend (7 sidebar groups, 40 tabs/views)
  - `src/components/AdminSettingsModal.tsx` — 1,555-line Portal Settings Studio (5 groups, 22 tabs)
  - `src/components/AdminFrontendCustomizerBar.tsx` — Floating live-frontend admin customizer bar (10 direct triggers)
  - `src/components/PublisherCMS.tsx` — 1,842-line Quick Editorial Publisher Desk (5 tabs)
  - `src/components/RichPostEditorModal.tsx` — 1,813-line Gutenberg-style Rich Article Editor
  - `src/components/MediaManagerModal.tsx` — Editorial image/media picker & uploader modal
- **Modular Admin Tabs (`33` active under `src/components/admin/`)**:
  - `AdBreakpointEditor.tsx`, `AdminManagementTab.tsx`, `AdvertisementTab.tsx`, `AiSeoAssistantModal.tsx`, `AiSeoAssistantModule.tsx`, `AiSeoMetaGenerator.tsx`, `ApiConfigTab.tsx`, `ArticleMetaSettingsTab.tsx`, `ArticleWidgetsSettingsTab.tsx`, `BrandCustomizerTab.tsx`, `BulkArticleManager.tsx`, `BulkSeoMetaEditor.tsx`, `CitizenSubmissionsTab.tsx`, `ContactInquiriesTab.tsx`, `DatabaseBackupRestoreTab.tsx`, `EPaperSettingsTab.tsx`, `GoogleSuiteSettingsTab.tsx`, `HeaderFooterSettingsTab.tsx`, `HomepageSectionsSettingsTab.tsx`, `LiveNewsManagerTab.tsx`, `LiveTrendingKeywordsWidget.tsx`, `MediaLibraryTab.tsx`, `MobileSidebarSettingsTab.tsx`, `SEOAuditTab.tsx`, `ScheduledPipelineCalendarTab.tsx`, `SidebarAdConfigTab.tsx`, `SocialSharePreviewModal.tsx`, `SpeedWebVitalsTab.tsx`, `SpotlightSettingsTab.tsx`, `TypographySettingsTab.tsx`, `UserManagementTab.tsx`, `VideoManagerTab.tsx`, `WordPressVisualEditor.tsx`

#### Orphaned / Unused UI Source Files (`7` Files — Imported Nowhere in Active Bundle)
| File Path | Notes |
|---|---|
| `src/components/ArticleDetailModal.tsx` | Legacy article reader modal superseded by full-page `ArticlePageView.tsx` |
| `src/components/LiveBlogReaderModal.tsx` | Legacy live blog modal superseded by `LiveFeedPageView.tsx` |
| `src/components/TypographyCustomizerModal.tsx` | Legacy typography modal superseded by `TypographySettingsTab.tsx` inside `AdminBackendPanel` & `AdminSettingsModal` |
| `src/components/admin/AiSeoAssistantTab.tsx` | Unused wrapper superseded by `AiSeoAssistantModule.tsx` & `AiSeoAssistantModal.tsx` |
| `src/components/admin/GoogleTrendsTab.tsx` | Unused tab superseded by `LiveTrendingKeywordsWidget.tsx` |
| `src/components/admin/MobileFooterBarTab.tsx` | Unused tab (mobile bottom nav config lives inside `AdminSettingsModal` / `HeaderFooterSettingsTab`) |
| `src/components/epaper/EPaperPdfViewer.tsx` | Unused alternate PDF viewer superseded by `src/components/epaper/EPaperReader.tsx` |

---

### 15.3 Non-Negotiable Preservation Rules for Claude Code

When comparing, refactoring, fixing, or migrating Khabri Dost in Claude Code, **100% of the following original features and UX structures MUST be preserved** (no silent simplification or removal):

1. **Preserve the Complete 14-Block Homepage Order**: Keep Top Utility Bar → Light Editorial Centered Masthead → Primary Nav + Mega Menu + 5-Region States Mega Menu → Breaking News Marquee → Trending Hashtags → Top Banner Ad → 3-Column Spotlight Showcase → Regional States Filter Bar → 4-Style Trending News Division → Main Feed + Right Utility Sidebar → Top Categories 9-Section Grid → Video Bulletin & Reels Studio → Photo Gallery & Lightbox → Light Editorial 4-Column Footer + Sticky Footer Ad Dock.
2. **Preserve Both Bottom-to-Top `SpotlightBriefTicker` Placements**: Keep the smooth vertical bottom-to-top scrolling news ticker in **both** the Homepage Spotlight column 3 **and** the Single Article right sidebar (while fixing the `onViewAllCategory` navigation bug in `ArticlePageView.tsx:2225`).
3. **Preserve All 4 Homepage Trending Styles**: Retain admin switching between `classic`, `card-grid`, `split-highlight`, and `ticker-strip`.
4. **Preserve All 9 News Card Variants & Admin Quick Edit**: Retain all 9 card layouts (`standard`, `hero`, `featured`, `horizontal`, `compact`, `list`, `trending`, `category-lead`, `ticker-item`) plus inline Admin Quick Edit on cards.
5. **Preserve Dual-Mode WordPress Article Editing**: Retain both `WordPressVisualEditor` (Visual WYSIWYG + Raw HTML Code toggle) inside `RichPostEditorModal` and the 5-tab `PublisherCMS` quick desk.
6. **Preserve the Full 7-Group, 40-Tab Admin Backend Shell**: Do not collapse or delete tabs in `AdminBackendPanel.tsx`, the 22-tab `AdminSettingsModal.tsx`, or the 10-trigger `AdminFrontendCustomizerBar.tsx`.
7. **Preserve the Light Editorial Theme & Clean Mobile Category Strip**: Maintain the light background masthead, clean desktop-matching horizontal category bar on mobile (with active-only highlight), and high-contrast light mobile drawer.
8. **Preserve Complete Indian Regional Coverage**: Keep the 5-Region, 36-State/UT States Mega Menu, `RegionalStatesFilterBar`, and `AllStatesDirectoryModal`.
9. **Preserve E-Paper PDF.js Reader & Clipping Engine**: Retain `pdfjs-dist` worker-matched rendering, edition/date archive, page zoom, and canvas clipping downloads (and wire the unreachable `ArticleEPaperClippingModal` button on single articles).
10. **Preserve Sticky Footer Ad UX & All 11 Ad Slots**: Keep Close / Minimize / Restore dock behavior on the sticky footer banner and multi-source (AdSense / Private Banner / Custom HTML / Breakpoint) support across all 11 slots.
11. **Preserve All 12 Legal & Compliance Policy Documents**: Retain every policy tab inside `LegalPolicyPageView.tsx` alongside standalone About Us and Contact Us pages.
12. **Fix Before Replacing**: For every item in `14.B` (Broken) and `14.C` (Incomplete), upgrade the underlying wiring/persistence (e.g., CSS variable theming, Firestore storage, server auth verification, real SSR OG tags) while preserving 100% of the existing Hindi UX and admin controls.

---

## 16. Final Validated Inventory Summary

> Every count below is mathematically reconciled directly against Sections `2`, `3`, `6`, `7`, `8`, `11`, `13`, `14`, and `15` of this specification.
> **Audit Mode Disclosure**: This audit was executed as a **100% read-only static codebase inspection** (zero application source files were modified). Runtime browser rendering across live desktop/mobile viewports was not executed; therefore, responsive behavior in Section `12` reflects verified Tailwind/CSS breakpoint rules in source code.

| Metric | Verified Count | Exact Reference Basis |
|---|---:|---|
| **Total Original Features Inventoried (Section 13 Master Table)** | **52** | `23` Frontend (`13.1`) + `10` Utilities/Social (`13.2`) + `19` Ads/Publishing/Admin/Backend (`13.3`) |
| — `ORIGINAL-IMPLEMENTED-AND-VERIFIED` | **33** | Section `14.A` |
| — `ORIGINAL-IMPLEMENTED-BUT-BROKEN` | **5** *(+ 2 sub-defects)* | Section `14.B` (`ADMIN-002`, `FE-ARTICLE-002`, `FE-ARTICLE-003`, `FE-ARTICLE-005`, `BACKEND-004`; sub-defects in `FE-ARTICLE-001` & `AD-001`) |
| — `ORIGINAL-PARTIALLY-IMPLEMENTED` | **12** | Section `14.C` (`FE-PAGE-002`, `FE-PAGE-004`, `UTIL-POLL-001`, `UTIL-RASHIFAL-001`, `UTIL-GOLD-001`, `UTIL-SILVER-001`, `SOCIAL-001`, `AD-001`, `ADMIN-005`, `ADMIN-006`, `ADMIN-007`, `ADMIN-009`) |
| — `EXTERNAL-SERVICE-DEPENDENT` | **1** | Section `14.A` (`FE-HOME-006` YouTube Nocookie Embeds) |
| — `CREDENTIAL-DEPENDENT` | **1** | Section `14.A` (`BACKEND-001` Gemini `gemini-3.8-flash` AI Proxy) |
| — `ORIGINAL-IMPLEMENTED-BUT-UNVERIFIED` | **0** *(static code verified; live browser runtime unexecuted)* | Section `12` & Section `13` |
| **Total Public Frontend Views / Pages** | **11** *(+ 12 legal docs & 11 public modals)* | Section `2.1` & `2.2` |
| **Total Homepage Divisions / Blocks** | **14** | Section `3.1` |
| **Total News Card Formats** | **9** | Section `3.4` |
| **Total Advertisement Slots** | **11** | Section `6.4` |
| **Total Editorial Staff Roles Defined** | **11** *(+ Reader & Guest)* | Section `7` |
| **Total Admin Panel Modules / Tabs** | **40** *(across 7 sidebar groups in `AdminBackendPanel`)* | Section `8.1` (+ `22` tabs in `AdminSettingsModal`, `10` in `AdminFrontendCustomizerBar`, `5` in `PublisherCMS`; `36` files under `src/components/admin/`) |
| **Total Backend HTTP Routes (`server.ts`)** | **19** | Section `11.1` (`14` `/api/*` endpoints + `4` XML/RSS/Robots routes + static `/uploads/epaper` route) |
| **Total Cloud Firestore Collections (`firestore.rules`)** | **10** *(+ `test` path)* | Section `11.2` |
| **Total Browser `localStorage` / `sessionStorage` Stores** | **14** | Section `11.3` |
| **Total External Services & Browser Engine Integrations** | **9** | Firebase Auth, Cloud Firestore, Google Gemini (`gemini-3.8-flash`), Frankfurter FX API, YouTube Nocookie Embeds, Google Suite (AdSense/GA4/GTM/GSC), Google Fonts, External Social Webhooks, Client Engines (`pdfjs-dist` / `jsPDF` / Web Speech API) |
| **Total Source Files Audited under `src/`** | **113** *(incl. 7 orphaned UI files + 1 `.d.ts`)* | Section `15.2` (+ `7` root/config files) |
| **Missing Standard News-Portal Recommendations (`14.D`)** | **14** | Section `14.D` (`MISSING-STANDARD-PORTAL-FEATURE`) |
| **Optional Future Features (`14.E`)** | **9** | Section `14.E` (`OPTIONAL-FUTURE-FEATURE`) |
