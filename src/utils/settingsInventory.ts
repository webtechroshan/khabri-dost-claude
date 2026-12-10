/**
 * Every control in the newsroom that changes the public site, with where it is stored.
 * Theme options come from THEME_FIELDS; the rest are listed here. tests/unit/settings-inventory.test.ts
 * checks each one against the screen that shows it, and scripts/settings-inventory.mts writes
 * docs/ADMIN_SETTINGS_271_FIELD_INVENTORY.md from it.
 */
import { THEME_FIELDS, type ThemeTab } from './themeOptions';

/** Which Save button writes it. */
export type SaveGroup = 'settings' | 'ads' | 'google' | 'widgets' | 'epaper';
export interface InventoryItem {
  menu: string;
  page: string;
  group: string;
  label: string;
  /** Path inside settings/portal_config (`*` = one entry per category, slot, block or edition). */
  path: string;
  save: SaveGroup;
  /** Screen source file that renders the control. */
  file: string;
  kind: string;
  /** Not in the 7 December 2026 flow chart (docs/settings-flow-reference.html). */
  extra?: boolean;
}

const SET = 'src/components/newsroom/SettingsScreen.tsx';
const TF = 'src/components/newsroom/ThemeFields.tsx';
const THEME_PAGE: Record<ThemeTab, [string, string]> = {
  notices: ['Settings', 'Notices'],
  homepage: ['Appearance', 'Homepage'],
  header: ['Appearance', 'Header'],
  sidebar: ['Appearance', 'Sidebar'],
  listings: ['Appearance', 'Category & search pages'],
  article: ['Appearance', 'Article page'],
  design: ['Appearance', 'Cards & design'],
  footer: ['Appearance', 'Footer'],
  readers: ['Inbox', 'Reader features'],
  media: ['Media', 'Upload settings'],
  adsx: ['Advertisements', 'Ads extras'],
  seo: ['SEO', 'SEO & feeds settings'],
};

const m = (menu: string, page: string, group: string, file: string, save: SaveGroup, rows: Array<[string, string, string, boolean?]>): InventoryItem[] =>
  rows.map(([label, path, kind, extra]) => ({ menu, page, group, label, path, save, file, kind, ...(extra ? { extra } : {}) }));

const AD_SLOTS = ['Header leaderboard', 'Sidebar top', 'Sidebar middle', 'Sidebar sticky', 'In-content', 'Article top', 'Article end', 'Sticky bottom bar', 'In-article 2', 'Home top banner', 'Between home sections', 'Category list'];
const AD_KEYS = ['headerSlot', 'topSlot', 'sidebarMiddleSlot', 'middleSlot', 'bottomSlot', 'articleTopSlot', 'articleEndSlot', 'stickySlot', 'articleMidSlot', 'homeTopSlot', 'homeSectionSlot', 'listSlot'];
/** Slots added after the 7 Dec 2026 chart (index 8 on) count as extras. */
const AD_CHART = 8;
const META = (group: string, rows: Array<[string, string, boolean?]>) => m('Appearance', 'Article page', group, SET, 'settings', rows.map(([l, k, extra]) => [l, `articleMetaSettings.${k}`, 'switch', ...(extra ? [true] : [])] as [string, string, string]));

const OTHERS: InventoryItem[] = [
  ...m('Settings', 'General', 'Branding', SET, 'settings', [
    ['Site name (Hindi)', 'headerFooter.siteTitleHindi', 'text'],
    ['Site name (English)', 'headerFooter.siteTitleEnglish', 'text', true],
    ['Footer name', 'headerFooter.footerBottomName', 'text'],
    ['Logo', 'headerFooter.logoUrl', 'image'],
    ['Favicon (browser tab icon)', 'headerFooter.faviconUrl', 'image'],
    ['Phone logo (optional)', 'headerFooter.mobileLogoUrl', 'image'],
    ['Footer logo (optional)', 'headerFooter.footerLogoUrl', 'image'],
    ['Logo height on desktop (32–56 px)', 'headerFooter.headerLogoHeight', 'number'],
    ['Tagline (optional)', 'headerFooter.siteTagline', 'text'],
    ['Brand colour (+ preview)', 'headerFooter.primaryBrandColor', 'colour'],
    ['About text in the footer', 'headerFooter.footerAboutText', 'textarea'],
    ['Show the e-paper link', 'headerFooter.headerShowEPaper', 'switch', true],
  ]),
  ...m('Settings', 'Contact & legal', 'Contact', SET, 'settings', [
    ['Public email', 'headerFooter.contactEmail', 'text'],
    ['Phone', 'headerFooter.contactPhone', 'text'],
    ['Postal address', 'headerFooter.contactAddress', 'textarea'],
    ['Registration number (RNI or other)', 'headerFooter.rniNumber', 'text'],
    ['Show the registration number', 'headerFooter.showRniNumber', 'switch', true],
    ['Technology partner name (optional)', 'headerFooter.footerBrandingPartnerName', 'text'],
    ['Technology partner link', 'headerFooter.footerBrandingPartnerUrl', 'link'],
  ]),
  ...m('Settings', 'Social links', 'Links', SET, 'settings',
    [['WhatsApp channel', 'whatsappChannel'], ['WhatsApp group', 'whatsappGroup', true], ['Telegram', 'telegramChannel'], ['Facebook page', 'facebook'], ['X (Twitter)', 'twitter'], ['YouTube', 'youtube'], ['Instagram', 'instagram'], ['Google News', 'googleNews']].map(
      ([l, k, extra]) => [l, `headerFooter.socialLinks.${k}`, 'link', ...(extra ? [true] : [])] as [string, string, string]
    )),
  ...m('Appearance', 'Menus & categories', 'Extra links', SET, 'settings', [
    ['Extra links in the top menu (name and link; up to 8)', 'headerFooter.menuLinks', 'list', true],
    ['Extra links in the footer (name and link; up to 8)', 'headerFooter.footerLinks', 'list', true],
  ]),
  ...m('Settings', 'Social links', 'More links', SET, 'settings', [['More links (name, link, shown on / off; up to 8)', 'headerFooter.customSocialChannels', 'list', true]]),
  ...m('Settings', 'Policy pages', 'Policy (choose one, then write its text)', SET, 'settings',
    [
      ['Editorial policy', 'editorialEthics'], ['Corrections policy', 'correctionPolicy'], ['Fact-checking policy', 'factCheckPolicy'], ['Privacy policy', 'privacyPolicy'], ['Terms of use', 'termsOfService'],
      ['Cookie policy', 'cookiePolicy'], ['Grievance redressal', 'grievanceRedressal'], ['Disclaimer', 'disclaimer'], ['DMCA / copyright', 'dmcaNotice'], ['Ownership and funding', 'ownershipFunding'],
    ].map(([l, k]) => [l, `headerFooter.legalPolicies.${k}`, 'textarea'] as [string, string, string])),
  ...m('Appearance', 'Homepage', 'Homepage blocks', TF, 'settings', [
    ['Block order', 'themeOptions.homeOrder', 'order', true],
    ['Block shown on / off (one per block)', 'themeOptions.homeOn.*', 'switch', true],
    ['Block heading (one per block)', 'themeOptions.homeTitle.*', 'text', true],
  ]),
  ...m('Appearance', 'Homepage', 'Trending section', SET, 'settings', [
    ['Show the trending section', 'trendingConfig.enabled', 'switch'],
    ['Style', 'trendingConfig.displayStyle', 'choice'],
    ['Number of stories (3–8)', 'trendingConfig.itemCount', 'number'],
    ['Heading', 'trendingConfig.title', 'text'],
  ]),
  ...m('Appearance', 'Homepage', 'Homepage popup', SET, 'settings', [
    ['Show the popup', 'popupConfig.enabled', 'switch'],
    ['Type', 'popupConfig.type', 'choice'],
    ['How often', 'popupConfig.showFrequency', 'choice'],
    ['Title', 'popupConfig.title', 'text'],
    ['Text', 'popupConfig.description', 'textarea'],
    ['Image (optional)', 'popupConfig.imageUrl', 'image'],
    ['Button text', 'popupConfig.ctaText', 'text'],
    ['Button link', 'popupConfig.ctaLink', 'link'],
    ['Delay (seconds, 0–30)', 'popupConfig.delaySeconds', 'number'],
  ]),
  ...m('Appearance', 'Menus & categories', 'Categories in the navigation (one row per category)', SET, 'settings', [
    ['Order ↑ ↓', 'headerFooter.navCategoryOrder', 'order'],
    ['Label readers see', 'headerFooter.customCategoryLabels.*', 'text'],
    ['Description (up to 300 characters)', 'headerFooter.categoryDescriptions.*', 'textarea'],
    ['Shown on / off', 'headerFooter.disabledCategories', 'switch'],
  ]),
  ...m('Appearance', 'Menus & categories', 'Trending tags', SET, 'settings', [['Trending tags (comma separated, up to 12)', 'trendingTopics', 'text']]),
  ...m('Appearance', 'Menus & categories', 'Category colour and header image', SET, 'settings', [
    ['Category (picker)', '', 'choice'],
    ['Colour', 'headerFooter.categoryColors.*', 'colour'],
    ['Header image (wide 4:1 banner)', 'headerFooter.categoryImages.*', 'image'],
  ]),
  ...m('Appearance', 'Article page', 'What every story page shows', SET, 'settings', [
    ["Label before the writer's name", 'articleMetaSettings.bylineLabel', 'text'],
    ['Date format', 'articleMetaSettings.metaLanguage', 'choice'],
  ]),
  ...META('Byline', [['Site name and logo (when the story has no writer)', 'showPublisher'], ['Writer photo', 'showAuthorAvatar'], ['Writer name', 'showAuthorName'], ['Writer role', 'showAuthorRole']]),
  ...META('Date and stats line', [['Published date and time', 'showPublishDate'], ['“Updated on” after 5+ minutes', 'showUpdatedDate'], ['Place', 'showLocationBadge'], ['Views', 'showViewsCount']]),
  ...META('Reader tools', [['Text size A− / A+', 'showFontSizeControl'], ['Print / PDF', 'showPdfButton'], ['सुनें (read aloud)', 'showListenButton']]),
  ...META('Sharing and writer box', [['Share button', 'showSocialIcons'], ['Phone “Share” button', 'showNativeShare'], ['“Preferred source on Google” button', 'showPreferredSource', true], ['About-the-writer box', 'showAuthorBox']]),
  ...META('Share buttons to show', [['WhatsApp', 'platforms.whatsapp'], ['Facebook', 'platforms.facebook'], ['X', 'platforms.twitter'], ['Telegram', 'platforms.telegram'], ['LinkedIn', 'platforms.linkedin'], ['Copy link', 'platforms.copyLink']]),
  ...AD_SLOTS.flatMap((name, i) =>
    m('Advertisements', 'Ad slots', name, 'src/components/newsroom/Ads.tsx', 'ads', (
    [
      ['Slot on / off', `sidebarAdsConfig.${AD_KEYS[i]}.enabled`, 'switch', true],
      ['Show on', `sidebarAdsConfig.${AD_KEYS[i]}.devices`, 'choice'],
      ['Source', `sidebarAdsConfig.${AD_KEYS[i]}.adType`, 'choice'],
      ['AdSense ad unit ID', `sidebarAdsConfig.${AD_KEYS[i]}.adSlotId`, 'text'],
      ['Ad image', `sidebarAdsConfig.${AD_KEYS[i]}.bannerUrl`, 'image'],
      ['Phone image (optional)', `sidebarAdsConfig.${AD_KEYS[i]}.bannerUrlMobile`, 'image'],
      ['Click-through link', `sidebarAdsConfig.${AD_KEYS[i]}.bannerLink`, 'link'],
      ['Advertiser / alt text', `sidebarAdsConfig.${AD_KEYS[i]}.altText`, 'text'],
    ] as Array<[string, string, string, boolean?]>
    ).map(([l, p2, k, x]) => [l, p2, k, x || i >= AD_CHART] as [string, string, string, boolean?]))
  ),
  ...m('Google', 'Services', 'Measure visitors', 'src/components/newsroom/GoogleScreen.tsx', 'google', [
    ['Google Analytics 4 measurement ID', 'googleServices.googleAnalyticsId', 'text'],
    ['Google Tag Manager container ID', 'googleServices.googleTagManagerId', 'text'],
  ]),
  ...m('Google', 'Services', 'Search engines', 'src/components/newsroom/GoogleScreen.tsx', 'google', [
    ['Google Search Console verification', 'googleServices.searchConsoleVerification', 'text'],
    ['Bing Webmaster Tools verification', 'googleServices.bingVerification', 'text'],
  ]),
  ...m('Google', 'Services', 'Google AdSense', 'src/components/newsroom/GoogleScreen.tsx', 'google', [
    ['AdSense publisher ID', 'googleServices.adsenseClientId', 'text'],
    ['Other ads.txt lines', 'googleServices.adsTxtExtra', 'textarea'],
  ]),
  ...m('Appearance', 'Daily widgets', 'Poll', 'src/components/newsroom/WidgetsScreen.tsx', 'widgets', [
    ['Show the poll', 'sidebarWidgets.showOpinionPoll', 'switch', true],
    ['Question', 'sidebarWidgets.pollQuestion', 'text'],
    ['Options (A–D)', 'sidebarWidgets.pollOptionA', 'text'],
  ]),
  ...m('Appearance', 'Daily widgets', 'Gold and silver rates', 'src/components/newsroom/WidgetsScreen.tsx', 'widgets', [
    ['Show the rates', 'sidebarWidgets.showGoldRate', 'switch', true],
    ['Gold 24K, ₹ per 10 g', 'sidebarWidgets.goldRate24k', 'number'],
    ['Gold 22K', 'sidebarWidgets.goldRate22k', 'number'],
    ['Gold 18K', 'sidebarWidgets.goldRate18k', 'number'],
    ['Silver, ₹ per kg', 'sidebarWidgets.silverRate1kg', 'number'],
    ['City', 'sidebarWidgets.goldRateCity', 'text'],
    ['Source', 'sidebarWidgets.goldRateSource', 'text'],
    ['Rates date', 'sidebarWidgets.goldRateUpdateDate', 'date'],
  ]),
  ...m('Appearance', 'Daily widgets', 'Rashifal', 'src/components/newsroom/WidgetsScreen.tsx', 'widgets', [
    ['Show Rashifal', 'sidebarWidgets.showRashifal', 'switch', true],
    ['Rashifal for date', 'sidebarWidgets.rashifalDate', 'date'],
    ['Text for each of the 12 rashis', 'sidebarWidgets.customRashifalList', 'textarea'],
  ]),
  ...m('Media', 'E-paper', 'Each edition', 'src/components/newsroom/EPaperManager.tsx', 'epaper', [
    ['Date', 'epaperSettings.editionsList.*.date', 'date'],
    ['Edition name', 'epaperSettings.editionsList.*.name', 'text'],
    ['Edition code', 'epaperSettings.editionsList.*.code', 'choice'],
    ['PDF (up to 40 MB)', 'epaperSettings.editionsList.*.pdfUrl', 'file'],
  ]),
];

// Theme options added after the 7 Dec 2026 chart (Fonts and Text sizes, Dec 2026).
const THEME_ADDED = new Set(['dateStyle', 'showTime', 'topClock', 'socialSize', 'fontHead', 'fontBody', 'fsTitle', 'fsDeck', 'fsSub', 'fsMeta', 'fsTags', 'fsLead', 'fsCard', 'fsSection', 'fsSide']);
const THEME_ITEMS: InventoryItem[] = THEME_FIELDS.map((f) => {
  const [menu, page] = THEME_PAGE[f.tab];
  const kind = f.type === 'bool' ? 'switch' : f.type === 'num' ? `number ${f.min}–${f.max}` : f.type === 'select' ? `choice: ${f.options.map((o) => o[1]).join(' / ')}` : 'text';
  return { menu, page, group: f.group, label: f.label, path: `themeOptions.${f.key}`, save: 'settings', file: TF, kind, ...(THEME_ADDED.has(f.key) ? { extra: true } : {}) };
});

const MENU_ORDER = ['Settings', 'Appearance', 'Inbox', 'Media', 'Advertisements', 'SEO', 'Google'];
export const SETTINGS_INVENTORY: InventoryItem[] = [...OTHERS, ...THEME_ITEMS].sort(
  (a, b) => MENU_ORDER.indexOf(a.menu) - MENU_ORDER.indexOf(b.menu)
);


const GENERIC = new Set(['enabled', 'title', 'type', 'description', 'date', 'name', 'code', 'devices', 'adType', 'altText', 'pdfUrl']);
/** The name a reader-side file uses for this setting (the parent part for generic names such as `enabled`). */
export function consumerKey(path: string): string {
  const parts = path.split('.').filter((p) => p !== '*');
  const leaf = parts[parts.length - 1] || '';
  return GENERIC.has(leaf) && parts.length > 1 ? parts[parts.length - 2] : leaf;
}
