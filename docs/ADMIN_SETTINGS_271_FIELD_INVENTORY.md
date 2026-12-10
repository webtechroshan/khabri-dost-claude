# Admin settings inventory (generated)

Written by `npx tsx scripts/settings-inventory.mts` from `src/utils/settingsInventory.ts` and `THEME_FIELDS`.
Do not edit by hand. `tests/unit/settings-inventory.test.ts` checks the same list on every `npm run check`.

- Controls found in the code: **340**
- In the 7 December 2026 flow chart (`docs/settings-flow-reference.html`): **271** (the chart said 271; see the feature-parity notes below)
- Found in the code but missing from the chart: **69** (marked “new in inventory”)
- Controls with no reader-side or server consumer found: **0**

All of them are stored in the one Firestore document `settings/portal_config`.
“Save” says which button writes it: `settings` = the shared Save on the 17 settings pages; `ads`, `google`, `widgets`, `epaper` = that screen's own Save.
“Used by” lists files outside the newsroom that read the setting (a file match on its stored name, so it shows the wiring, not a test of the behaviour).

## Count per page

| Page | Controls | In chart |
|---|---:|---:|
| Settings › General | 12 | 10 |
| Settings › Contact & legal | 7 | 6 |
| Settings › Social links | 9 | 7 |
| Settings › Policy pages | 10 | 10 |
| Settings › Notices | 11 | 11 |
| Appearance › Menus & categories | 10 | 8 |
| Appearance › Homepage | 24 | 21 |
| Appearance › Article page | 45 | 44 |
| Appearance › Daily widgets | 14 | 11 |
| Appearance › Header | 23 | 19 |
| Appearance › Sidebar | 8 | 8 |
| Appearance › Category & search pages | 8 | 8 |
| Appearance › Cards & design | 20 | 9 |
| Appearance › Footer | 8 | 8 |
| Inbox › Reader features | 7 | 7 |
| Media › E-paper | 4 | 4 |
| Media › Upload settings | 5 | 5 |
| Advertisements › Ad slots | 96 | 56 |
| Advertisements › Ads extras | 3 | 3 |
| SEO › SEO & feeds settings | 10 | 10 |
| Google › Services | 6 | 6 |
| **Total** | **340** | **271** |

## Feature parity with the flow chart

The flow chart was drawn from the screens by hand. The code has every control the chart lists, plus these, which the chart missed:

- Settings › General › Branding: Site name (English) (`headerFooter.siteTitleEnglish`)
- Settings › General › Branding: Show the e-paper link (`headerFooter.headerShowEPaper`)
- Settings › Contact & legal › Contact: Show the registration number (`headerFooter.showRniNumber`)
- Settings › Social links › Links: WhatsApp group (`headerFooter.socialLinks.whatsappGroup`)
- Settings › Social links › More links: More links (name, link, shown on / off; up to 8) (`headerFooter.customSocialChannels`)
- Appearance › Menus & categories › Extra links: Extra links in the top menu (name and link; up to 8) (`headerFooter.menuLinks`)
- Appearance › Menus & categories › Extra links: Extra links in the footer (name and link; up to 8) (`headerFooter.footerLinks`)
- Appearance › Homepage › Homepage blocks: Block order (`themeOptions.homeOrder`)
- Appearance › Homepage › Homepage blocks: Block shown on / off (one per block) (`themeOptions.homeOn.*`)
- Appearance › Homepage › Homepage blocks: Block heading (one per block) (`themeOptions.homeTitle.*`)
- Appearance › Article page › Sharing and writer box: “Preferred source on Google” button (`articleMetaSettings.showPreferredSource`)
- Appearance › Daily widgets › Poll: Show the poll (`sidebarWidgets.showOpinionPoll`)
- Appearance › Daily widgets › Gold and silver rates: Show the rates (`sidebarWidgets.showGoldRate`)
- Appearance › Daily widgets › Rashifal: Show Rashifal (`sidebarWidgets.showRashifal`)
- Appearance › Header › Top strip (desktop): Date format (`themeOptions.dateStyle`)
- Appearance › Header › Top strip (desktop): Current time (India time, updates by itself) (`themeOptions.showTime`)
- Appearance › Header › Top strip (desktop): Time format (`themeOptions.topClock`)
- Appearance › Header › Top strip (desktop): Social icon size (top strip and footer) (`themeOptions.socialSize`)
- Appearance › Cards & design › Fonts: Headline font (`themeOptions.fontHead`)
- Appearance › Cards & design › Fonts: Text font (`themeOptions.fontBody`)
- Appearance › Cards & design › Text sizes: article page: Article headline (`themeOptions.fsTitle`)
- Appearance › Cards & design › Text sizes: article page: Summary under the headline (`themeOptions.fsDeck`)
- Appearance › Cards & design › Text sizes: article page: Subheadings inside the story (`themeOptions.fsSub`)
- Appearance › Cards & design › Text sizes: article page: Writer and date line (`themeOptions.fsMeta`)
- Appearance › Cards & design › Text sizes: article page: Tags (`themeOptions.fsTags`)
- Appearance › Cards & design › Text sizes: homepage and lists: Big headline (slider and lead story) (`themeOptions.fsLead`)
- Appearance › Cards & design › Text sizes: homepage and lists: Story card headlines (`themeOptions.fsCard`)
- Appearance › Cards & design › Text sizes: homepage and lists: Section titles (ताज़ा ख़बरें …) (`themeOptions.fsSection`)
- Appearance › Cards & design › Text sizes: homepage and lists: Sidebar headlines (`themeOptions.fsSide`)
- Advertisements › Ad slots › Header leaderboard: Slot on / off (`sidebarAdsConfig.headerSlot.enabled`)
- Advertisements › Ad slots › Sidebar top: Slot on / off (`sidebarAdsConfig.topSlot.enabled`)
- Advertisements › Ad slots › Sidebar middle: Slot on / off (`sidebarAdsConfig.sidebarMiddleSlot.enabled`)
- Advertisements › Ad slots › Sidebar sticky: Slot on / off (`sidebarAdsConfig.middleSlot.enabled`)
- Advertisements › Ad slots › In-content: Slot on / off (`sidebarAdsConfig.bottomSlot.enabled`)
- Advertisements › Ad slots › Article top: Slot on / off (`sidebarAdsConfig.articleTopSlot.enabled`)
- Advertisements › Ad slots › Article end: Slot on / off (`sidebarAdsConfig.articleEndSlot.enabled`)
- Advertisements › Ad slots › Sticky bottom bar: Slot on / off (`sidebarAdsConfig.stickySlot.enabled`)
- Advertisements › Ad slots › In-article 2: Slot on / off (`sidebarAdsConfig.articleMidSlot.enabled`)
- Advertisements › Ad slots › In-article 2: Show on (`sidebarAdsConfig.articleMidSlot.devices`)
- Advertisements › Ad slots › In-article 2: Source (`sidebarAdsConfig.articleMidSlot.adType`)
- Advertisements › Ad slots › In-article 2: AdSense ad unit ID (`sidebarAdsConfig.articleMidSlot.adSlotId`)
- Advertisements › Ad slots › In-article 2: Ad image (`sidebarAdsConfig.articleMidSlot.bannerUrl`)
- Advertisements › Ad slots › In-article 2: Phone image (optional) (`sidebarAdsConfig.articleMidSlot.bannerUrlMobile`)
- Advertisements › Ad slots › In-article 2: Click-through link (`sidebarAdsConfig.articleMidSlot.bannerLink`)
- Advertisements › Ad slots › In-article 2: Advertiser / alt text (`sidebarAdsConfig.articleMidSlot.altText`)
- Advertisements › Ad slots › Home top banner: Slot on / off (`sidebarAdsConfig.homeTopSlot.enabled`)
- Advertisements › Ad slots › Home top banner: Show on (`sidebarAdsConfig.homeTopSlot.devices`)
- Advertisements › Ad slots › Home top banner: Source (`sidebarAdsConfig.homeTopSlot.adType`)
- Advertisements › Ad slots › Home top banner: AdSense ad unit ID (`sidebarAdsConfig.homeTopSlot.adSlotId`)
- Advertisements › Ad slots › Home top banner: Ad image (`sidebarAdsConfig.homeTopSlot.bannerUrl`)
- Advertisements › Ad slots › Home top banner: Phone image (optional) (`sidebarAdsConfig.homeTopSlot.bannerUrlMobile`)
- Advertisements › Ad slots › Home top banner: Click-through link (`sidebarAdsConfig.homeTopSlot.bannerLink`)
- Advertisements › Ad slots › Home top banner: Advertiser / alt text (`sidebarAdsConfig.homeTopSlot.altText`)
- Advertisements › Ad slots › Between home sections: Slot on / off (`sidebarAdsConfig.homeSectionSlot.enabled`)
- Advertisements › Ad slots › Between home sections: Show on (`sidebarAdsConfig.homeSectionSlot.devices`)
- Advertisements › Ad slots › Between home sections: Source (`sidebarAdsConfig.homeSectionSlot.adType`)
- Advertisements › Ad slots › Between home sections: AdSense ad unit ID (`sidebarAdsConfig.homeSectionSlot.adSlotId`)
- Advertisements › Ad slots › Between home sections: Ad image (`sidebarAdsConfig.homeSectionSlot.bannerUrl`)
- Advertisements › Ad slots › Between home sections: Phone image (optional) (`sidebarAdsConfig.homeSectionSlot.bannerUrlMobile`)
- Advertisements › Ad slots › Between home sections: Click-through link (`sidebarAdsConfig.homeSectionSlot.bannerLink`)
- Advertisements › Ad slots › Between home sections: Advertiser / alt text (`sidebarAdsConfig.homeSectionSlot.altText`)
- Advertisements › Ad slots › Category list: Slot on / off (`sidebarAdsConfig.listSlot.enabled`)
- Advertisements › Ad slots › Category list: Show on (`sidebarAdsConfig.listSlot.devices`)
- Advertisements › Ad slots › Category list: Source (`sidebarAdsConfig.listSlot.adType`)
- Advertisements › Ad slots › Category list: AdSense ad unit ID (`sidebarAdsConfig.listSlot.adSlotId`)
- Advertisements › Ad slots › Category list: Ad image (`sidebarAdsConfig.listSlot.bannerUrl`)
- Advertisements › Ad slots › Category list: Phone image (optional) (`sidebarAdsConfig.listSlot.bannerUrlMobile`)
- Advertisements › Ad slots › Category list: Click-through link (`sidebarAdsConfig.listSlot.bannerLink`)
- Advertisements › Ad slots › Category list: Advertiser / alt text (`sidebarAdsConfig.listSlot.altText`)

Nothing in the chart is missing from the code.

## Every control

### Settings › General

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Branding | Site name (Hindi) | text | `headerFooter.siteTitleHindi` | settings | `src/utils/head.ts`, `src/utils/setup.ts` |
| 2 | Branding | Site name (English) *(new in inventory)* | text | `headerFooter.siteTitleEnglish` | settings | `src/utils/head.ts`, `src/utils/setup.ts` |
| 3 | Branding | Footer name | text | `headerFooter.footerBottomName` | settings | `src/components/site/SiteFooter.tsx` |
| 4 | Branding | Logo | image | `headerFooter.logoUrl` | settings | `src/App.tsx`, `src/components/site/Notices.tsx`, `src/components/site/SiteHeader.tsx` +6 |
| 5 | Branding | Favicon (browser tab icon) | image | `headerFooter.faviconUrl` | settings | `src/App.tsx`, `src/components/site/ArticleView.tsx`, `src/utils/settingsTransfer.ts` +1 |
| 6 | Branding | Phone logo (optional) | image | `headerFooter.mobileLogoUrl` | settings | `src/components/site/SiteHeader.tsx`, `src/utils/settingsTransfer.ts` |
| 7 | Branding | Footer logo (optional) | image | `headerFooter.footerLogoUrl` | settings | `src/components/site/SiteFooter.tsx`, `src/utils/settingsTransfer.ts` |
| 8 | Branding | Logo height on desktop (32–56 px) | number | `headerFooter.headerLogoHeight` | settings | `src/components/site/SiteHeader.tsx` |
| 9 | Branding | Tagline (optional) | text | `headerFooter.siteTagline` | settings | `src/components/site/SiteHeader.tsx` |
| 10 | Branding | Brand colour (+ preview) | colour | `headerFooter.primaryBrandColor` | settings | `src/App.tsx`, `src/utils/settingsTransfer.ts`, `src/utils/setup.ts` |
| 11 | Branding | About text in the footer | textarea | `headerFooter.footerAboutText` | settings | `src/components/LegalPolicyPageView.tsx`, `src/components/site/SiteFooter.tsx` |
| 12 | Branding | Show the e-paper link *(new in inventory)* | switch | `headerFooter.headerShowEPaper` | settings | `src/components/site/SiteHeader.tsx` |

### Settings › Contact & legal

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Contact | Public email | text | `headerFooter.contactEmail` | settings | `src/components/LegalPolicyPageView.tsx`, `src/components/site/SiteFooter.tsx`, `src/components/SubmitNewsPageView.tsx` +1 |
| 2 | Contact | Phone | text | `headerFooter.contactPhone` | settings | `src/components/LegalPolicyPageView.tsx`, `src/components/site/SiteFooter.tsx` |
| 3 | Contact | Postal address | textarea | `headerFooter.contactAddress` | settings | `src/components/LegalPolicyPageView.tsx`, `src/components/site/SiteFooter.tsx` |
| 4 | Contact | Registration number (RNI or other) | text | `headerFooter.rniNumber` | settings | `src/components/LegalPolicyPageView.tsx`, `src/components/site/SiteFooter.tsx` |
| 5 | Contact | Show the registration number *(new in inventory)* | switch | `headerFooter.showRniNumber` | settings | `src/components/LegalPolicyPageView.tsx`, `src/components/site/SiteFooter.tsx` |
| 6 | Contact | Technology partner name (optional) | text | `headerFooter.footerBrandingPartnerName` | settings | `src/components/site/SiteFooter.tsx` |
| 7 | Contact | Technology partner link | link | `headerFooter.footerBrandingPartnerUrl` | settings | `src/components/site/SiteFooter.tsx`, `src/utils/settingsTransfer.ts` |

### Settings › Social links

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Links | WhatsApp channel | link | `headerFooter.socialLinks.whatsappChannel` | settings | `src/components/site/ArticleView.tsx`, `src/components/site/BrandIcons.tsx`, `src/components/site/PhoneNav.tsx` +1 |
| 2 | Links | WhatsApp group *(new in inventory)* | link | `headerFooter.socialLinks.whatsappGroup` | settings | `src/components/site/ArticleView.tsx`, `src/components/site/BrandIcons.tsx`, `src/components/site/SiteHeader.tsx` |
| 3 | Links | Telegram | link | `headerFooter.socialLinks.telegramChannel` | settings | `src/components/site/ArticleView.tsx`, `src/components/site/BrandIcons.tsx`, `src/components/site/PhoneNav.tsx` +1 |
| 4 | Links | Facebook page | link | `headerFooter.socialLinks.facebook` | settings | `src/components/LiveFeedPageView.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/AuthorCard.tsx` +3 |
| 5 | Links | X (Twitter) | link | `headerFooter.socialLinks.twitter` | settings | `src/components/LiveFeedPageView.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/AuthorCard.tsx` +6 |
| 6 | Links | YouTube | link | `headerFooter.socialLinks.youtube` | settings | `src/components/LiveFeedPageView.tsx`, `src/components/site/AuthorCard.tsx`, `src/components/site/BrandIcons.tsx` +5 |
| 7 | Links | Instagram | link | `headerFooter.socialLinks.instagram` | settings | `src/components/LiveFeedPageView.tsx`, `src/components/site/AuthorCard.tsx`, `src/components/site/BrandIcons.tsx` +2 |
| 8 | Links | Google News | link | `headerFooter.socialLinks.googleNews` | settings | `src/components/site/ArticleView.tsx`, `src/components/site/BrandIcons.tsx`, `src/components/site/SiteHeader.tsx` |
| 9 | More links | More links (name, link, shown on / off; up to 8) *(new in inventory)* | list | `headerFooter.customSocialChannels` | settings | `src/components/site/SiteHeader.tsx` |

### Settings › Policy pages

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Policy (choose one, then write its text) | Editorial policy | textarea | `headerFooter.legalPolicies.editorialEthics` | settings | `src/utils/policies.ts` |
| 2 | Policy (choose one, then write its text) | Corrections policy | textarea | `headerFooter.legalPolicies.correctionPolicy` | settings | `src/utils/policies.ts` |
| 3 | Policy (choose one, then write its text) | Fact-checking policy | textarea | `headerFooter.legalPolicies.factCheckPolicy` | settings | `src/utils/policies.ts` |
| 4 | Policy (choose one, then write its text) | Privacy policy | textarea | `headerFooter.legalPolicies.privacyPolicy` | settings | `src/utils/policies.ts` |
| 5 | Policy (choose one, then write its text) | Terms of use | textarea | `headerFooter.legalPolicies.termsOfService` | settings | `src/utils/policies.ts` |
| 6 | Policy (choose one, then write its text) | Cookie policy | textarea | `headerFooter.legalPolicies.cookiePolicy` | settings | `src/App.tsx`, `src/utils/policies.ts` |
| 7 | Policy (choose one, then write its text) | Grievance redressal | textarea | `headerFooter.legalPolicies.grievanceRedressal` | settings | `src/utils/policies.ts` |
| 8 | Policy (choose one, then write its text) | Disclaimer | textarea | `headerFooter.legalPolicies.disclaimer` | settings | `src/components/LegalPolicyPageView.tsx`, `src/utils/head.ts`, `src/utils/policies.ts` +2 |
| 9 | Policy (choose one, then write its text) | DMCA / copyright | textarea | `headerFooter.legalPolicies.dmcaNotice` | settings | `src/utils/policies.ts` |
| 10 | Policy (choose one, then write its text) | Ownership and funding | textarea | `headerFooter.legalPolicies.ownershipFunding` | settings | `src/utils/policies.ts` |

### Settings › Notices

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Announcement bar | Show a thin bar above the header | switch | `themeOptions.annOn` | settings | `src/components/site/Notices.tsx`, `src/utils/settingsTransfer.ts` |
| 2 | Announcement bar | Text | text | `themeOptions.annText` | settings | `src/components/site/Notices.tsx` |
| 3 | Announcement bar | Link (optional) | text | `themeOptions.annLink` | settings | `src/components/site/Notices.tsx`, `src/utils/settingsTransfer.ts` |
| 4 | Announcement bar | Colour | choice: Brand colour / Dark / Yellow | `themeOptions.annColor` | settings | `src/components/site/Notices.tsx` |
| 5 | Announcement bar | Readers can close it (it comes back when the text changes) | switch | `themeOptions.annClose` | settings | `src/components/site/Notices.tsx` |
| 6 | Announcement bar | Homepage only | switch | `themeOptions.annHomeOnly` | settings | `src/components/site/Notices.tsx` |
| 7 | Cookie notice | Show a cookie notice until the reader accepts | switch | `themeOptions.cookieOn` | settings | `src/components/site/Notices.tsx` |
| 8 | Cookie notice | Text | text | `themeOptions.cookieText` | settings | `src/components/site/Notices.tsx` |
| 9 | Cookie notice | Position | choice: Full-width bar at the bottom / Small box, bottom left | `themeOptions.cookiePos` | settings | `src/components/site/Notices.tsx` |
| 10 | Maintenance mode | Readers see a “back soon” page; signed-in staff see the site as normal | switch | `themeOptions.maintOn` | settings | `src/App.tsx`, `server/seo.ts` |
| 11 | Maintenance mode | Message | text | `themeOptions.maintText` | settings | `src/components/site/Notices.tsx` |

### Appearance › Menus & categories

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Extra links | Extra links in the top menu (name and link; up to 8) *(new in inventory)* | list | `headerFooter.menuLinks` | settings | `src/components/site/SiteFooter.tsx`, `src/components/site/SiteHeader.tsx`, `src/utils/menuLinks.ts` |
| 2 | Extra links | Extra links in the footer (name and link; up to 8) *(new in inventory)* | list | `headerFooter.footerLinks` | settings | `src/components/site/SiteFooter.tsx` |
| 3 | Categories in the navigation (one row per category) | Order ↑ ↓ | order | `headerFooter.navCategoryOrder` | settings | `src/App.tsx` |
| 4 | Categories in the navigation (one row per category) | Label readers see | text | `headerFooter.customCategoryLabels.*` | settings | `src/App.tsx`, `src/utils/subcategories.ts` |
| 5 | Categories in the navigation (one row per category) | Description (up to 300 characters) | textarea | `headerFooter.categoryDescriptions.*` | settings | `src/App.tsx`, `src/components/site/HomeView.tsx`, `src/hooks/useDocumentHead.ts` +1 |
| 6 | Categories in the navigation (one row per category) | Shown on / off | switch | `headerFooter.disabledCategories` | settings | `src/App.tsx` |
| 7 | Trending tags | Trending tags (comma separated, up to 12) | text | `trendingTopics` | settings | `src/components/site/SiteHeader.tsx`, `src/utils/settingsTransfer.ts` |
| 8 | Category colour and header image | Category (picker) | choice | — | settings | picker only |
| 9 | Category colour and header image | Colour | colour | `headerFooter.categoryColors.*` | settings | `src/App.tsx`, `src/utils/settingsTransfer.ts` |
| 10 | Category colour and header image | Header image (wide 4:1 banner) | image | `headerFooter.categoryImages.*` | settings | `src/components/site/HomeView.tsx`, `src/utils/settingsTransfer.ts` |

### Appearance › Homepage

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Homepage blocks | Block order *(new in inventory)* | order | `themeOptions.homeOrder` | settings | `src/components/site/HomeView.tsx`, `src/utils/settingsTransfer.ts` |
| 2 | Homepage blocks | Block shown on / off (one per block) *(new in inventory)* | switch | `themeOptions.homeOn.*` | settings | `src/components/site/HomeView.tsx`, `src/utils/settingsTransfer.ts` |
| 3 | Homepage blocks | Block heading (one per block) *(new in inventory)* | text | `themeOptions.homeTitle.*` | settings | `src/components/site/HomeView.tsx`, `src/utils/settingsTransfer.ts` |
| 4 | Trending section | Show the trending section | switch | `trendingConfig.enabled` | settings | `src/components/site/HomeView.tsx`, `src/hooks/useNewsPortalData.ts`, `src/utils/settingsTransfer.ts` |
| 5 | Trending section | Style | choice | `trendingConfig.displayStyle` | settings | `src/utils/homeSections.ts` |
| 6 | Trending section | Number of stories (3–8) | number | `trendingConfig.itemCount` | settings | `src/utils/homeSections.ts` |
| 7 | Trending section | Heading | text | `trendingConfig.title` | settings | `src/components/site/HomeView.tsx`, `src/hooks/useNewsPortalData.ts`, `src/utils/settingsTransfer.ts` |
| 8 | Homepage popup | Show the popup | switch | `popupConfig.enabled` | settings | `src/components/site/HomeView.tsx`, `src/hooks/useNewsPortalData.ts`, `src/utils/settingsTransfer.ts` |
| 9 | Homepage popup | Type | choice | `popupConfig.type` | settings | `src/components/site/HomeView.tsx`, `src/hooks/useNewsPortalData.ts`, `src/utils/settingsTransfer.ts` |
| 10 | Homepage popup | How often | choice | `popupConfig.showFrequency` | settings | `src/components/site/ReaderTools.tsx`, `src/utils/readerTools.ts` |
| 11 | Homepage popup | Title | text | `popupConfig.title` | settings | `src/components/site/HomeView.tsx`, `src/hooks/useNewsPortalData.ts`, `src/utils/settingsTransfer.ts` |
| 12 | Homepage popup | Text | textarea | `popupConfig.description` | settings | `src/components/site/HomeView.tsx`, `src/hooks/useNewsPortalData.ts`, `src/utils/settingsTransfer.ts` |
| 13 | Homepage popup | Image (optional) | image | `popupConfig.imageUrl` | settings | `src/components/LiveFeedPageView.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/format.ts` +8 |
| 14 | Homepage popup | Button text | text | `popupConfig.ctaText` | settings | `src/components/site/ReaderTools.tsx`, `src/utils/readerTools.ts` |
| 15 | Homepage popup | Button link | link | `popupConfig.ctaLink` | settings | `src/components/site/ReaderTools.tsx`, `src/utils/readerTools.ts`, `src/utils/settingsTransfer.ts` |
| 16 | Homepage popup | Delay (seconds, 0–30) | number | `popupConfig.delaySeconds` | settings | `src/components/site/ReaderTools.tsx`, `src/utils/readerTools.ts` |
| 17 | Top slider | Stories in the slider (3–8) | number 3–8 | `themeOptions.sliderCount` | settings | `src/components/site/HomeView.tsx` |
| 18 | Top slider | Moves to the next story by itself | switch | `themeOptions.sliderAuto` | settings | `src/components/site/HomeView.tsx` |
| 19 | Top slider | Seconds per story (3–15) | number 3–15 | `themeOptions.sliderSeconds` | settings | `src/components/site/HomeView.tsx` |
| 20 | Top slider | Headlines in the “संक्षेप में” list (5–15) | number 5–15 | `themeOptions.briefCount` | settings | `src/components/site/HomeView.tsx` |
| 21 | Popup timing | Open the homepage popup after scrolling (% of the page) | number 0–90 | `themeOptions.popupScroll` | settings | `src/components/site/HomeView.tsx` |
| 22 | More | Category blocks (3–9) | number 3–9 | `themeOptions.categoryBlocks` | settings | `src/components/site/HomeView.tsx` |
| 23 | More | Stories added by each “और देखें” tap (3–12) | number 3–12 | `themeOptions.feedStep` | settings | `src/components/site/HomeView.tsx` |
| 24 | More | Stories on the homepage | choice: Any age / Last 7 days / Last 30 days / Last 90 days | `themeOptions.homeMaxAgeDays` | settings | `src/components/site/HomeView.tsx` |

### Appearance › Article page

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | What every story page shows | Label before the writer's name | text | `articleMetaSettings.bylineLabel` | settings | `src/components/site/ArticleView.tsx` |
| 2 | What every story page shows | Date format | choice | `articleMetaSettings.metaLanguage` | settings | `src/components/site/ArticleView.tsx` |
| 3 | Byline | Site name and logo (when the story has no writer) | switch | `articleMetaSettings.showPublisher` | settings | `src/components/site/ArticleView.tsx` |
| 4 | Byline | Writer photo | switch | `articleMetaSettings.showAuthorAvatar` | settings | `src/components/site/ArticleView.tsx` |
| 5 | Byline | Writer name | switch | `articleMetaSettings.showAuthorName` | settings | `src/components/site/ArticleView.tsx` |
| 6 | Byline | Writer role | switch | `articleMetaSettings.showAuthorRole` | settings | `src/components/site/ArticleView.tsx` |
| 7 | Date and stats line | Published date and time | switch | `articleMetaSettings.showPublishDate` | settings | `src/components/site/ArticleView.tsx` |
| 8 | Date and stats line | “Updated on” after 5+ minutes | switch | `articleMetaSettings.showUpdatedDate` | settings | `src/components/site/ArticleView.tsx` |
| 9 | Date and stats line | Place | switch | `articleMetaSettings.showLocationBadge` | settings | `src/components/site/ArticleView.tsx` |
| 10 | Date and stats line | Views | switch | `articleMetaSettings.showViewsCount` | settings | `src/components/site/ArticleView.tsx` |
| 11 | Reader tools | Text size A− / A+ | switch | `articleMetaSettings.showFontSizeControl` | settings | `src/components/site/ArticleView.tsx` |
| 12 | Reader tools | Print / PDF | switch | `articleMetaSettings.showPdfButton` | settings | `src/components/site/ArticleView.tsx` |
| 13 | Reader tools | सुनें (read aloud) | switch | `articleMetaSettings.showListenButton` | settings | `src/components/site/ArticleView.tsx` |
| 14 | Sharing and writer box | Share button | switch | `articleMetaSettings.showSocialIcons` | settings | `src/components/site/ArticleView.tsx` |
| 15 | Sharing and writer box | Phone “Share” button | switch | `articleMetaSettings.showNativeShare` | settings | `src/components/site/ArticleView.tsx` |
| 16 | Sharing and writer box | “Preferred source on Google” button *(new in inventory)* | switch | `articleMetaSettings.showPreferredSource` | settings | `src/components/site/ArticleView.tsx` |
| 17 | Sharing and writer box | About-the-writer box | switch | `articleMetaSettings.showAuthorBox` | settings | `src/components/site/ArticleView.tsx` |
| 18 | Share buttons to show | WhatsApp | switch | `articleMetaSettings.platforms.whatsapp` | settings | `src/components/site/ArticleView.tsx`, `src/components/site/BrandIcons.tsx`, `src/components/site/PhoneNav.tsx` +1 |
| 19 | Share buttons to show | Facebook | switch | `articleMetaSettings.platforms.facebook` | settings | `src/components/LiveFeedPageView.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/AuthorCard.tsx` +3 |
| 20 | Share buttons to show | X | switch | `articleMetaSettings.platforms.twitter` | settings | `src/components/LiveFeedPageView.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/AuthorCard.tsx` +6 |
| 21 | Share buttons to show | Telegram | switch | `articleMetaSettings.platforms.telegram` | settings | `src/components/site/ArticleView.tsx`, `src/components/site/BrandIcons.tsx`, `src/components/site/PhoneNav.tsx` +1 |
| 22 | Share buttons to show | LinkedIn | switch | `articleMetaSettings.platforms.linkedin` | settings | `src/components/site/ArticleView.tsx`, `src/components/site/AuthorCard.tsx` |
| 23 | Share buttons to show | Copy link | switch | `articleMetaSettings.platforms.copyLink` | settings | `src/components/site/ArticleView.tsx` |
| 24 | Byline and dates | Reading time (“3 मिनट में पढ़ें”) | switch | `themeOptions.readingTime` | settings | `src/components/site/ArticleView.tsx` |
| 25 | Byline and dates | Time format | choice: 8:03 pm / 20:03 | `themeOptions.clock` | settings | `src/components/site/ArticleView.tsx`, `src/components/site/SiteHeader.tsx` |
| 26 | Reading tools | Reading progress bar at the top | switch | `themeOptions.progressBar` | settings | `src/components/site/ArticleView.tsx` |
| 27 | Reading tools | Large first letter | switch | `themeOptions.dropCap` | settings | `src/index.css (data-kd-dropcap)` |
| 28 | Reading tools | Underline links in the story | switch | `themeOptions.linkUnderline` | settings | `src/index.css (data-kd-links)` |
| 29 | Reading tools | Table of contents in long stories | switch | `themeOptions.toc` | settings | `src/components/site/ArticleView.tsx` |
| 30 | Reading tools | Text width | choice: Narrow (easier to read) / Normal | `themeOptions.textWidth` | settings | `src/index.css (data-kd-width)` |
| 31 | Sharing | Email | switch | `themeOptions.shareEmail` | settings | `src/components/site/ArticleView.tsx` |
| 32 | Sharing | Pinterest | switch | `themeOptions.sharePinterest` | settings | `src/components/site/ArticleView.tsx` |
| 33 | Sharing | Reddit | switch | `themeOptions.shareReddit` | settings | `src/components/site/ArticleView.tsx` |
| 34 | Sharing | Floating share bar on the left | switch | `themeOptions.shareFloat` | settings | `src/index.css (data-kd-sharefloat)` |
| 35 | Photos and video | Tap a photo to open it full screen | switch | `themeOptions.galleryZoom` | settings | `src/components/site/ArticleView.tsx` |
| 36 | Photos and video | Play the story video on its own, muted | switch | `themeOptions.videoAutoplay` | settings | `src/components/site/ArticleView.tsx` |
| 37 | Photos and video | Keep a playing video in a small corner window while scrolling | switch | `themeOptions.videoFloat` | settings | `src/components/site/ArticleView.tsx` |
| 38 | Sponsored stories | Label on paid stories | text | `themeOptions.sponsoredLabel` | settings | `src/components/site/ArticleView.tsx` |
| 39 | After the story | Tags | switch | `themeOptions.articleTags` | settings | `src/components/site/ArticleView.tsx` |
| 40 | After the story | Follow box (WhatsApp channel, Google News, Telegram from Social links) | switch | `themeOptions.followBox` | settings | `src/components/site/ArticleView.tsx` |
| 41 | After the story | Newsletter signup | switch | `themeOptions.articleNewsletter` | settings | `src/components/site/ArticleView.tsx` |
| 42 | After the story | Previous / next story in the same category | switch | `themeOptions.nextPrev` | settings | `src/components/site/ArticleView.tsx` |
| 43 | After the story | Related stories (0 hides them) | number 0–8 | `themeOptions.relatedCount` | settings | `src/components/site/ArticleView.tsx` |
| 44 | After the story | Related stories heading | text | `themeOptions.relatedTitle` | settings | `src/components/site/ArticleView.tsx` |
| 45 | After the story | Related stories come from | choice: The same category / Stories sharing a tag first | `themeOptions.relatedFrom` | settings | `src/components/site/ArticleView.tsx` |

### Appearance › Daily widgets

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Poll | Show the poll *(new in inventory)* | switch | `sidebarWidgets.showOpinionPoll` | widgets | `src/utils/widgets.ts` |
| 2 | Poll | Question | text | `sidebarWidgets.pollQuestion` | widgets | `src/components/site/Widgets.tsx`, `src/utils/widgets.ts` |
| 3 | Poll | Options (A–D) | text | `sidebarWidgets.pollOptionA` | widgets | `src/utils/widgets.ts` |
| 4 | Gold and silver rates | Show the rates *(new in inventory)* | switch | `sidebarWidgets.showGoldRate` | widgets | `src/utils/widgets.ts` |
| 5 | Gold and silver rates | Gold 24K, ₹ per 10 g | number | `sidebarWidgets.goldRate24k` | widgets | `src/components/site/Widgets.tsx`, `src/utils/widgets.ts` |
| 6 | Gold and silver rates | Gold 22K | number | `sidebarWidgets.goldRate22k` | widgets | `src/components/site/Widgets.tsx` |
| 7 | Gold and silver rates | Gold 18K | number | `sidebarWidgets.goldRate18k` | widgets | `src/components/site/Widgets.tsx` |
| 8 | Gold and silver rates | Silver, ₹ per kg | number | `sidebarWidgets.silverRate1kg` | widgets | `src/components/site/Widgets.tsx` |
| 9 | Gold and silver rates | City | text | `sidebarWidgets.goldRateCity` | widgets | `src/components/site/Widgets.tsx` |
| 10 | Gold and silver rates | Source | text | `sidebarWidgets.goldRateSource` | widgets | `src/components/site/Widgets.tsx` |
| 11 | Gold and silver rates | Rates date | date | `sidebarWidgets.goldRateUpdateDate` | widgets | `src/components/site/Widgets.tsx`, `src/utils/widgets.ts` |
| 12 | Rashifal | Show Rashifal *(new in inventory)* | switch | `sidebarWidgets.showRashifal` | widgets | `src/utils/widgets.ts` |
| 13 | Rashifal | Rashifal for date | date | `sidebarWidgets.rashifalDate` | widgets | `src/components/site/Widgets.tsx`, `src/utils/widgets.ts` |
| 14 | Rashifal | Text for each of the 12 rashis | textarea | `sidebarWidgets.customRashifalList` | widgets | `src/components/site/Widgets.tsx`, `src/utils/widgets.ts` |

### Appearance › Header

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Top strip (desktop) | Date and time strip | switch | `themeOptions.showDate` | settings | `src/index.css (data-kd-date)` |
| 2 | Top strip (desktop) | Date format *(new in inventory)* | choice: मंगलवार, 8 दिसंबर 2026 / 8 दिसंबर 2026 / 08/12/2026 / Tuesday, 8 December 2026 | `themeOptions.dateStyle` | settings | `src/components/site/SiteHeader.tsx` |
| 3 | Top strip (desktop) | Current time (India time, updates by itself) *(new in inventory)* | switch | `themeOptions.showTime` | settings | `src/components/site/SiteHeader.tsx` |
| 4 | Top strip (desktop) | Time format *(new in inventory)* | choice: 8:03 pm / 20:03 / 8:03:15 pm (with seconds) | `themeOptions.topClock` | settings | `src/components/site/SiteHeader.tsx` |
| 5 | Top strip (desktop) | Social icons (from Social links) | switch | `themeOptions.headerSocial` | settings | `src/index.css (data-kd-hsocial)` |
| 6 | Top strip (desktop) | Social icon size (top strip and footer) *(new in inventory)* | choice: Small / Medium / Large | `themeOptions.socialSize` | settings | `src/index.css (data-kd-soc)` |
| 7 | Other editions (desktop top strip) | Edition 1 name | text | `themeOptions.ed1Name` | settings | `src/components/site/SiteHeader.tsx` |
| 8 | Other editions (desktop top strip) | Edition 1 link | text | `themeOptions.ed1Url` | settings | `src/components/site/SiteHeader.tsx`, `src/utils/settingsTransfer.ts` |
| 9 | Other editions (desktop top strip) | Edition 2 name | text | `themeOptions.ed2Name` | settings | `src/components/site/SiteHeader.tsx` |
| 10 | Other editions (desktop top strip) | Edition 2 link | text | `themeOptions.ed2Url` | settings | `src/components/site/SiteHeader.tsx`, `src/utils/settingsTransfer.ts` |
| 11 | Search | Search button and box | switch | `themeOptions.showSearch` | settings | `src/index.css (data-kd-search)` |
| 12 | Search | Matching headlines appear under the box while typing | switch | `themeOptions.searchSuggest` | settings | `src/components/site/SiteHeader.tsx` |
| 13 | Category bar | Stays at the top while scrolling (desktop) | switch | `themeOptions.stickyNav` | settings | `src/App.tsx` |
| 14 | Category bar | Smart sticky: hides while scrolling down, comes back when scrolling up | switch | `themeOptions.smartSticky` | settings | `src/App.tsx` |
| 15 | Tickers | Breaking / latest headline ticker | switch | `themeOptions.breakingTicker` | settings | `src/components/site/SiteHeader.tsx` |
| 16 | Tickers | Trending ticker | switch | `themeOptions.trendingTicker` | settings | `src/components/site/SiteHeader.tsx` |
| 17 | Tickers | Latest ticker label | text | `themeOptions.latestLabel` | settings | `src/components/site/SiteHeader.tsx` |
| 18 | Tickers | Trending ticker label | text | `themeOptions.trendingLabel` | settings | `src/components/site/SiteHeader.tsx` |
| 19 | Tickers | Breaking label | text | `themeOptions.breakingLabel` | settings | `src/App.tsx`, `src/components/site/SiteHeader.tsx` |
| 20 | Tickers | Breaking tag ends after | choice: Never (staff untick it) / 2 hours / 6 hours / 12 hours / 24 hours | `themeOptions.breakingHours` | settings | `src/App.tsx` |
| 21 | Tickers | Ticker speed | choice: Slow / Normal / Fast | `themeOptions.tickerSpeed` | settings | `src/components/site/SiteHeader.tsx` |
| 22 | Phones | Bottom menu bar on phones | switch | `themeOptions.phoneBottomBar` | settings | `src/index.css (data-kd-bnav)` |
| 23 | Phones | “Newsroom sign in” link in the phone menu | switch | `themeOptions.staffLink` | settings | `src/components/site/SiteHeader.tsx` |

### Appearance › Sidebar

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Layout | Sidebar position (desktop) | choice: Right / Left | `themeOptions.sidebarSide` | settings | `src/index.css (data-kd-side)` |
| 2 | Layout | Sidebar follows the page while scrolling (no empty column) | switch | `themeOptions.stickySidebar` | settings | `src/index.css (data-kd-sidesticky)` |
| 3 | Latest | “ताज़ा ख़बरें” list | switch | `themeOptions.sideLatest` | settings | `src/components/site/HomeView.tsx` |
| 4 | Latest | Number of stories (5–10) | number 5–10 | `themeOptions.sideLatestCount` | settings | `src/components/site/HomeView.tsx` |
| 5 | Latest | Heading | text | `themeOptions.sideLatestTitle` | settings | `src/components/site/HomeView.tsx` |
| 6 | Most read | “सबसे ज़्यादा पढ़ी गईं” list | switch | `themeOptions.sideMostRead` | settings | `src/components/site/HomeView.tsx` |
| 7 | Most read | Counted over | choice: Last 24 hours / Last 7 days / Last 30 days | `themeOptions.mostReadDays` | settings | `src/components/site/HomeView.tsx` |
| 8 | Most read | Heading | text | `themeOptions.sideMostReadTitle` | settings | `src/components/site/HomeView.tsx` |

### Appearance › Category & search pages

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Category and search pages | Layout | choice: Grid of cards / List (photo beside the headline) | `themeOptions.listLayout` | settings | `src/components/site/HomeView.tsx` |
| 2 | Category and search pages | Grid columns on desktop | choice: 2 / 3 / 4 | `themeOptions.listColumns` | settings | `src/components/site/HomeView.tsx` |
| 3 | Category and search pages | Stories per page | choice: 12 / 18 / 20 / 24 / 30 | `themeOptions.pageSize` | settings | `src/components/ArchivePageView.tsx`, `src/components/ListingPageView.tsx`, `src/components/site/HomeView.tsx` +5 |
| 4 | Category and search pages | Big lead story on page 1 | switch | `themeOptions.listLead` | settings | `src/components/site/HomeView.tsx` |
| 5 | Category and search pages | Summary under the headline | switch | `themeOptions.listSummary` | settings | `src/components/site/HomeView.tsx` |
| 6 | Category and search pages | Summary length in words (10–60) | number 10–60 | `themeOptions.summaryWords` | settings | `src/components/site/HomeView.tsx`, `src/components/site/StoryCard.tsx` |
| 7 | Category and search pages | Show summaries on phones | switch | `themeOptions.summaryOnPhones` | settings | `src/index.css (data-kd-sumphone)` |
| 8 | Category and search pages | Breadcrumb (होम › श्रेणी) on category and story pages | switch | `themeOptions.breadcrumbs` | settings | `src/index.css (data-kd-crumbs)` |

### Appearance › Cards & design

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Story cards | Category label above the headline | switch | `themeOptions.cardCategory` | settings | `src/index.css (data-kd-kicker)` |
| 2 | Story cards | Time (“2 घंटे पहले”) | switch | `themeOptions.cardTime` | settings | `src/index.css (data-kd-cardtime)` |
| 3 | Story cards | “वीडियो” badge on stories with a video | switch | `themeOptions.cardVideoBadge` | settings | `src/index.css (data-kd-badge)` |
| 4 | Story cards | Photo shape | choice: 16:9 (wide) / 4:3 | `themeOptions.cardRatio` | settings | `src/index.css (--kd-card-ratio)` |
| 5 | Story cards | Rounded corners on cards and photos | switch | `themeOptions.roundCorners` | settings | `src/index.css (data-kd-round)` |
| 6 | Page | Page width (desktop) | choice: 1200 px / 1280 px / 1360 px | `themeOptions.pageWidth` | settings | `src/index.css (--kd-container)` |
| 7 | Page | Section heading style | choice: Line above / Coloured box / Short underline | `themeOptions.headingStyle` | settings | `src/index.css (data-kd-heading)` |
| 8 | Text | Story text size | choice: 16 px / 17 px / 18 px / 19 px / 20 px / 21 px / 22 px | `themeOptions.bodySize` | settings | `src/index.css (--kd-fs-prose)` |
| 9 | Text | Headline size | choice: Small / Medium / Large | `themeOptions.headlineSize` | settings | `src/index.css (data-kd-headline)` |
| 10 | Fonts | Headline font *(new in inventory)* | choice: Noto Sans (default) / Mukta / Hind / Baloo 2 (rounded) / Poppins | `themeOptions.fontHead` | settings | `src/App.tsx` |
| 11 | Fonts | Text font *(new in inventory)* | choice: Noto Sans (default) / Mukta / Hind / Baloo 2 (rounded) / Poppins | `themeOptions.fontBody` | settings | `src/App.tsx` |
| 12 | Text sizes: article page | Article headline *(new in inventory)* | choice: Theme default / 24 px / 26 px / 28 px / 30 px / 32 px / 34 px / 36 px / 38 px / 40 px / 42 px / 44 px | `themeOptions.fsTitle` | settings | `src/index.css (--kd-fstitle)` |
| 13 | Text sizes: article page | Summary under the headline *(new in inventory)* | choice: Theme default / 15 px / 16 px / 17 px / 18 px / 19 px / 20 px / 21 px / 22 px | `themeOptions.fsDeck` | settings | `src/index.css (--kd-fsdeck)` |
| 14 | Text sizes: article page | Subheadings inside the story *(new in inventory)* | choice: Theme default / 18 px / 20 px / 22 px / 24 px / 26 px / 28 px / 30 px | `themeOptions.fsSub` | settings | `src/index.css (--kd-fssub)` |
| 15 | Text sizes: article page | Writer and date line *(new in inventory)* | choice: Theme default / 12 px / 13 px / 14 px / 15 px / 16 px | `themeOptions.fsMeta` | settings | `src/index.css (--kd-fsmeta)` |
| 16 | Text sizes: article page | Tags *(new in inventory)* | choice: Theme default / 12 px / 13 px / 14 px / 15 px / 16 px | `themeOptions.fsTags` | settings | `src/index.css (--kd-fstags)` |
| 17 | Text sizes: homepage and lists | Big headline (slider and lead story) *(new in inventory)* | choice: Theme default / 20 px / 22 px / 24 px / 26 px / 28 px / 30 px / 32 px / 34 px / 36 px / 38 px / 40 px | `themeOptions.fsLead` | settings | `src/index.css (--kd-fslead)` |
| 18 | Text sizes: homepage and lists | Story card headlines *(new in inventory)* | choice: Theme default / 14 px / 15 px / 16 px / 17 px / 18 px / 19 px / 20 px / 21 px / 22 px | `themeOptions.fsCard` | settings | `src/index.css (--kd-fscard)` |
| 19 | Text sizes: homepage and lists | Section titles (ताज़ा ख़बरें …) *(new in inventory)* | choice: Theme default / 18 px / 20 px / 22 px / 24 px / 26 px / 28 px / 30 px | `themeOptions.fsSection` | settings | `src/index.css (--kd-fssection)` |
| 20 | Text sizes: homepage and lists | Sidebar headlines *(new in inventory)* | choice: Theme default / 14 px / 15 px / 16 px / 17 px / 18 px / 19 px / 20 px | `themeOptions.fsSide` | settings | `src/index.css (--kd-fsside)` |

### Appearance › Footer

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | About | About heading | text | `themeOptions.footerAboutHeading` | settings | `src/components/site/SiteFooter.tsx` |
| 2 | Columns | Category links | switch | `themeOptions.footerCategories` | settings | `src/components/site/SiteFooter.tsx` |
| 3 | Columns | Newsletter signup | switch | `themeOptions.footerNewsletter` | settings | `src/components/site/SiteFooter.tsx` |
| 4 | Columns | Social icons | switch | `themeOptions.footerSocial` | settings | `src/components/site/SiteFooter.tsx` |
| 5 | Columns | Centre the bottom line | switch | `themeOptions.footerCentered` | settings | `src/index.css (data-kd-fcenter)` |
| 6 | Bottom line | Text after “© year” | text | `themeOptions.copyright` | settings | `src/components/site/SiteFooter.tsx` |
| 7 | Back to top | Back-to-top button on desktop | switch | `themeOptions.backToTop` | settings | `src/index.css (data-kd-top)` |
| 8 | Back to top | Back-to-top button on phones | switch | `themeOptions.backToTopPhones` | settings | `src/index.css (data-kd-top)` |

### Inbox › Reader features

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Reader features | Readers can send news (“ख़बर भेजें” page and links) | switch | `themeOptions.submitOn` | settings | `src/components/SubmitNewsPageView.tsx` |
| 2 | Reader features | Message form on the contact page | switch | `themeOptions.contactForm` | settings | `src/components/LegalPolicyPageView.tsx` |
| 3 | Writers | Writer pages and the team page | switch | `themeOptions.writerPages` | settings | `src/App.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/SiteFooter.tsx` +1 |
| 4 | Writers | Social links on writer pages | switch | `themeOptions.writerLinks` | settings | `src/App.tsx`, `src/components/ListingPageView.tsx` |
| 5 | Page not found (404) | Search box | switch | `themeOptions.nfSearch` | settings | `src/components/NotFoundView.tsx` |
| 6 | Page not found (404) | Heading | text | `themeOptions.nfTitle` | settings | `src/components/NotFoundView.tsx` |
| 7 | Page not found (404) | Text | text | `themeOptions.nfText` | settings | `src/components/NotFoundView.tsx` |

### Media › E-paper

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Each edition | Date | date | `epaperSettings.editionsList.*.date` | epaper | `src/components/EPaperPageView.tsx` |
| 2 | Each edition | Edition name | text | `epaperSettings.editionsList.*.name` | epaper | `src/components/EPaperPageView.tsx` |
| 3 | Each edition | Edition code | choice | `epaperSettings.editionsList.*.code` | epaper | `src/components/EPaperPageView.tsx` |
| 4 | Each edition | PDF (up to 40 MB) | file | `epaperSettings.editionsList.*.pdfUrl` | epaper | `src/components/EPaperPageView.tsx` |

### Media › Upload settings

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Photo uploads | Compression | choice: Light files (smaller, a little softer) / Normal / High quality (larger files) | `themeOptions.imgQuality` | settings | `src/utils/imageUpload.ts` |
| 2 | Photo uploads | Largest photo width | choice: 1200 px / 1600 px / 2000 px | `themeOptions.imgMaxWidth` | settings | `src/utils/imageUpload.ts` |
| 3 | Logo watermark | Put the logo on newly uploaded photos | switch | `themeOptions.wmOn` | settings | `src/utils/imageUpload.ts` |
| 4 | Logo watermark | Corner | choice: Bottom right / Bottom left / Top right / Top left | `themeOptions.wmPos` | settings | `src/utils/imageUpload.ts` |
| 5 | Logo watermark | Logo width (% of the photo, 8–30) | number 8–30 | `themeOptions.wmSize` | settings | `src/utils/imageUpload.ts` |

### Advertisements › Ad slots

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Header leaderboard | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.headerSlot.enabled` | ads | `src/App.tsx` |
| 2 | Header leaderboard | Show on | choice | `sidebarAdsConfig.headerSlot.devices` | ads | `src/App.tsx` |
| 3 | Header leaderboard | Source | choice | `sidebarAdsConfig.headerSlot.adType` | ads | `src/App.tsx` |
| 4 | Header leaderboard | AdSense ad unit ID | text | `sidebarAdsConfig.headerSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 5 | Header leaderboard | Ad image | image | `sidebarAdsConfig.headerSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 6 | Header leaderboard | Phone image (optional) | image | `sidebarAdsConfig.headerSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 7 | Header leaderboard | Click-through link | link | `sidebarAdsConfig.headerSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 8 | Header leaderboard | Advertiser / alt text | text | `sidebarAdsConfig.headerSlot.altText` | ads | `src/App.tsx` |
| 9 | Sidebar top | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.topSlot.enabled` | ads | `src/components/EPaperPageView.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 10 | Sidebar top | Show on | choice | `sidebarAdsConfig.topSlot.devices` | ads | `src/components/EPaperPageView.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 11 | Sidebar top | Source | choice | `sidebarAdsConfig.topSlot.adType` | ads | `src/components/EPaperPageView.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 12 | Sidebar top | AdSense ad unit ID | text | `sidebarAdsConfig.topSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 13 | Sidebar top | Ad image | image | `sidebarAdsConfig.topSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 14 | Sidebar top | Phone image (optional) | image | `sidebarAdsConfig.topSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 15 | Sidebar top | Click-through link | link | `sidebarAdsConfig.topSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 16 | Sidebar top | Advertiser / alt text | text | `sidebarAdsConfig.topSlot.altText` | ads | `src/components/EPaperPageView.tsx`, `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 17 | Sidebar middle | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.sidebarMiddleSlot.enabled` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 18 | Sidebar middle | Show on | choice | `sidebarAdsConfig.sidebarMiddleSlot.devices` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 19 | Sidebar middle | Source | choice | `sidebarAdsConfig.sidebarMiddleSlot.adType` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 20 | Sidebar middle | AdSense ad unit ID | text | `sidebarAdsConfig.sidebarMiddleSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 21 | Sidebar middle | Ad image | image | `sidebarAdsConfig.sidebarMiddleSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 22 | Sidebar middle | Phone image (optional) | image | `sidebarAdsConfig.sidebarMiddleSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 23 | Sidebar middle | Click-through link | link | `sidebarAdsConfig.sidebarMiddleSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 24 | Sidebar middle | Advertiser / alt text | text | `sidebarAdsConfig.sidebarMiddleSlot.altText` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 25 | Sidebar sticky | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.middleSlot.enabled` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 26 | Sidebar sticky | Show on | choice | `sidebarAdsConfig.middleSlot.devices` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 27 | Sidebar sticky | Source | choice | `sidebarAdsConfig.middleSlot.adType` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 28 | Sidebar sticky | AdSense ad unit ID | text | `sidebarAdsConfig.middleSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 29 | Sidebar sticky | Ad image | image | `sidebarAdsConfig.middleSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 30 | Sidebar sticky | Phone image (optional) | image | `sidebarAdsConfig.middleSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 31 | Sidebar sticky | Click-through link | link | `sidebarAdsConfig.middleSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 32 | Sidebar sticky | Advertiser / alt text | text | `sidebarAdsConfig.middleSlot.altText` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 33 | In-content | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.bottomSlot.enabled` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 34 | In-content | Show on | choice | `sidebarAdsConfig.bottomSlot.devices` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 35 | In-content | Source | choice | `sidebarAdsConfig.bottomSlot.adType` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 36 | In-content | AdSense ad unit ID | text | `sidebarAdsConfig.bottomSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 37 | In-content | Ad image | image | `sidebarAdsConfig.bottomSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 38 | In-content | Phone image (optional) | image | `sidebarAdsConfig.bottomSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 39 | In-content | Click-through link | link | `sidebarAdsConfig.bottomSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 40 | In-content | Advertiser / alt text | text | `sidebarAdsConfig.bottomSlot.altText` | ads | `src/components/site/ArticleView.tsx`, `src/components/site/HomeView.tsx` |
| 41 | Article top | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.articleTopSlot.enabled` | ads | `src/components/site/ArticleView.tsx` |
| 42 | Article top | Show on | choice | `sidebarAdsConfig.articleTopSlot.devices` | ads | `src/components/site/ArticleView.tsx` |
| 43 | Article top | Source | choice | `sidebarAdsConfig.articleTopSlot.adType` | ads | `src/components/site/ArticleView.tsx` |
| 44 | Article top | AdSense ad unit ID | text | `sidebarAdsConfig.articleTopSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 45 | Article top | Ad image | image | `sidebarAdsConfig.articleTopSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 46 | Article top | Phone image (optional) | image | `sidebarAdsConfig.articleTopSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 47 | Article top | Click-through link | link | `sidebarAdsConfig.articleTopSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 48 | Article top | Advertiser / alt text | text | `sidebarAdsConfig.articleTopSlot.altText` | ads | `src/components/site/ArticleView.tsx` |
| 49 | Article end | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.articleEndSlot.enabled` | ads | `src/components/site/ArticleView.tsx` |
| 50 | Article end | Show on | choice | `sidebarAdsConfig.articleEndSlot.devices` | ads | `src/components/site/ArticleView.tsx` |
| 51 | Article end | Source | choice | `sidebarAdsConfig.articleEndSlot.adType` | ads | `src/components/site/ArticleView.tsx` |
| 52 | Article end | AdSense ad unit ID | text | `sidebarAdsConfig.articleEndSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 53 | Article end | Ad image | image | `sidebarAdsConfig.articleEndSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 54 | Article end | Phone image (optional) | image | `sidebarAdsConfig.articleEndSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 55 | Article end | Click-through link | link | `sidebarAdsConfig.articleEndSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 56 | Article end | Advertiser / alt text | text | `sidebarAdsConfig.articleEndSlot.altText` | ads | `src/components/site/ArticleView.tsx` |
| 57 | Sticky bottom bar | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.stickySlot.enabled` | ads | `src/App.tsx` |
| 58 | Sticky bottom bar | Show on | choice | `sidebarAdsConfig.stickySlot.devices` | ads | `src/App.tsx` |
| 59 | Sticky bottom bar | Source | choice | `sidebarAdsConfig.stickySlot.adType` | ads | `src/App.tsx` |
| 60 | Sticky bottom bar | AdSense ad unit ID | text | `sidebarAdsConfig.stickySlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 61 | Sticky bottom bar | Ad image | image | `sidebarAdsConfig.stickySlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 62 | Sticky bottom bar | Phone image (optional) | image | `sidebarAdsConfig.stickySlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 63 | Sticky bottom bar | Click-through link | link | `sidebarAdsConfig.stickySlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 64 | Sticky bottom bar | Advertiser / alt text | text | `sidebarAdsConfig.stickySlot.altText` | ads | `src/App.tsx` |
| 65 | In-article 2 | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.articleMidSlot.enabled` | ads | `src/components/site/ArticleView.tsx` |
| 66 | In-article 2 | Show on *(new in inventory)* | choice | `sidebarAdsConfig.articleMidSlot.devices` | ads | `src/components/site/ArticleView.tsx` |
| 67 | In-article 2 | Source *(new in inventory)* | choice | `sidebarAdsConfig.articleMidSlot.adType` | ads | `src/components/site/ArticleView.tsx` |
| 68 | In-article 2 | AdSense ad unit ID *(new in inventory)* | text | `sidebarAdsConfig.articleMidSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 69 | In-article 2 | Ad image *(new in inventory)* | image | `sidebarAdsConfig.articleMidSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 70 | In-article 2 | Phone image (optional) *(new in inventory)* | image | `sidebarAdsConfig.articleMidSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 71 | In-article 2 | Click-through link *(new in inventory)* | link | `sidebarAdsConfig.articleMidSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 72 | In-article 2 | Advertiser / alt text *(new in inventory)* | text | `sidebarAdsConfig.articleMidSlot.altText` | ads | `src/components/site/ArticleView.tsx` |
| 73 | Home top banner | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.homeTopSlot.enabled` | ads | `src/components/site/HomeView.tsx` |
| 74 | Home top banner | Show on *(new in inventory)* | choice | `sidebarAdsConfig.homeTopSlot.devices` | ads | `src/components/site/HomeView.tsx` |
| 75 | Home top banner | Source *(new in inventory)* | choice | `sidebarAdsConfig.homeTopSlot.adType` | ads | `src/components/site/HomeView.tsx` |
| 76 | Home top banner | AdSense ad unit ID *(new in inventory)* | text | `sidebarAdsConfig.homeTopSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 77 | Home top banner | Ad image *(new in inventory)* | image | `sidebarAdsConfig.homeTopSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 78 | Home top banner | Phone image (optional) *(new in inventory)* | image | `sidebarAdsConfig.homeTopSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 79 | Home top banner | Click-through link *(new in inventory)* | link | `sidebarAdsConfig.homeTopSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 80 | Home top banner | Advertiser / alt text *(new in inventory)* | text | `sidebarAdsConfig.homeTopSlot.altText` | ads | `src/components/site/HomeView.tsx` |
| 81 | Between home sections | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.homeSectionSlot.enabled` | ads | `src/components/site/HomeView.tsx` |
| 82 | Between home sections | Show on *(new in inventory)* | choice | `sidebarAdsConfig.homeSectionSlot.devices` | ads | `src/components/site/HomeView.tsx` |
| 83 | Between home sections | Source *(new in inventory)* | choice | `sidebarAdsConfig.homeSectionSlot.adType` | ads | `src/components/site/HomeView.tsx` |
| 84 | Between home sections | AdSense ad unit ID *(new in inventory)* | text | `sidebarAdsConfig.homeSectionSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 85 | Between home sections | Ad image *(new in inventory)* | image | `sidebarAdsConfig.homeSectionSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 86 | Between home sections | Phone image (optional) *(new in inventory)* | image | `sidebarAdsConfig.homeSectionSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 87 | Between home sections | Click-through link *(new in inventory)* | link | `sidebarAdsConfig.homeSectionSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 88 | Between home sections | Advertiser / alt text *(new in inventory)* | text | `sidebarAdsConfig.homeSectionSlot.altText` | ads | `src/components/site/HomeView.tsx` |
| 89 | Category list | Slot on / off *(new in inventory)* | switch | `sidebarAdsConfig.listSlot.enabled` | ads | `src/components/site/HomeView.tsx` |
| 90 | Category list | Show on *(new in inventory)* | choice | `sidebarAdsConfig.listSlot.devices` | ads | `src/components/site/HomeView.tsx` |
| 91 | Category list | Source *(new in inventory)* | choice | `sidebarAdsConfig.listSlot.adType` | ads | `src/components/site/HomeView.tsx` |
| 92 | Category list | AdSense ad unit ID *(new in inventory)* | text | `sidebarAdsConfig.listSlot.adSlotId` | ads | `src/components/site/AdPlacement.tsx` |
| 93 | Category list | Ad image *(new in inventory)* | image | `sidebarAdsConfig.listSlot.bannerUrl` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 94 | Category list | Phone image (optional) *(new in inventory)* | image | `sidebarAdsConfig.listSlot.bannerUrlMobile` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 95 | Category list | Click-through link *(new in inventory)* | link | `sidebarAdsConfig.listSlot.bannerLink` | ads | `src/components/site/AdPlacement.tsx`, `src/utils/settingsTransfer.ts` |
| 96 | Category list | Advertiser / alt text *(new in inventory)* | text | `sidebarAdsConfig.listSlot.altText` | ads | `src/components/site/HomeView.tsx` |

### Advertisements › Ads extras

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Ads extras | Label above every ad | text | `themeOptions.adLabel` | settings | `src/App.tsx` |
| 2 | Ads extras | In-story ad comes after paragraph (2–6) | number 2–6 | `themeOptions.adPara` | settings | `src/components/site/ArticleView.tsx` |
| 3 | Ads extras | Hide ad slots from signed-in staff | switch | `themeOptions.adHideStaff` | settings | `src/App.tsx` |

### SEO › SEO & feeds settings

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Search and sharing | Homepage title | text | `themeOptions.seoHomeTitle` | settings | `src/utils/head.ts` |
| 2 | Search and sharing | Homepage description | text | `themeOptions.seoHomeDesc` | settings | `src/utils/head.ts` |
| 3 | Search and sharing | Title separator | choice: ख़बर \| साइट / ख़बर - साइट / ख़बर — साइट / ख़बर · साइट | `themeOptions.seoSep` | settings | `src/utils/head.ts` |
| 4 | Search and sharing | Default share image | text | `themeOptions.seoShareImg` | settings | `src/utils/head.ts`, `src/utils/settingsTransfer.ts` |
| 5 | Search and sharing | X (Twitter) handle | text | `themeOptions.seoX` | settings | `src/utils/head.ts` |
| 6 | Search and sharing | Facebook App ID | text | `themeOptions.seoFbApp` | settings | `src/utils/head.ts` |
| 7 | Search and sharing | Google News publication name | text | `themeOptions.seoNewsName` | settings | `server/seo.ts` |
| 8 | Search and sharing | Hide the whole site from Google | switch | `themeOptions.seoHide` | settings | `src/utils/head.ts`, `server/seo.ts` |
| 9 | Feeds and sitemap | Stories in the RSS feed | choice: 20 / 50 / 100 | `themeOptions.rssCount` | settings | `server/seo.ts` |
| 10 | Feeds and sitemap | Category pages in the sitemap | switch | `themeOptions.sitemapCats` | settings | `server/seo.ts` |

### Google › Services

| # | Group | Setting | Control | Stored at | Save | Used by |
|---|---|---|---|---|---|---|
| 1 | Measure visitors | Google Analytics 4 measurement ID | text | `googleServices.googleAnalyticsId` | google | `src/utils/settingsTransfer.ts`, `src/utils/useGoogleServices.ts` |
| 2 | Measure visitors | Google Tag Manager container ID | text | `googleServices.googleTagManagerId` | google | `src/utils/settingsTransfer.ts`, `src/utils/useGoogleServices.ts` |
| 3 | Search engines | Google Search Console verification | text | `googleServices.searchConsoleVerification` | google | `src/utils/settingsTransfer.ts`, `server/seo.ts` |
| 4 | Search engines | Bing Webmaster Tools verification | text | `googleServices.bingVerification` | google | `src/utils/settingsTransfer.ts`, `server/seo.ts` |
| 5 | Google AdSense | AdSense publisher ID | text | `googleServices.adsenseClientId` | google | `src/App.tsx`, `src/components/EPaperPageView.tsx`, `src/components/site/ArticleView.tsx` +4 |
| 6 | Google AdSense | Other ads.txt lines | textarea | `googleServices.adsTxtExtra` | google | `server/seo.ts` |
