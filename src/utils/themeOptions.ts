import type { PortalSettings } from '../types/news';
import { FONT_CHOICES, fontStack } from './fonts';

/**
 * Theme options (Settings → Header, Homepage, Sidebar, Listings, Cards & design, Article page, Footer).
 * One list drives both the admin form and the resolver, so a stored value is always clamped to what the form allows.
 * See docs/SETTINGS_MAP.md.
 */
export type ThemeTab = 'notices' | 'seo' | 'media' | 'adsx' | 'readers' | 'header' | 'homepage' | 'sidebar' | 'listings' | 'design' | 'article' | 'footer';

type Base = { key: string; tab: ThemeTab; group: string; label: string; help?: string };
export type ThemeField =
  | (Base & { type: 'bool'; def: boolean })
  | (Base & { type: 'num'; def: number; min: number; max: number })
  | (Base & { type: 'select'; def: string; options: Array<[string, string]> })
  | (Base & { type: 'text'; def: string; max: number });

export const HOME_BLOCKS: Array<{ id: string; label: string; title?: string }> = [
  { id: 'states', label: 'States bar' },
  { id: 'feed', label: 'Category tabs feed' },
  { id: 'categories', label: 'Category blocks', title: 'श्रेणियों की ख़बरें' },
  { id: 'videos', label: 'Videos', title: 'वीडियो' },
  { id: 'shorts', label: 'Shorts', title: 'शॉर्ट्स: एक मिनट में ख़बर' },
  { id: 'photos', label: 'Photo gallery', title: 'फ़ोटो गैलरी' },
];

const b = (tab: ThemeTab, group: string, key: string, label: string, def = true, help?: string): ThemeField => ({ tab, group, key, label, type: 'bool', def, help });
const n = (tab: ThemeTab, group: string, key: string, label: string, def: number, min: number, max: number, help?: string): ThemeField => ({ tab, group, key, label, type: 'num', def, min, max, help });
const s = (tab: ThemeTab, group: string, key: string, label: string, def: string, options: Array<[string, string]>, help?: string): ThemeField => ({ tab, group, key, label, type: 'select', def, options, help });
const t = (tab: ThemeTab, group: string, key: string, label: string, def: string, max: number, help?: string): ThemeField => ({ tab, group, key, label, type: 'text', def, max, help });

export const THEME_FIELDS: ThemeField[] = [
  // Notices
  b('notices', 'Announcement bar', 'annOn', 'Show a thin bar above the header', false),
  t('notices', 'Announcement bar', 'annText', 'Text', '', 120, 'For example “चुनाव नतीजे लाइव”. The bar stays hidden while this is empty.'),
  t('notices', 'Announcement bar', 'annLink', 'Link (optional)', '', 300, 'A page on this site (/…) or https://…'),
  s('notices', 'Announcement bar', 'annColor', 'Colour', 'brand', [['brand', 'Brand colour'], ['dark', 'Dark'], ['yellow', 'Yellow']]),
  b('notices', 'Announcement bar', 'annClose', 'Readers can close it (it comes back when the text changes)'),
  b('notices', 'Announcement bar', 'annHomeOnly', 'Homepage only', false),
  b('notices', 'Cookie notice', 'cookieOn', 'Show a cookie notice until the reader accepts', false),
  t('notices', 'Cookie notice', 'cookieText', 'Text', 'यह साइट कुकीज़ का इस्तेमाल करती है, ताकि साइट ठीक चले और विज्ञापन दिखाए जा सकें।', 200),
  s('notices', 'Cookie notice', 'cookiePos', 'Position', 'bottom', [['bottom', 'Full-width bar at the bottom'], ['left', 'Small box, bottom left']], 'Links to Policy pages → Cookie policy when that page has text.'),
  b('notices', 'Maintenance mode', 'maintOn', 'Readers see a “back soon” page; signed-in staff see the site as normal', false, 'Readers see it at once, and Google is told the site is down for a short while (status 503), so rankings are kept.'),
  t('notices', 'Maintenance mode', 'maintText', 'Message', 'साइट पर काम चल रहा है। हम जल्द लौटेंगे।', 300),
  // SEO and feeds (applied in src/utils/head.ts applySeo and server/seo.ts)
  t('seo', 'Search and sharing', 'seoHomeTitle', 'Homepage title', '', 70, 'What Google shows for the homepage. Empty: the site name and tagline.'),
  t('seo', 'Search and sharing', 'seoHomeDesc', 'Homepage description', '', 160, 'Empty: the standard description.'),
  s('seo', 'Search and sharing', 'seoSep', 'Title separator', '|', [['|', 'ख़बर | साइट'], ['-', 'ख़बर - साइट'], ['—', 'ख़बर — साइट'], ['·', 'ख़बर · साइट']]),
  t('seo', 'Search and sharing', 'seoShareImg', 'Default share image', '', 300, 'Shown on WhatsApp and Facebook when a story has no photo. https://… or /…; empty uses the logo. 1200×630 works best.'),
  t('seo', 'Search and sharing', 'seoX', 'X (Twitter) handle', '', 16, 'For example @khabridost. Added to share cards.'),
  t('seo', 'Search and sharing', 'seoFbApp', 'Facebook App ID', '', 20, 'Optional, digits only. Lets Facebook Insights count shares.'),
  t('seo', 'Search and sharing', 'seoNewsName', 'Google News publication name', '', 80, 'Must match the name in Google Publisher Center. Empty: the site name.'),
  b('seo', 'Search and sharing', 'seoHide', 'Hide the whole site from Google', false, 'For a new or test domain only. Every page says noindex (search engines may still visit, so they can read it). Turn it off to be listed again.'),
  s('seo', 'Feeds and sitemap', 'rssCount', 'Stories in the RSS feed', '50', [['20', '20'], ['50', '50'], ['100', '100']]),
  b('seo', 'Feeds and sitemap', 'sitemapCats', 'Category pages in the sitemap'),
  // Media and uploads (applied in src/utils/imageUpload.ts when staff upload a photo)
  s('media', 'Photo uploads', 'imgQuality', 'Compression', '0.82', [['0.7', 'Light files (smaller, a little softer)'], ['0.82', 'Normal'], ['0.9', 'High quality (larger files)']]),
  s('media', 'Photo uploads', 'imgMaxWidth', 'Largest photo width', '1600', [['1200', '1200 px'], ['1600', '1600 px'], ['2000', '2000 px']], 'Smaller sizes (480 and 960 px) are always made for phones.'),
  b('media', 'Logo watermark', 'wmOn', 'Put the logo on newly uploaded photos', false, 'Uses Branding → Logo. Photos already uploaded do not change, and the photo without the logo is not kept.'),
  s('media', 'Logo watermark', 'wmPos', 'Corner', 'br', [['br', 'Bottom right'], ['bl', 'Bottom left'], ['tr', 'Top right'], ['tl', 'Top left']]),
  n('media', 'Logo watermark', 'wmSize', 'Logo width (% of the photo, 8–30)', 15, 8, 30),
  // Ads extras (slots and AdSense stay on the Advertisements screen)
  t('adsx', 'Ads extras', 'adLabel', 'Label above every ad', 'विज्ञापन', 20, 'Readers must be able to tell ads from news.'),
  n('adsx', 'Ads extras', 'adPara', 'In-story ad comes after paragraph (2–6)', 3, 2, 6, 'Only in stories longer than that.'),
  b('adsx', 'Ads extras', 'adHideStaff', 'Hide ad slots from signed-in staff', false, 'Keeps your own visits from counting as ad views.'),
  // Reader features
  b('readers', 'Reader features', 'submitOn', 'Readers can send news (“ख़बर भेजें” page and links)'),
  b('readers', 'Reader features', 'contactForm', 'Message form on the contact page', true, 'The grievance form on the grievance page always stays (IT Rules).'),
  b('readers', 'Writers', 'writerPages', 'Writer pages and the team page', true, 'Off: bylines are plain names, and /team and /author/… pages answer “not found”.'),
  b('readers', 'Writers', 'writerLinks', 'Social links on writer pages'),
  b('readers', 'Page not found (404)', 'nfSearch', 'Search box'),
  t('readers', 'Page not found (404)', 'nfTitle', 'Heading', 'यह पेज नहीं मिला', 60),
  t('readers', 'Page not found (404)', 'nfText', 'Text', 'हो सकता है पता गलत हो, या ख़बर हटा दी गई हो। ख़बर खोजें या होमपेज पर जाएँ।', 200),
  // Header
  b('header', 'Top strip (desktop)', 'showDate', 'Date and time strip'),
  s('header', 'Top strip (desktop)', 'dateStyle', 'Date format', 'long', [
    ['long', 'मंगलवार, 8 दिसंबर 2026'],
    ['medium', '8 दिसंबर 2026'],
    ['short', '08/12/2026'],
    ['en', 'Tuesday, 8 December 2026'],
  ]),
  b('header', 'Top strip (desktop)', 'showTime', 'Current time (India time, updates by itself)'),
  s('header', 'Top strip (desktop)', 'topClock', 'Time format', '12', [['12', '8:03 pm'], ['24', '20:03'], ['12s', '8:03:15 pm (with seconds)']]),
  b('header', 'Top strip (desktop)', 'headerSocial', 'Social icons (from Social links)'),
  s('header', 'Top strip (desktop)', 'socialSize', 'Social icon size (top strip and footer)', 'm', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']]),
  t('header', 'Other editions (desktop top strip)', 'ed1Name', 'Edition 1 name', '', 30, 'For example “English”. Shown only with a link.'),
  t('header', 'Other editions (desktop top strip)', 'ed1Url', 'Edition 1 link', '', 300, 'https://…'),
  t('header', 'Other editions (desktop top strip)', 'ed2Name', 'Edition 2 name', '', 30),
  t('header', 'Other editions (desktop top strip)', 'ed2Url', 'Edition 2 link', '', 300, 'https://…'),
  b('header', 'Search', 'showSearch', 'Search button and box'),
  b('header', 'Search', 'searchSuggest', 'Matching headlines appear under the box while typing', false, 'From the newest stories already loaded on the page; Enter still opens the full search.'),
  b('header', 'Category bar', 'stickyNav', 'Stays at the top while scrolling (desktop)'),
  b('header', 'Category bar', 'smartSticky', 'Smart sticky: hides while scrolling down, comes back when scrolling up', false),
  b('header', 'Tickers', 'breakingTicker', 'Breaking / latest headline ticker'),
  b('header', 'Tickers', 'trendingTicker', 'Trending ticker'),
  t('header', 'Tickers', 'latestLabel', 'Latest ticker label', 'ताज़ा', 20, 'Shown when there is no breaking story.'),
  t('header', 'Tickers', 'trendingLabel', 'Trending ticker label', 'ट्रेंडिंग', 20),
  t('header', 'Tickers', 'breakingLabel', 'Breaking label', 'ब्रेकिंग', 20, 'On the ticker, story cards and story pages.'),
  s('header', 'Tickers', 'breakingHours', 'Breaking tag ends after', '0', [['0', 'Never (staff untick it)'], ['2', '2 hours'], ['6', '6 hours'], ['12', '12 hours'], ['24', '24 hours']], 'Counted from the publish time. The ticker always drops breaking stories after 24 hours.'),
  s('header', 'Tickers', 'tickerSpeed', 'Ticker speed', 'normal', [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']], 'Readers who ask their phone for less motion always get a still list.'),
  b('header', 'Phones', 'phoneBottomBar', 'Bottom menu bar on phones'),
  b('header', 'Phones', 'staffLink', '“Newsroom sign in” link in the phone menu', true, 'Off hides it from readers. Staff can always sign in at /login.'),
  // Homepage
  n('homepage', 'Top slider', 'sliderCount', 'Stories in the slider (3–8)', 5, 3, 8, 'Pinned and top stories come first.'),
  b('homepage', 'Top slider', 'sliderAuto', 'Moves to the next story by itself'),
  n('homepage', 'Top slider', 'sliderSeconds', 'Seconds per story (3–15)', 6, 3, 15),
  n('homepage', 'Top slider', 'briefCount', 'Headlines in the “संक्षेप में” list (5–15)', 10, 5, 15),
  n('homepage', 'Popup timing', 'popupScroll', 'Open the homepage popup after scrolling (% of the page)', 0, 0, 90, '0 = use the delay in seconds set under Homepage popup.'),
  n('homepage', 'More', 'categoryBlocks', 'Category blocks (3–9)', 9, 3, 9, 'In navigation order; categories with no stories are skipped.'),
  n('homepage', 'More', 'feedStep', 'Stories added by each “और देखें” tap (3–12)', 6, 3, 12),
  s('homepage', 'More', 'homeMaxAgeDays', 'Stories on the homepage', '0', [['0', 'Any age'], ['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days']], 'Older stories stay on category pages and in search.'),
  // Sidebar
  s('sidebar', 'Layout', 'sidebarSide', 'Sidebar position (desktop)', 'right', [['right', 'Right'], ['left', 'Left']]),
  b('sidebar', 'Layout', 'stickySidebar', 'Sidebar follows the page while scrolling (no empty column)'),
  b('sidebar', 'Latest', 'sideLatest', '“ताज़ा ख़बरें” list'),
  n('sidebar', 'Latest', 'sideLatestCount', 'Number of stories (5–10)', 8, 5, 10),
  t('sidebar', 'Latest', 'sideLatestTitle', 'Heading', 'ताज़ा ख़बरें', 40),
  b('sidebar', 'Most read', 'sideMostRead', '“सबसे ज़्यादा पढ़ी गईं” list'),
  s('sidebar', 'Most read', 'mostReadDays', 'Counted over', '7', [['1', 'Last 24 hours'], ['7', 'Last 7 days'], ['30', 'Last 30 days']]),
  t('sidebar', 'Most read', 'sideMostReadTitle', 'Heading', 'सबसे ज़्यादा पढ़ी गईं', 40),
  // Listings
  s('listings', 'Category and search pages', 'listLayout', 'Layout', 'grid', [['grid', 'Grid of cards'], ['list', 'List (photo beside the headline)']]),
  s('listings', 'Category and search pages', 'listColumns', 'Grid columns on desktop', '3', [['2', '2'], ['3', '3'], ['4', '4']]),
  s('listings', 'Category and search pages', 'pageSize', 'Stories per page', '20', [['12', '12'], ['18', '18'], ['20', '20'], ['24', '24'], ['30', '30']]),
  b('listings', 'Category and search pages', 'listLead', 'Big lead story on page 1'),
  b('listings', 'Category and search pages', 'listSummary', 'Summary under the headline'),
  n('listings', 'Category and search pages', 'summaryWords', 'Summary length in words (10–60)', 30, 10, 60),
  b('listings', 'Category and search pages', 'summaryOnPhones', 'Show summaries on phones'),
  b('listings', 'Category and search pages', 'breadcrumbs', 'Breadcrumb (होम › श्रेणी) on category and story pages'),
  // Cards and design
  b('design', 'Story cards', 'cardCategory', 'Category label above the headline'),
  b('design', 'Story cards', 'cardTime', 'Time (“2 घंटे पहले”)'),
  b('design', 'Story cards', 'cardVideoBadge', '“वीडियो” badge on stories with a video'),
  s('design', 'Story cards', 'cardRatio', 'Photo shape', '16/9', [['16/9', '16:9 (wide)'], ['4/3', '4:3']]),
  b('design', 'Story cards', 'roundCorners', 'Rounded corners on cards and photos'),
  s('design', 'Page', 'pageWidth', 'Page width (desktop)', '1280', [['1200', '1200 px'], ['1280', '1280 px'], ['1360', '1360 px']]),
  s('design', 'Page', 'headingStyle', 'Section heading style', 'rule', [['rule', 'Line above'], ['box', 'Coloured box'], ['underline', 'Short underline']]),
  s('design', 'Text', 'bodySize', 'Story text size', '18', [['16', '16 px'], ['17', '17 px'], ['18', '18 px'], ['19', '19 px'], ['20', '20 px'], ['21', '21 px'], ['22', '22 px']]),
  s('design', 'Text', 'headlineSize', 'Headline size', 'm', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']]),
  // Typography: fonts and exact sizes. "Theme default" keeps the built-in size, which already adapts to phones.
  s('design', 'Fonts', 'fontHead', 'Headline font', 'noto', FONT_CHOICES, 'Headlines, section titles and the site name text.'),
  s('design', 'Fonts', 'fontBody', 'Text font', 'noto', FONT_CHOICES, 'Story text, summaries and everything else. Each extra font adds a little download for readers.'),
  s('design', 'Text sizes: article page', 'fsTitle', 'Article headline', 'auto', [['auto', 'Theme default'], ['24', '24 px'], ['26', '26 px'], ['28', '28 px'], ['30', '30 px'], ['32', '32 px'], ['34', '34 px'], ['36', '36 px'], ['38', '38 px'], ['40', '40 px'], ['42', '42 px'], ['44', '44 px']], 'Phones show headlines a little smaller (80%).'),
  s('design', 'Text sizes: article page', 'fsDeck', 'Summary under the headline', 'auto', [['auto', 'Theme default'], ['15', '15 px'], ['16', '16 px'], ['17', '17 px'], ['18', '18 px'], ['19', '19 px'], ['20', '20 px'], ['21', '21 px'], ['22', '22 px']]),
  s('design', 'Text sizes: article page', 'fsSub', 'Subheadings inside the story', 'auto', [['auto', 'Theme default'], ['18', '18 px'], ['20', '20 px'], ['22', '22 px'], ['24', '24 px'], ['26', '26 px'], ['28', '28 px'], ['30', '30 px']]),
  s('design', 'Text sizes: article page', 'fsMeta', 'Writer and date line', 'auto', [['auto', 'Theme default'], ['12', '12 px'], ['13', '13 px'], ['14', '14 px'], ['15', '15 px'], ['16', '16 px']]),
  s('design', 'Text sizes: article page', 'fsTags', 'Tags', 'auto', [['auto', 'Theme default'], ['12', '12 px'], ['13', '13 px'], ['14', '14 px'], ['15', '15 px'], ['16', '16 px']]),
  s('design', 'Text sizes: homepage and lists', 'fsLead', 'Big headline (slider and lead story)', 'auto', [['auto', 'Theme default'], ['20', '20 px'], ['22', '22 px'], ['24', '24 px'], ['26', '26 px'], ['28', '28 px'], ['30', '30 px'], ['32', '32 px'], ['34', '34 px'], ['36', '36 px'], ['38', '38 px'], ['40', '40 px']]),
  s('design', 'Text sizes: homepage and lists', 'fsCard', 'Story card headlines', 'auto', [['auto', 'Theme default'], ['14', '14 px'], ['15', '15 px'], ['16', '16 px'], ['17', '17 px'], ['18', '18 px'], ['19', '19 px'], ['20', '20 px'], ['21', '21 px'], ['22', '22 px']]),
  s('design', 'Text sizes: homepage and lists', 'fsSection', 'Section titles (ताज़ा ख़बरें …)', 'auto', [['auto', 'Theme default'], ['18', '18 px'], ['20', '20 px'], ['22', '22 px'], ['24', '24 px'], ['26', '26 px'], ['28', '28 px'], ['30', '30 px']]),
  s('design', 'Text sizes: homepage and lists', 'fsSide', 'Sidebar headlines', 'auto', [['auto', 'Theme default'], ['14', '14 px'], ['15', '15 px'], ['16', '16 px'], ['17', '17 px'], ['18', '18 px'], ['19', '19 px'], ['20', '20 px']]),
  // Article page
  b('article', 'Byline and dates', 'readingTime', 'Reading time (“3 मिनट में पढ़ें”)', false),
  s('article', 'Byline and dates', 'clock', 'Time format', '12', [['12', '8:03 pm'], ['24', '20:03']]),
  b('article', 'Reading tools', 'progressBar', 'Reading progress bar at the top', false),
  b('article', 'Reading tools', 'dropCap', 'Large first letter', false),
  b('article', 'Reading tools', 'linkUnderline', 'Underline links in the story', true, 'Off: links keep the brand colour and are underlined when pointed at.'),
  b('article', 'Reading tools', 'toc', 'Table of contents in long stories', false, 'Lists the subheadings at the top when a story has at least 3; tapping one jumps to it.'),
  s('article', 'Reading tools', 'textWidth', 'Text width', 'normal', [['narrow', 'Narrow (easier to read)'], ['normal', 'Normal']]),
  b('article', 'Sharing', 'shareEmail', 'Email'),
  b('article', 'Sharing', 'sharePinterest', 'Pinterest', false),
  b('article', 'Sharing', 'shareReddit', 'Reddit', false),
  b('article', 'Sharing', 'shareFloat', 'Floating share bar on the left', false, 'Wide screens only (1440 px and up), so it never covers the story. Phones always have the share bar at the bottom.'),
  b('article', 'Photos and video', 'galleryZoom', 'Tap a photo to open it full screen'),
  b('article', 'Photos and video', 'videoAutoplay', 'Play the story video on its own, muted', false, 'The video loads with the page, so the page opens a little slower. Readers who ask their phone for less motion still tap to play.'),
  b('article', 'Photos and video', 'videoFloat', 'Keep a playing video in a small corner window while scrolling', false),
  t('article', 'Sponsored stories', 'sponsoredLabel', 'Label on paid stories', 'प्रायोजित', 30, 'Shown next to the category on stories ticked “Sponsored” in the editor.'),
  b('article', 'After the story', 'articleTags', 'Tags'),
  b('article', 'After the story', 'followBox', 'Follow box (WhatsApp channel, Google News, Telegram from Social links)', false),
  b('article', 'After the story', 'articleNewsletter', 'Newsletter signup', false),
  b('article', 'After the story', 'nextPrev', 'Previous / next story in the same category'),
  n('article', 'After the story', 'relatedCount', 'Related stories (0 hides them)', 4, 0, 8),
  t('article', 'After the story', 'relatedTitle', 'Related stories heading', 'यह भी पढ़ें', 40),
  s('article', 'After the story', 'relatedFrom', 'Related stories come from', 'category', [['category', 'The same category'], ['tags', 'Stories sharing a tag first']]),
  // Footer
  t('footer', 'About', 'footerAboutHeading', 'About heading', '', 40, 'Empty uses the site name.'),
  b('footer', 'Columns', 'footerCategories', 'Category links'),
  b('footer', 'Columns', 'footerNewsletter', 'Newsletter signup'),
  b('footer', 'Columns', 'footerSocial', 'Social icons'),
  b('footer', 'Columns', 'footerCentered', 'Centre the bottom line', false),
  t('footer', 'Bottom line', 'copyright', 'Text after “© year”', '', 120, 'Empty uses the footer name.'),
  b('footer', 'Back to top', 'backToTop', 'Back-to-top button on desktop'),
  b('footer', 'Back to top', 'backToTopPhones', 'Back-to-top button on phones', false),
];


/** Every option with its stored value clamped to what the form allows; unknown values fall back to the default. */
export type Theme = Record<string, boolean | number | string> & { homeOrder: string[]; homeOn: Record<string, boolean>; homeTitle: Record<string, string> };

export function themeOf(settings?: Pick<PortalSettings, 'themeOptions'> | null): Theme {
  const raw = (settings?.themeOptions || {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const f of THEME_FIELDS) {
    const v = raw[f.key];
    if (f.type === 'bool') out[f.key] = typeof v === 'boolean' ? v : f.def;
    else if (f.type === 'num') out[f.key] = Number.isFinite(Number(v)) && v !== '' && v !== null ? Math.min(f.max, Math.max(f.min, Math.round(Number(v)))) : f.def;
    else if (f.type === 'select') out[f.key] = f.options.some(([id]) => id === v) ? v : f.def;
    else out[f.key] = typeof v === 'string' ? v.trim().slice(0, f.max) || f.def : f.def;
  }
  const ids = HOME_BLOCKS.map((x) => x.id);
  const saved = Array.isArray(raw.homeOrder) ? (raw.homeOrder as unknown[]).filter((x): x is string => typeof x === 'string' && ids.includes(x)) : [];
  out.homeOrder = [...new Set([...saved, ...ids])];
  const on = (raw.homeOn || {}) as Record<string, unknown>;
  const titles = (raw.homeTitle || {}) as Record<string, unknown>;
  out.homeOn = Object.fromEntries(ids.map((id) => [id, on[id] !== false]));
  out.homeTitle = Object.fromEntries(HOME_BLOCKS.map((x) => [x.id, (typeof titles[x.id] === 'string' && (titles[x.id] as string).trim().slice(0, 60)) || x.title || '']));
  return out as Theme;
}

const FS_KEYS = ['fsTitle', 'fsDeck', 'fsSub', 'fsMeta', 'fsTags', 'fsLead', 'fsCard', 'fsSection', 'fsSide'];

/** Root data attributes and CSS variables for the options that are pure styling (set once on <html>). */
export function themeRootAttrs(th: Theme): { data: Record<string, string>; vars: Record<string, string> } {
  const on = (k: string) => (th[k] ? 'on' : 'off');
  const px = (k: string) => (th[k] === 'auto' ? '' : `${th[k]}px`);
  return {
    data: {
      kdDate: on('showDate'),
      kdSoc: String(th.socialSize),
      kdHsocial: on('headerSocial'),
      kdSearch: on('showSearch'),
      kdSticky: th.stickyNav ? (th.smartSticky ? 'smart' : 'on') : 'off',
      kdBnav: on('phoneBottomBar'),
      kdSide: String(th.sidebarSide),
      kdSidesticky: on('stickySidebar'),
      kdCrumbs: on('breadcrumbs'),
      kdSumphone: on('summaryOnPhones'),
      kdKicker: on('cardCategory'),
      kdCardtime: on('cardTime'),
      kdBadge: on('cardVideoBadge'),
      kdRound: on('roundCorners'),
      kdHeading: String(th.headingStyle),
      kdHeadline: String(th.headlineSize),
      kdDropcap: on('dropCap'),
      kdLinks: on('linkUnderline'),
      kdSharefloat: on('shareFloat'),
      kdWidth: String(th.textWidth),
      kdFcenter: on('footerCentered'),
      kdTop: `${on('backToTop')}-${on('backToTopPhones')}`,
      kdSubmit: on('submitOn'),
      // Which exact text sizes are set: "fsTitle-fsCard" etc. CSS uses only the ones listed.
      kdFs: FS_KEYS.filter((k) => th[k] !== 'auto').join(' '),
    },
    vars: {
      '--kd-container': `${th.pageWidth}px`,
      '--kd-fs-prose': `${th.bodySize}px`,
      // Empty removes the variable, so "Theme default" falls back to the built-in sizes and fonts.
      '--kd-fstitle': px('fsTitle'),
      '--kd-fsdeck': px('fsDeck'),
      '--kd-fssub': px('fsSub'),
      '--kd-fsmeta': px('fsMeta'),
      '--kd-fstags': px('fsTags'),
      '--kd-fslead': px('fsLead'),
      '--kd-fscard': px('fsCard'),
      '--kd-fssection': px('fsSection'),
      '--kd-fsside': px('fsSide'),
      '--kd-font': th.fontBody === 'noto' ? '' : fontStack(String(th.fontBody)),
      '--kd-font-head': th.fontHead === 'noto' ? '' : fontStack(String(th.fontHead)),
      '--kd-card-ratio': String(th.cardRatio).replace('/', ' / '),
    },
  };
}

/** Words a reader needs at about 200 words a minute, at least 1. */
export const readingMinutes = (html: string) => Math.max(1, Math.round((html.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length || 0) / 200));

/** First N words, with an ellipsis when cut. */
export const clipWords = (text: string, words: number) => {
  const w = (text || '').trim().split(/\s+/);
  return w.length <= words ? (text || '').trim() : `${w.slice(0, words).join(' ')}…`;
};
