import {
  PortalSettings,
  HeaderFooterSettings,
  ArticleMetaSettings,
  ArticleSidebarWidgets,
  VideoNewsItem,
  PhotoStoryItem,
  SubscriberItem,
  PushNotificationItem,
  PortalPopupConfig,
  LiveBlogEvent,
  SpotlightLayoutSettings,
  HomepageSectionsConfig,
  GoogleServicesConfig,
  SpeedAndWebVitalsConfig,
  AdvancedSeoConfig,
  MobileSettingsConfig,
  ContactInquiry,
  ApiConfiguration,
  SidebarAdsConfig,
  AiSeoConfig,
  GoogleTrendsConfig,
  MobileSidebarMenuConfig,
  EPaperSettings,
  AdResponsiveBreakpoints,
  CitizenNewsSubmission,
  ArticlePageConfig,
  MobileStickyBarConfig,
  FooterBannerAdConfig,
  DesktopStickyAdConfig,
  MobileBottomNavConfig,
  BottomNavItemConfig,
  BottomNavItemType,
  HeadlineStylingConfig,
  LinkStylingConfig,
  TrendingSectionConfig,
  TypographySettings,
  MediaAsset,
  MediaFolder,
} from '../types/news';

export interface TypographyPresetConfig {
  id: string;
  name: string;
  hindiName: string;
  description: string;
  badge: string;
  settings: Partial<TypographySettings>;
}

export const FONT_OPTIONS = [
  // Primary Recommended Noto Sans Family
  { id: "'Noto Sans Devanagari', 'Noto Sans', sans-serif", name: 'Noto Sans Devanagari & Latin (Recommended • 100 Thin to 900 Black)', category: 'hindi' },
  { id: "'Noto Sans Devanagari', sans-serif", name: 'Noto Sans Devanagari (देवनागरी पूर्ण 9 वेट्स)', category: 'hindi' },
  { id: "'Noto Sans', sans-serif", name: 'Noto Sans (Latin / English / Numbers - 9 Weights & Italics)', category: 'english' },

  // Devanagari Editorial & Classic Fonts
  { id: "'Noto Serif Devanagari', serif", name: 'Noto Serif Devanagari (संपादकीय क्लासिक सेरिफ़)', category: 'hindi' },
  { id: "'Hind', 'Noto Sans Devanagari', sans-serif", name: 'Hind (हिंद - न्यूज़ बुलेटिन मानक)', category: 'hindi' },
  { id: "'Mukta', 'Noto Sans Devanagari', sans-serif", name: 'Mukta (मुक्ता - आधुनिक डिजिटल देवनागरी)', category: 'hindi' },
  { id: "'Rozha One', 'Noto Serif Devanagari', serif", name: 'Rozha One (रोज़ा वन - अख़बारी हेडलाइन्स)', category: 'hindi' },
  { id: "'Rajdhani', sans-serif", name: 'Rajdhani (राजधानी - आधुनिक कॉम्पैक्ट डिस्प्ले)', category: 'hindi' },
  { id: "'Tiro Devanagari Hindi', serif", name: 'Tiro Devanagari Hindi (तीरो - साहित्यिक सेरिफ़)', category: 'hindi' },
  { id: "'Gotu', sans-serif", name: 'Gotu (गोटु - कर्वी व विशिष्ट हेडिंग्स)', category: 'hindi' },
  { id: "'Sahitya', serif", name: 'Sahitya (साहित्य - गंभीर विश्लेषणात्मक सेरिफ़)', category: 'hindi' },
  { id: "'Yatra One', cursive", name: 'Yatra One (यात्रा वन - पारम्परिक देवनागरी)', category: 'hindi' },
  { id: "'Kalam', cursive", name: 'Kalam (कलम - व्यक्तिगत हस्तलिखित शैली)', category: 'hindi' },

  // English & Universal Sans / Serif
  { id: "'Poppins', sans-serif", name: 'Poppins (पॉपिन्स - मॉडर्न जियोमेट्रिक)', category: 'english' },
  { id: "'Inter', sans-serif", name: 'Inter (इंटर - डिजिटल क्लीन UI)', category: 'english' },
  { id: "'Roboto', sans-serif", name: 'Roboto (रोबोटो - न्यूट्रल सैन्स)', category: 'english' },
  { id: "'Merriweather', serif", name: 'Merriweather (मेरीवेदर - क्लासिक बुक सेरिफ़)', category: 'english' },
];

export const TYPOGRAPHY_PRESETS: TypographyPresetConfig[] = [
  {
    id: 'noto_sans_complete',
    name: 'Noto Sans Hindi Complete',
    hindiName: 'नोटो सैन्स देवनागरी (आधुनिक डिजिटल)',
    description: 'Google Noto Sans Devanagari का संपूर्ण परिवार - 9 वेट्स, मोबाइल व 4K स्क्रीन पर क्रिस्टल क्लियर',
    badge: 'NOTO COMPLETE',
    settings: {
      headlineFont: "'Noto Sans Devanagari', sans-serif",
      bodyFont: "'Noto Sans Devanagari', sans-serif",
      headerFont: "'Noto Sans Devanagari', sans-serif",
      footerFont: "'Noto Sans Devanagari', sans-serif",
      metaFont: "'Noto Sans Devanagari', sans-serif",
      headlineWeight: 700,
      bodyWeight: 400,
      baseSize: 'normal',
      mobileScale: 'normal',
      headingSize: 'normal',
      titleSize: 'normal',
      contentSize: 'normal',
      customScaleFont: 1.0,
      sizeHeadingScale: 1.0,
      sizeTitleScale: 1.0,
      sizeContentScale: 1.0,
    },
  },
  {
    id: 'dainik_jagran',
    name: 'Classic Editorial',
    hindiName: 'क्लासिक अख़बारी शैली',
    description: 'बोल्ड क्लासिक अख़बारी हेडलाइंस, अत्यंत सुपाठ्य बॉडी फॉन्ट व संतुलित स्पेसिंग',
    badge: 'EDITORIAL BESTSELLER',
    settings: {
      headlineFont: "'Rozha One', serif",
      bodyFont: "'Mukta', sans-serif",
      headerFont: "'Rozha One', serif",
      footerFont: "'Mukta', sans-serif",
      metaFont: "'Mukta', sans-serif",
      headlineWeight: 800,
      bodyWeight: 400,
      baseSize: 'normal',
      mobileScale: 'normal',
      headingSize: 'large',
      titleSize: 'normal',
      contentSize: 'normal',
      customScaleFont: 1.0,
      sizeHeadingScale: 1.06,
      sizeTitleScale: 1.0,
      sizeContentScale: 1.0,
    },
  },
  {
    id: 'amar_ujala',
    name: 'Bold Contemporary',
    hindiName: 'बोल्ड समकालीन',
    description: 'सशक्त व तीक्ष्ण हेडलाइंस, हाई-इम्पैक्ट कार्ड टाइटल्स और आरामदेह बॉडी टेक्स्ट',
    badge: 'HIGH IMPACT',
    settings: {
      headlineFont: "'Hind', sans-serif",
      bodyFont: "'Mukta', sans-serif",
      headerFont: "'Hind', sans-serif",
      footerFont: "'Mukta', sans-serif",
      metaFont: "'Mukta', sans-serif",
      headlineWeight: 700,
      bodyWeight: 400,
      baseSize: 'normal',
      mobileScale: 'normal',
      headingSize: 'xlarge',
      titleSize: 'large',
      contentSize: 'normal',
      customScaleFont: 1.02,
      sizeHeadingScale: 1.12,
      sizeTitleScale: 1.06,
    },
  },
  {
    id: 'bbc_hindi',
    name: 'Modern Clean',
    hindiName: 'क्लीन न्यूट्रल',
    description: 'आधुनिक कॉर्पोरेट न्यूट्रल स्टाइल, अंतर्राष्ट्रीय मानकों के अनुरूप न्यूनतम थकावट',
    badge: 'BBC STYLE',
    settings: {
      headlineFont: "'Noto Sans Devanagari', sans-serif",
      bodyFont: "'Hind', sans-serif",
      headerFont: "'Noto Sans Devanagari', sans-serif",
      footerFont: "'Noto Sans Devanagari', sans-serif",
      metaFont: "'Noto Sans Devanagari', sans-serif",
      headlineWeight: 600,
      bodyWeight: 400,
      baseSize: 'normal',
      mobileScale: 'compact',
      headingSize: 'normal',
      titleSize: 'normal',
      contentSize: 'normal',
      customScaleFont: 0.98,
      sizeHeadingScale: 1.0,
      sizeTitleScale: 0.96,
    },
  },
  {
    id: 'navbharat_times',
    name: 'Classical Serif',
    hindiName: 'क्लासिक सेरिफ',
    description: 'पारंपरिक नोटो सेरिफ हेडलाइंस व संपादकीय गरिमा, वरिष्ठ पाठकों के लिए श्रेष्ठ',
    badge: 'CLASSIC SERIF',
    settings: {
      headlineFont: "'Noto Serif Devanagari', serif",
      bodyFont: "'Mukta', sans-serif",
      headerFont: "'Noto Serif Devanagari', serif",
      footerFont: "'Mukta', sans-serif",
      metaFont: "'Mukta', sans-serif",
      headlineWeight: 700,
      bodyWeight: 400,
      baseSize: 'large',
      mobileScale: 'normal',
      headingSize: 'large',
      titleSize: 'large',
      contentSize: 'large',
      customScaleFont: 1.04,
      sizeHeadingScale: 1.1,
      sizeContentScale: 1.08,
    },
  },
  {
    id: 'compact_mobile',
    name: 'Mobile First Rapid Feed',
    hindiName: 'फास्ट मोबाइल फीड (कॉम्पैक्ट)',
    description: 'स्मार्टफोन स्क्रीन्स के लिए स्पेस-ऑप्टिमाइज्ड, त्वरित स्क्रॉलिंग व उच्च पठनीयता',
    badge: 'MOBILE OPTIMIZED',
    settings: {
      headlineFont: "'Rajdhani', sans-serif",
      bodyFont: "'Noto Sans Devanagari', sans-serif",
      headerFont: "'Rajdhani', sans-serif",
      footerFont: "'Noto Sans Devanagari', sans-serif",
      metaFont: "'Noto Sans Devanagari', sans-serif",
      headlineWeight: 700,
      bodyWeight: 400,
      baseSize: 'small',
      mobileScale: 'compact',
      headingSize: 'sm',
      titleSize: 'sm',
      contentSize: 'normal',
      customScaleFont: 0.96,
      sizeHeadingScale: 0.94,
      mobileSidebarFontScale: 0.95,
    },
  },
];

export const DEFAULT_POPUP_CONFIG: PortalPopupConfig = {
  // Off by default. An editor turns it on with a real story.
  enabled: false,
  type: 'breaking_alert',
  title: '',
  description: '',
  imageUrl: '',
  ctaText: '',
  ctaLink: '',
  delaySeconds: 2,
  showFrequency: 'once_session',
};

export const DEFAULT_SPOTLIGHT_LAYOUT: SpotlightLayoutSettings = {
  heroSlider: {
    enabled: true,
    source: 'recent',
    category: 'all',
    selectedArticleIds: [],
    slideIntervalSeconds: 5,
    autoPlay: true,
    showArrows: true,
    showDots: true,
  },
  secondaryCol: {
    newsCount: 3, // 3 news cards to fill blank space
    source: 'recent',
    category: 'all',
    selectedArticleIds: [],
  },
  briefTicker: {
    enabled: true,
    title: 'बड़ी सुर्खियां • FAST BRIEFS',
    showCategoryBadge: true,
    source: 'recent',
    category: 'all',
    selectedArticleIds: [],
    slideSpeed: 'normal',
    direction: 'bottom_to_top',
    pauseOnHover: true,
    itemCount: 8,
  },
};

export const DEFAULT_ARTICLE_META_SETTINGS: ArticleMetaSettings = {
  showAuthorAvatar: true,
  showAuthorName: true,
  showAuthorRole: true,
  showPublisher: true,
  bylineLabel: '',
  metaLanguage: 'en',
  showUpdatedDate: true,
  showAuthorBox: true,
  showPublishDate: true,
  showRelativeTime: true,
  showViewsCount: true,
  showFontSizeControl: true,
  showDesktopLocationTime: false,
  showListenButton: true,
  showPdfButton: true,
  showLocationBadge: true,
  showLikesButton: true,
  showBookmarkButton: true,
  showNativeShare: true,
  showSocialIcons: true,
  showPreferredSource: true,
  compactSingleLine: true,
  platforms: {
    whatsapp: true,
    telegram: true,
    twitter: true,
    facebook: true,
    linkedin: true,
    copyLink: true,
  },
};

export const DEFAULT_ARTICLE_SIDEBAR_WIDGETS: ArticleSidebarWidgets = {
  showReadingProgressBar: true,
  showSidebarAd: true,
  showTrendingNews: true,
  showEditorPicks: true,
  showNewsletterSubscribe: true,
  showOpinionPoll: false,
  showEPaperPromo: true,
  showMarketGlance: false,
  showAuthorBio: true,
  showEditorialDisclaimer: false,
  showCommentsSection: true,
  showRelatedStories: true,
  showFollowUsChannels: true,
  relatedArticlesCount: 4, // 3, 4, 6, 8, 10, 12 or more (admin configurable)
  relatedHeadingTitle: 'यह भी पढ़ें',
  showRelatedHeadingCategoryBadge: false, // Category badge removed from header per user request
  showRelatedHeadingSubtitle: false, // 'अन्य ताज़ा ख़बरें' removed per user request
  relatedHeadingSubtitleText: '',
  relatedCardShowCategory: false, // Admin can toggle show/hide on cards (business, sports, etc.)
  relatedCardShowLocation: false, // Admin can toggle show/hide on cards (location)
  relatedCardShowDate: false, // '23 दिन पहले' removed per user request
  relatedCardShowReadMore: false, // 'और पढ़ें' removed per user request
  relatedCardShowSummary: true,
  relatedCardShowImage: true,
  relatedMobileLayout: 'list', // Mobile compact layout without wide gaps
  sidebarSliderMode: true, // Interactive slider carousel for single page content sidebar
  trendingSliderEnabled: true, // Vertical bottom-to-top auto-sliding
  trendingStoriesCount: 5, // Top 5 trending stories
  trendingCategoryFilter: 'all', // All categories or specific
  trendingSlideSpeed: 3500, // 3.5 seconds per slide
  pollQuestion: '',
  pollOptionA: '',
  pollOptionB: '',
  pollOptionC: '',
  pollOptionD: '',
  // Gold Rate Widget Defaults
  // Shown only when an editor enters today's rates and date.
  showGoldRate: false,
  goldRateWidgetTitle: 'सोने-चांदी का भाव',
  goldRateCity: '',
  goldRate24k: 0,
  goldRate22k: 0,
  silverRate1kg: 0,
  goldRateUpdateDate: '',
  // Daily Rashifal Widget Defaults
  showRashifal: true,
  rashifalWidgetTitle: 'दैनिक राशिफल',
  rashifalAutoUpdate: true,
  rashifalDate: 'आज का राशिफल',
};

export const DEFAULT_MOBILE_SIDEBAR_MENU: MobileSidebarMenuConfig = {
  showLogo: true,
  showSiteTitle: true,
  showEPaperButton: true,
  showSubmitNewsButton: true,
  showCategories: true,
  showOfficialChannels: true,
  showWhatsAppButton: true,
  showTelegramButton: true,
  showSocialMediaIcons: true,
  showSubscriberCard: true,
  fontSize: 'normal',
  fontFamily: "'Mukta', sans-serif",
  customLinks: [
    {
      id: 'link-live',
      labelHindi: 'लाइव कवरेज (Live Feed)',
      labelEnglish: 'Live News Feed',
      linkType: 'page',
      target: 'live-feed',
      enabled: true,
    },
    {
      id: 'link-about',
      labelHindi: 'हमारे बारे में (About Us)',
      labelEnglish: 'About Us',
      linkType: 'page',
      target: 'about',
      enabled: true,
    },
    {
      id: 'link-contact',
      labelHindi: 'संपर्क करें (Contact)',
      labelEnglish: 'Contact Us',
      linkType: 'page',
      target: 'contact',
      enabled: true,
    },
  ],
};

export const DEFAULT_SIDEBAR_AD_BREAKPOINTS: AdResponsiveBreakpoints = {
  mobile: {
    maxWidth: 640,
    minHeightPx: 140,
    maxHeightPx: 220,
    aspectRatio: '300/200',
    hideOnBreakpoint: false,
  },
  tablet: {
    maxWidth: 1024,
    minHeightPx: 160,
    maxHeightPx: 260,
    aspectRatio: '300/220',
    hideOnBreakpoint: false,
  },
  desktop: {
    minHeightPx: 180,
    maxHeightPx: 300,
    aspectRatio: '300/250',
    hideOnBreakpoint: false,
  },
  enableCustomBreakpoints: true,
};

export const DEFAULT_ARTICLE_BANNER_BREAKPOINTS: AdResponsiveBreakpoints = {
  mobile: {
    maxWidth: 640,
    minHeightPx: 70,
    maxHeightPx: 120,
    aspectRatio: '320/100',
    hideOnBreakpoint: false,
  },
  tablet: {
    maxWidth: 1024,
    minHeightPx: 80,
    maxHeightPx: 140,
    aspectRatio: '468/60',
    hideOnBreakpoint: false,
  },
  desktop: {
    minHeightPx: 90,
    maxHeightPx: 160,
    aspectRatio: '728/90',
    hideOnBreakpoint: false,
  },
  enableCustomBreakpoints: true,
};

export const DEFAULT_FOOTER_BANNER_AD_CONFIG: FooterBannerAdConfig = {
  // No ad until the owner configures a real one.
  enabled: false,
  type: 'image',
  desktopImageUrl: '',
  mobileImageUrl: '',
  targetUrl: '',
  title: '',
  subTitle: '',
  altText: '',
  scriptCode: '',
};

export const DEFAULT_MOBILE_STICKY_BAR_CONFIG: MobileStickyBarConfig = {
  enabled: true,
  mode: 'share',
  sharePlatforms: {
    whatsapp: true,
    twitter: true,
    facebook: true,
    telegram: true,
    copyLink: true,
    nativeShare: true,
  },
  showShareLabel: true,
  adType: 'image',
  adImageUrl: '',
  adTargetUrl: '',
  adAltText: '',
  adScriptCode: '',
  adHeightPx: 50,
  dismissible: true,
  autoHideOnFooter: true,
};

export const DEFAULT_DESKTOP_STICKY_AD_CONFIG: DesktopStickyAdConfig = {
  enabled: false,
  type: 'image',
  imageUrl: '',
  targetUrl: '',
  title: '',
  subTitle: '',
  altText: '',
  scriptCode: '',
  dismissible: true,
  widthPx: 728,
  maxHeightPx: 90,
};

export const DEFAULT_BOTTOM_NAV_ITEMS: BottomNavItemConfig[] = [
  { id: 'nav-slot-1', type: 'home', label: 'होम', icon: '🏠' },
  { id: 'nav-slot-2', type: 'latest', label: 'ताज़ा', icon: '⚡' },
  { id: 'nav-slot-3', type: 'trending', label: 'ट्रेंडिंग', icon: '🔥' },
  { id: 'nav-slot-4', type: 'states', label: 'राज्य', icon: '📍' },
  { id: 'nav-slot-5', type: 'epaper', label: 'ई-पेपर', icon: '📰' },
];

export const BOTTOM_NAV_PRESETS: {
  id: string;
  name: string;
  nameHindi: string;
  description: string;
  badge: string;
  badgeColor: string;
  items: BottomNavItemConfig[];
}[] = [
  {
    id: 'standard',
    name: 'Standard News',
    nameHindi: 'डिफ़ॉल्ट न्यूज़ पोर्टल (स्टैंडर्ड)',
    description: 'होम, ताज़ा ब्रेकिंग, ट्रेंडिंग, राज्यवार, और डिजिटल ई-पेपर',
    badge: 'डिफ़ॉल्ट',
    badgeColor: 'bg-red-100 text-red-800 border-red-200',
    items: [
      { id: 'slot-1', type: 'home', label: 'होम', icon: '🏠' },
      { id: 'slot-2', type: 'latest', label: 'ताज़ा', icon: '⚡' },
      { id: 'slot-3', type: 'trending', label: 'ट्रेंडिंग', icon: '🔥' },
      { id: 'slot-4', type: 'states', label: 'राज्य', icon: '📍' },
      { id: 'slot-5', type: 'epaper', label: 'ई-पेपर', icon: '📰' },
    ],
  },
  {
    id: 'multimedia',
    name: 'Multimedia & Video',
    nameHindi: 'वीडियो व विजुअल मीडिया फ़र्स्ट',
    description: 'वीडियो बुलेटिन, फ़ोटो गैलरी, ट्रेंडिंग और लाइव कवरेज',
    badge: 'ऑडियो-वीडियो',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    items: [
      { id: 'slot-1', type: 'home', label: 'होम', icon: '🏠' },
      { id: 'slot-2', type: 'videos', label: 'वीडियो', icon: '📺' },
      { id: 'slot-3', type: 'trending', label: 'ट्रेंडिंग', icon: '🔥' },
      { id: 'slot-4', type: 'photos', label: 'फ़ोटो', icon: '📸' },
      { id: 'slot-5', type: 'epaper', label: 'ई-पेपर', icon: '📰' },
    ],
  },
  {
    id: 'community',
    name: 'Citizen Journalism',
    nameHindi: 'नागरिक पत्रकारिता व पाठक सहभागिता',
    description: 'नागरिक खबर भेजें, सुडोकू पहेलियां और संपर्क डेस्क',
    badge: 'इंटरैक्टिव',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    items: [
      { id: 'slot-1', type: 'home', label: 'होम', icon: '🏠' },
      { id: 'slot-2', type: 'latest', label: 'ताज़ा', icon: '⚡' },
      { id: 'slot-3', type: 'submit_news', label: 'खबर भेजें', icon: '✍️' },
      { id: 'slot-4', type: 'games', label: 'सुडोकू', icon: '🎮' },
      { id: 'slot-5', type: 'contact', label: 'संपर्क', icon: '📞' },
    ],
  },
  {
    id: 'entertainment',
    name: 'Entertainment & Games',
    nameHindi: 'मनोरंजन, खेल व वायरल हब',
    description: 'वायरल स्टोरीज, फोटो गैलरी, माइंड गेम्स और वीडियो',
    badge: 'लाइफस्टाइल',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    items: [
      { id: 'slot-1', type: 'home', label: 'होम', icon: '🏠' },
      { id: 'slot-2', type: 'trending', label: 'ट्रेंडिंग', icon: '🔥' },
      { id: 'slot-3', type: 'photos', label: 'गैलरी', icon: '📸' },
      { id: 'slot-4', type: 'games', label: 'गेम्स', icon: '🎮' },
      { id: 'slot-5', type: 'videos', label: 'वीडियो', icon: '📺' },
    ],
  },
  {
    id: 'regional',
    name: 'Regional & Archives',
    nameHindi: 'प्रादेशिक न्यूज़ व डिजिटल आर्काइव',
    description: 'राज्यवार समाचार, तिथि अनुसार पुरालेख और ई-अख़बार',
    badge: 'प्रादेशिक',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    items: [
      { id: 'slot-1', type: 'home', label: 'होम', icon: '🏠' },
      { id: 'slot-2', type: 'states', label: 'राज्य', icon: '📍' },
      { id: 'slot-3', type: 'latest', label: 'ताज़ा', icon: '⚡' },
      { id: 'slot-4', type: 'archive', label: 'पुरालेख', icon: '📂' },
      { id: 'slot-5', type: 'epaper', label: 'ई-पेपर', icon: '📰' },
    ],
  },
  {
    id: 'transparency',
    name: 'Ethics & Legal Desk',
    nameHindi: 'संपादकीय, तथ्य-जांच व शिकायत निवारण',
    description: 'तथ्य-जांच, आचार संहिता, विधिक नीतियां व ग्रीवेंस',
    badge: 'विधिक व ट्रस्ट',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
    items: [
      { id: 'slot-1', type: 'home', label: 'होम', icon: '🏠' },
      { id: 'slot-2', type: 'latest', label: 'ताज़ा', icon: '⚡' },
      { id: 'slot-3', type: 'submit_news', label: 'खबर भेजें', icon: '✍️' },
      { id: 'slot-4', type: 'complaint', label: 'शिकायत', icon: '⚖️' },
      { id: 'slot-5', type: 'legal', label: 'विधिक हब', icon: '🛡️' },
    ],
  },
];

export const DEFAULT_MOBILE_BOTTOM_NAV_CONFIG: MobileBottomNavConfig = {
  enabled: true,
  activePreset: 'standard',
  items: DEFAULT_BOTTOM_NAV_ITEMS,
  fifthItem: 'epaper',
  customLabel: '',
  customIcon: '',
  customCategory: '',
  customUrl: '',
  openInNewTab: false,
  showLabels: true,
  homeLabel: 'होम',
  latestLabel: 'ताज़ा',
  trendingLabel: 'ट्रेंडिंग',
  statesLabel: 'राज्य',
};

export const DEFAULT_TRENDING_CONFIG: TrendingSectionConfig = {
  enabled: true,
  title: 'ट्रेंडिंग न्यूज़ • सबसे ज्यादा पढ़ी जा रही सुर्खियां',
  subTitle: '24 घंटे में पाठकों द्वारा सबसे ज्यादा पढ़ी, शेयर और पसंद की गई प्रमुख खबरें',
  badgeText: '🔥 ट्रेंडिंग नाउ',
  displayStyle: 'hero_grid',
  itemCount: 8,
  showRankBadges: true,
  showViewCounts: false,
  showFireBadge: true,
  showCategoryTag: true,
  showReadTime: true,
  showHashtagsBar: true,
  autoTrendingViewsThreshold: 500,
};

export const DEFAULT_HEADLINE_STYLING_CONFIG: HeadlineStylingConfig = {
  enabled: true,
  defaultColor: '#dc2626', // Vibrant editorial red
  applyToHero: true,
  applyToFeatured: true,
  applyToCompact: true,
};

export const DEFAULT_LINK_STYLING_CONFIG: LinkStylingConfig = {
  bodyLinkColor: '#1e3a8a', // Professional navy
  hoverColor: '#dc2626', // Editorial red hover
  underlineBehavior: 'hover',
  distinctExternal: false,
  externalLinkColor: '#dc2626',
};

export const DEFAULT_ARTICLE_PAGE_CONFIG: ArticlePageConfig = {
  containerMaxWidth: 'wide',
  contentContainerWidthPx: 780,
  contentColumnWidth: 'standard',
  h1FontSize: 'normal',
  h1FontFamily: 'Rozha One',
  bodyLineHeight: 'relaxed',
  showCategoryBadge: true,
  showLocationTag: true,
  showAuthorByline: true,
  showEditorByline: true,
  showAuthorBioBox: true,
  showPublishedDate: true,
  showRelativeTime: true,
  showReadingTime: true,
  showViewCount: true,
  showKeyHighlights: true,
  showImageCaption: true,
  showTags: true,
  showAudioListen: true,
  showFontSizeControls: true,
  showPrintPdf: true,
  showClippingModal: true,
  showCopyLink: true,
  showSocialShare: true,
  showReactionsBar: true,
  showCommentsSection: true,
  showQuickActionsStrip: true,
  showDisclaimerBox: true,
  disclaimerText:
    "'खबरी दोस्त' पर मौजूद सभी समाचार सामग्री कंप्यूटर द्वारा तैयार की गई है और इसे थर्ड पार्टी तथा सोशल मीडिया से लिया गया है। चूंकि यह सामग्री केवल जानकारी देने के उद्देश्य से उपलब्ध कराई गई है, इसलिए कृपया इसे पूरी सावधानी के साथ पढ़ें। किसी भी तरह की समस्या उत्पन्न होने पर 'खबरी दोस्त' जिम्मेदार नहीं होगा।",
  disclaimerFontSize: '12px',
  showRelatedStories: true,
  relatedHeadingTitle: 'यह भी पढ़ें',
  showRelatedHeadingCategoryBadge: false,
  showRelatedHeadingSubtitle: false,
  relatedHeadingSubtitleText: '',
  relatedArticlesCount: 4,
  relatedCardShowCategory: false,
  relatedCardShowLocation: false,
  relatedCardShowDate: false,
  relatedCardShowReadMore: false,
  relatedMobileLayout: 'compact_list',
  mobileStickyBar: DEFAULT_MOBILE_STICKY_BAR_CONFIG,
};

export const DEFAULT_SIDEBAR_ADS_CONFIG: SidebarAdsConfig = {
  topSlot: {
    enabled: false,
    adType: 'private',
    bannerUrl: '',
    bannerLink: '',
    bannerTitle: '',
    altText: '',
    breakpoints: DEFAULT_SIDEBAR_AD_BREAKPOINTS,
  },
  middleSlot: {
    enabled: false,
    adType: 'private',
    bannerUrl: '',
    bannerLink: '',
    bannerTitle: '',
    altText: '',
    breakpoints: DEFAULT_SIDEBAR_AD_BREAKPOINTS,
  },
  bottomSlot: {
    enabled: false,
    adType: 'private',
    bannerUrl: '',
    bannerLink: '',
    bannerTitle: '',
    altText: '',
    breakpoints: DEFAULT_SIDEBAR_AD_BREAKPOINTS,
  },
  globalBreakpoints: DEFAULT_SIDEBAR_AD_BREAKPOINTS,
};

export const DEFAULT_AI_SEO_CONFIG: AiSeoConfig = {
  apiKey: '',
  provider: 'gemini',
  model: 'gemini-2.5-flash',
  defaultLanguage: 'hi',
  autoExtractKeywords: true,
  autoGenerateSlug: true,
};

export const DEFAULT_GOOGLE_TRENDS_CONFIG: GoogleTrendsConfig = {
  region: 'IN',
  category: 'all',
  autoSync: true,
  refreshIntervalMinutes: 30,
  lastFetchedAt: '',
  customKeywords: [],
  apiKey: '',
};

export const DEFAULT_HEADER_FOOTER_SETTINGS: HeaderFooterSettings = {
  siteTitle: 'खबरी दोस्त',
  siteTagline: 'KHABARI DOST • भारत का विश्वसनीय हिंदी न्यूज़ पोर्टल',
  showTagline: false,
  showTaglineDesktop: true,
  showTaglineMobile: false,
  footerBannerAd: DEFAULT_FOOTER_BANNER_AD_CONFIG,
  logoUrl: '',
  headerLogoHeight: 52,
  headerTitleCustomPx: 36,
  showSiteTitleText: true,
  footerLogoUrl: '',
  faviconUrl: '',
  contactEmail: 'khabridost.com@gmail.com',
  contactAddress: '',
  contactPhone: '',
  rniNumber: '',
  showRniNumber: false,
  footerTheme: 'light',
  footerAboutHeading: 'खबरी दोस्त • निष्पक्ष पत्रकारिता का संकल्प',
  footerAboutText: 'खबरी दोस्त आपका अपना सच्चा और निष्पक्ष हिंदी न्यूज़ पोर्टल है। यहाँ आपको देश, राजनीति, खेल, मनोरंजन और आपके शहर की हर ताज़ा खबर सबसे पहले और आसान भाषा में मिलती है। हम बिना किसी पक्षपात के सिर्फ सच और जरूरी जानकारी आप तक पहुँचाने के लिए प्रतिबद्ध हैं।',
  footerBrandingPartnerName: 'iTree Network Solutions',
  footerBrandingPartnerUrl: 'https://itreenet.com',
  footerBottomName: 'खबरी दोस्त डिजिटल न्यूज़ नेटवर्क',
  whatsappNewsBulletinUrl: '',
  whatsappNewsBulletinText: 'WhatsApp News Bulletin (WhatsApp Community Channel)',
  headerShowLiveTv: true,
  headerShowEPaper: true,
  headerShowBookmarks: true,
  headerShowNewsTicker: true,
  headerShowMegaMenu: true,
  headerShowSearch: true,
  headerShowAdminButton: true,
  headerShowLiveCoverage: true,
  headerShowLanguageEditions: false,
  languageEditions: [
    {
      id: 'edition-hi',
      name: 'हिंदी',
      langCode: 'hi',
      icon: '',
      url: '/',
      openInNewTab: false,
      enabled: true,
      isCurrent: true,
    },
  ],
  socialLinks: {
    // Filled in by the owner; empty links are hidden on the site.
    whatsappChannel: '',
    whatsappGroup: '',
    telegramChannel: '',
    facebook: '',
    twitter: '',
    youtube: '',
    instagram: '',
    googleNews: '',
  },
  customSocialChannels: [],
  navCategoryOrder: [
    'national',
    'state',
    'politics',
    'business',
    'entertainment',
    'sports',
    'tech',
    'lifestyle',
    'world',
  ],
  disabledCategories: [],
  customCategoryLabels: {},
  customStates: [
    'उत्तर प्रदेश',
    'बिहार',
    'मध्य प्रदेश',
    'राजस्थान',
    'दिल्ली-NCR',
    'महाराष्ट्र',
    'हरियाणा',
    'पंजाब',
    'गुजरात',
    'झारखंड',
    'उत्तराखंड',
    'छत्तीसगढ़',
    'पश्चिम बंगाल',
    'हिमाचल प्रदेश',
  ],
  disabledStates: [],
  legalPolicies: {
    factCheckPolicy: `1. तथ्य-जांच का मूल सिद्धांत (Commitment to Accuracy):
खबरी दोस्त (Khabri Dost) डिजिटल न्यूज़ नेटवर्क में हमारा सर्वोच्च ध्येय वाक्य 'सत्य, निष्पक्षता एवं जन-सरोकार' है। हम सोशल मीडिया पर फैलाई जा रही अफवाहों, भ्रामक दावों, डीपफेक और अपुष्ट सूचनाओं के विरुद्ध जीरो-टॉलरेंस की नीति का पालन करते हैं।

2. चार-चरणीय सत्यापन प्रक्रिया (Four-Stage Verification Protocol):
(क) प्राथमिक स्रोतों की पुष्टि (Primary Source Verification): किसी भी ब्रेकिंग खबर, नीतिगत घोषणा या आपराधिक घटना की रिपोर्टिंग से पूर्व आधिकारिक सरकारी राजपत्र, न्यायालयीन आदेश, पुलिस प्राथमिकी (FIR) अथवा संबंधित पक्ष के आधिकारिक बयान की पड़ताल की जाती है।
(ख) बहु-स्तरीय पुष्टि (Multi-Source Corroboration): विवादास्पद अथवा सनसनीखेज दावों के लिए कम से कम दो स्वतंत्र एवं परस्पर असंबंधित प्राथमिक स्रोतों से पुष्टि अनिवार्य है।
(ग) जमीनी संवाददाताओं द्वारा पड़ताल (Ground Level Fact-Check): देश भर के प्रमुख राज्यों में उपस्थित हमारे मान्यता प्राप्त ब्यूरो प्रतिनिधि जमीनी स्तर पर जाकर दावों की भौतिक पुष्टि करते हैं।
(घ) डिजिटल फोरेंसिक व इमेज जांच (Digital Forensics): वायरल तस्वीरों और वीडियो क्लिप्स के लिए रिवर्स इमेज सर्च, मेटाडेटा विश्लेषण तथा वीडियो टाइमस्टैम्प की तकनीकी जांच की जाती है।

3. समाचार, विश्लेषण एवं विचार का स्पष्ट अंतर (News vs Opinion):
हम निष्पक्ष रिपोर्टिंग और संपादकीय राय (Op-Ed/Opinion) के बीच स्पष्ट सीमा रेखा बनाए रखते हैं। सभी विचारपरक लेखों पर लेखक का नाम, विशेषज्ञता और अस्वीकरण (Disclaimer) स्पष्ट रूप से अंकित होता है ताकि पाठक किसी निजी राय को आधिकारिक समाचार न समझें।

4. सुधार एवं संशोधन नीति (Transparent Correction Policy):
यदि हमारे किसी प्रकाशित समाचार में अनजाने में कोई तथ्यात्मक त्रुटि रह जाती है, तो उसकी सूचना मिलते ही हमारी संपादकीय टीम 24 घंटे के भीतर उस आर्टिकल के शीर्ष पर 'संशोधन नोट (Correction Note)' प्रकाशित करती है। इसमें स्पष्ट किया जाता है कि मूल समाचार में क्या त्रुटि थी, कब संशोधन किया गया और सही तथ्य क्या है।

5. पाठकों द्वारा तथ्य-जांच अनुरोध (Reader Submissions):
पाठक किसी भी संदिग्ध समाचार अथवा सोशल मीडिया पर वायरल दावे की स्वतंत्र पड़ताल के लिए सीधे हमारे संपर्क डेस्क 'khabridost.com@gmail.com' अथवा संपर्क पृष्ठ (Contact Us Page) के माध्यम से जांच का अनुरोध भेज सकते हैं। हमारी फैक्ट-चेक टीम 48 घंटे के भीतर विस्तृत पड़ताल रिपोर्ट प्रकाशित करती है।`,

    editorialEthics: `1. संपादकीय स्वतंत्रता एवं निष्पक्षता (Editorial Independence):
खबरी दोस्त किसी भी राजनीतिक दल, धार्मिक संगठन, कॉरपोरेट घराने अथवा दबाव समूह के प्रभाव से पूर्णतः मुक्त एक स्वतंत्र डिजिटल मीडिया संगठन है। हमारा संपादकीय एजेंडा केवल भारतीय संविधान के मूल्यों, लोकतंत्र और जनता के सरोकारों से निर्देशित होता है।

2. पत्रकारिता के पेशेवर मानक (Professional Standards):
हम निष्पक्ष, संतुलित और तथ्यपरक पत्रकारिता के उच्चतम मानकों का पालन करते हैं। किसी भी आरोप या विवाद की स्थिति में संबंधित सभी पक्षों को अपनी बात रखने का समान अवसर प्रदान करना हमारा अनिवार्य संपादकीय नियम है। एकतरफा अथवा मीडिया ट्रायल आधारित रिपोर्टिंग हमारे सिद्धांतों के विरुद्ध है।

3. 'सशुल्क समाचार' (Paid News) पर पूर्ण प्रतिबंध:
खबरी दोस्त में किसी भी रूप में 'पेड न्यूज़' (Paid News) अथवा छद्म विज्ञापन पूर्णतः प्रतिबंधित है। वाणिज्यिक विज्ञापनों और संपादकीय सामग्री के बीच स्पष्ट दृष्टिगोचर विभाजन रेखा होती है। प्रायोजित सामग्री पर 'Sponsored / Advertisement' का स्पष्ट लेबल लगाया जाता है।

4. हितों का टकराव (Conflict of Interest):
हमारे पत्रकारों एवं संपादकीय कर्मचारियों के लिए यह अनिवार्य है कि वे किसी भी ऐसे विषय, कंपनी अथवा संगठन पर रिपोर्टिंग से अलग रहें, जिसमें उनका कोई प्रत्यक्ष या अप्रत्यक्ष वित्तीय, व्यक्तिगत अथवा पारिवारिक हित जुड़ा हो।

5. संवेदनशील विषयों पर आचार संहिता (Human Dignity & Sensitivity):
आपदा, दुर्घटना, अपराध अथवा व्यक्तिगत त्रासदियों की रिपोर्टिंग करते समय हम मानवीय गरिमा का सर्वोच्च सम्मान करते हैं। पीड़ितों, महिलाओं तथा नाबालिगों की पहचान उजागर न करने से संबंधित भारतीय कानूनों (POCSO, CrPC आदि) का अक्षरशः पालन किया जाता है।

6. स्रोतों की गोपनीयता की सुरक्षा (Source Protection):
जनहित में भ्रष्टाचार अथवा अनियमितताओं का पर्दाफाश करने वाले व्हिसलब्लोअर्स तथा गोपनीय सूत्रों की पहचान को हर हाल में सुरक्षित रखा जाता है।`,

    grievanceRedressal: `सूचना प्रौद्योगिकी (मध्यवर्ती दिशानिर्देश और डिजिटल मीडिया आचार संहिता) नियम, 2021 के नियम 11 के अंतर्गत वैधानिक घोषणा:

1. शिकायत निवारण तंत्र (Grievance Redressal Mechanism):
खबरी दोस्त (Khabri Dost) पोर्टल पर प्रकाशित किसी भी समाचार, लेख, फोटो अथवा वीडियो से संबंधित यदि किसी पाठक, नागरिक अथवा संगठन को कोई शिकायत (तथ्यात्मक त्रुटि, मानहानि, गोपनीयता उल्लंघन, या आचार संहिता उल्लंघन) है, तो वह हमारे प्राधिकृत शिकायत निवारण अधिकारी के समक्ष अपनी औपचारिक शिकायत दर्ज करा सकते हैं।

2. शिकायत निवारण अधिकारी (Grievance Redressal Officer):
शिकायत निवारण अधिकारी का नाम, पदनाम और डाक पता प्रकाशक द्वारा यहां प्रकाशित किया जाएगा। तब तक शिकायतें इस ईमेल पर भेजें: khabridost.com@gmail.com

3. शिकायत दर्ज करने की प्रक्रिया (Filing Procedure):
शिकायतकर्ता को अपनी शिकायत में निम्नलिखित अनिवार्य विवरण प्रदान करना होगा:
(क) शिकायतकर्ता का पूरा नाम, पता, संपर्क नंबर और ईमेल।
(ख) संबंधित समाचार का सटीक वेब लिंक (URL) और प्रकाशन तिथि।
(ग) आपत्तिजनक पैराग्राफ अथवा सामग्री का सटीक उल्लेख।
(घ) आपत्ति का कानूनी/तथ्यात्मक आधार तथा अपने दावे के समर्थन में साक्ष्य/दस्तावेज।
(ङ) यह घोषणा कि दी गई जानकारी शिकायतकर्ता के सर्वोत्तम ज्ञान के अनुसार सत्य है।

4. समयबद्ध निस्तारण की वैधानिक समयसीमा (Timebound Disposal):
- शिकायत प्राप्ति की आधिकारिक अभिस्वीकृति (Acknowledgment): 24 घंटे के भीतर जारी की जाएगी।
- शिकायत की विस्तृत संपादकीय जांच एवं अंतिम निस्तारण (Resolution): प्राप्ति की तिथि से 15 दिनों के भीतर अनिवार्य रूप से पूरा किया जाएगा और शिकायतकर्ता को लिखित निर्णय से अवगत कराया जाएगा।

5. द्वितीय-स्तरीय अपील (Appellate Mechanism):
यदि शिकायतकर्ता 15 दिनों के भीतर दिए गए निवारण से संतुष्ट नहीं हैं, तो वे सूचना एवं प्रसारण मंत्रालय (MIB), भारत सरकार द्वारा मान्यता प्राप्त स्व-नियामक निकाय (Self-Regulatory Body) के समक्ष नियमानुसार अपील दायर कर सकते हैं।`,

    privacyPolicy: `Khabri Dost (खबरी दोस्त) Privacy & Data Protection Policy (अंतिम अद्यतन: 2026)

खबरी दोस्त पाठकों की डिजिटल गोपनीयता का पूर्ण सम्मान करता है। यह नीति स्पष्ट करती है कि जब आप हमारी वेबसाइट (khabridost.com) पर आते हैं, तो आपकी कौन सी जानकारी एकत्रित की जाती है, उसका उपयोग कैसे होता है और आपकी गोपनीयता की सुरक्षा के क्या उपाय हैं। यह नीति भारत के डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम (DPDP Act 2023) तथा वैश्विक गोपनीयता मानकों (GDPR / Google Publisher Policies) के पूर्णतः अनुरूप है।

1. एकत्रित की जाने वाली सामान्य जानकारी (Information We Collect):
(क) लॉग फाइल्स (Log Files): अन्य सभी समाचार पोर्टलों की तरह, खबरी दोस्त मानक लॉग फाइलों का उपयोग करता है। इसमें इंटरनेट प्रोटोकॉल (IP) पते, ब्राउज़र का प्रकार, इंटरनेट सेवा प्रदाता (ISP), दिनांक/समय मोहर, संदर्भित पृष्ठ और क्लिक्स की संख्या शामिल होती है। यह जानकारी किसी भी व्यक्तिगत पहचान योग्य डेटा से जुड़ी नहीं होती है और इसका उपयोग केवल पोर्टल के तकनीकी प्रदर्शन और सर्वर सुरक्षा के लिए किया जाता है।
(ख) स्वैच्छिक जानकारी: जब आप हमारे न्यूज़लेटर की सदस्यता लेते हैं, ब्रेकिंग अलर्ट्स एक्टिवेट करते हैं अथवा संपर्क फॉर्म भरते हैं, तो आपका नाम, ईमेल और मोबाइल नंबर सुरक्षित रूप से केवल संबंधित सेवा प्रदान करने हेतु संग्रहीत किया जाता है।

2. कुकीज़ एवं वेब बीकन्स (Cookies and Web Beacons):
खबरी दोस्त पाठकों की प्राथमिकताओं को रिकॉर्ड करने और वेबसाइट के पेजों को उपयोगकर्ता के ब्राउज़र प्रकार के आधार पर अनुकूलित करने के लिए कुकीज़ का उपयोग करता है। पाठक चाहें तो अपने ब्राउज़र सेटिंग्स से किसी भी समय कुकीज़ को अक्षम (disable) कर सकते हैं।

3. Google AdSense एवं DoubleClick DART कुकी नीति (Third-Party Ad Serving Compliance):
(क) Google हमारी वेबसाइट पर एक आधिकारिक तृतीय-पक्ष विक्रेता (Third-Party Vendor) है। Google हमारी साइट और इंटरनेट पर अन्य साइटों के आपके पूर्व दौरों के आधार पर विज्ञापन प्रदर्शित करने के लिए DART कुकीज़ का उपयोग करता है।
(ख) उपयोगकर्ता Google विज्ञापन और सामग्री नेटवर्क गोपनीयता नीति (Google Ad and Content Network Privacy Policy) पर जाकर DART कुकीज़ के उपयोग से बाहर निकल सकते हैं: https://policies.google.com/technologies/ads
(ग) तीसरे पक्ष के विज्ञापन सर्वर या विज्ञापन नेटवर्क तकनीक का उपयोग करते हैं जो खबरी दोस्त पर दिखाई देने वाले विज्ञापनों और लिंक में उपयोग की जाती हैं। वे स्वचालित रूप से आपका आईपी पता प्राप्त करते हैं। खबरी दोस्त का इन तृतीय-पक्ष विज्ञापनदाताओं द्वारा उपयोग की जाने वाली इन कुकीज़ पर कोई नियंत्रण या पहुंच नहीं है।

4. Google Analytics प्रकटीकरण (Analytics Disclosure):
हम वेबसाइट ट्रैफिक, पृष्ठ दृश्यों (pageviews) और लोकप्रिय विषयों का विश्लेषण करने के लिए Google Analytics का उपयोग करते हैं। यह डेटा पूरी तरह से अनामीकृत (anonymized) होता है और इसका उपयोग केवल पाठकों के लिए उच्च गुणवत्ता वाली समाचार सामग्री तैयार करने के लिए किया जाता है।

5. डेटा सुरक्षा एवं एन्क्रिप्शन (Data Security):
हम पाठकों के डेटा को अनधिकृत पहुंच, परिवर्तन या प्रकटीकरण से बचाने के लिए 256-बिट SSL/TLS एन्क्रिप्शन और सुरक्षित फायरवॉल प्रोटोकॉल का उपयोग करते हैं। हम आपका व्यक्तिगत डेटा कभी भी किसी तीसरे पक्ष को बेचते या किराए पर नहीं देते हैं।

6. बच्चों की ऑनलाइन गोपनीयता सुरक्षा (COPPA Compliance):
खबरी दोस्त 13 वर्ष से कम आयु के बच्चों से जानबूझकर कोई व्यक्तिगत पहचान योग्य जानकारी एकत्र नहीं करता है। यदि माता-पिता या अभिभावक को लगता है कि हमारे डेटाबेस में उनके बच्चे की कोई जानकारी है, तो वे तुरंत हमसे संपर्क करें; हम उसे तत्काल हटा देंगे।

7. डेटा संबंधी अधिकारों हेतु संपर्क (Contact Information):
यदि इस गोपनीयता नीति के संबंध में आपके कोई प्रश्न हैं अथवा आप अपने डेटा को हटाने का अनुरोध करना चाहते हैं, तो कृपया हमारे डेटा संरक्षण डेस्क पर संपर्क करें:
ईमेल: khabridost.com@gmail.com`,

    termsOfService: `खबरी दोस्त (Khabri Dost) - नियम एवं शर्तें (Terms of Service)

1. नियमों की स्वीकृति (Acceptance of Agreement):
खबरी दोस्त (khabridost.com) डिजिटल न्यूज़ पोर्टल का उपयोग करने से पहले कृपया इन नियमों एवं शर्तों को ध्यानपूर्वक पढ़ें। इस वेबसाइट का उपयोग अथवा सामग्री को देखना यह प्रमाणित करता है कि आप इन शर्तों से पूर्णतः सहमत हैं और भारतीय कानूनों के तहत बाध्य होने की सहमति देते हैं।

2. बौद्धिक संपदा एवं कॉपीराइट (Intellectual Property & Copyright):
(क) खबरी दोस्त पर प्रकाशित समस्त सामग्री जिसमें समाचार, विशेष रिपोर्ट, लेख, हेडलाइंस, विश्लेषण, तस्वीरें, ग्राफिक्स, ऑडियो-वीडियो, लोगो तथा लेआउट शामिल हैं, खबरी दोस्त की विशेष बौद्धिक संपदा है और भारतीय कॉपीराइट अधिनियम, 1957 तथा अंतर्राष्ट्रीय कॉपीराइट संधियों द्वारा संरक्षित है।
(ख) संपादकीय अनुमति के बिना इस वेबसाइट की किसी भी सामग्री की व्यावसायिक नकल, स्वचालित वेब-स्क्रैपिंग (Automated Web Scraping), पुनरुत्पादन, सिंडिकेशन अथवा अन्य किसी डिजिटल माध्यम में पुनर्वितरण सख्त वर्जित है। उचित संदर्भ और लाइव बैकलिंक के साथ सीमित निष्पक्ष उपयोग (Fair Dealing) ही अनुमत है।

3. पाठक टिप्पणियां एवं उपयोगकर्ता आचरण (User Comments & Conduct):
(क) पोर्टल के लेखों पर पाठकों द्वारा की जाने वाली टिप्पणियां उनकी व्यक्तिगत राय होती हैं। खबरी दोस्त टिप्पणियों में व्यक्त विचारों के लिए उत्तरदायी नहीं है।
(ख) उपयोगकर्ताओं को ऐसी टिप्पणियां करने की सख्त मनाही है जो मानहानिकारक, अश्लील, भड़काऊ, देश की संप्रभुता या सुरक्षा के विरुद्ध, कॉपीराइट का उल्लंघन करने वाली अथवा किसी समुदाय की धार्मिक भावनाओं को आहत करने वाली हों।
(ग) संपादकीय टीम को बिना कोई पूर्व सूचना दिए किसी भी अनुचित अथवा स्पैम टिप्पणी को हटाने तथा संबंधित उपयोगकर्ता को ब्लॉक करने का पूर्ण अधिकार सुरक्षित है।

4. सामग्री अस्वीकरण (Editorial & Information Disclaimer):
(क) खबरी दोस्त निष्पक्ष, सटीक और समय पर समाचार प्रदान करने के लिए हर संभव प्रयास करता है। तथापि, डिजिटल पोर्टल पर उपलब्ध सामग्री सामान्य जन-जागरूकता और सूचनात्मक उद्देश्य के लिए है।
(ख) शेयर बाजार, वित्तीय निवेश, कानूनी अथवा चिकित्सा संबंधी समाचारों को पेशेवर वित्तीय या चिकित्सीय सलाह नहीं माना जाना चाहिए। पाठकों को सलाह दी जाती है कि वे कोई भी वित्तीय या व्यक्तिगत निर्णय लेने से पूर्व संबंधित विशेषज्ञ से परामर्श लें।

5. तृतीय-पक्ष वेबसाइटों के लिंक (Third-Party External Links):
हमारे पोर्टल पर पाठकों के संदर्भ हेतु अन्य वेबसाइटों अथवा आधिकारिक पोर्टलों के हाइपरलिंक्स हो सकते हैं। उन बाहरी वेबसाइटों की सामग्री, सटीकता अथवा उनकी गोपनीयता नीतियों पर खबरी दोस्त का कोई नियंत्रण नहीं है।

6. दायित्व की सीमा (Limitation of Liability):
खबरी दोस्त अथवा उसके संपादक, लेखक एवं कर्मचारी पोर्टल के उपयोग, तकनीकी व्यवधान, सर्वर डाउनटाइम अथवा प्रकाशित सामग्री पर विश्वास करने से होने वाले किसी भी प्रत्यक्ष, अप्रत्यक्ष या आकस्मिक नुकसान के लिए उत्तरदायी नहीं होंगे।

7. अधिकार क्षेत्र एवं कानूनी क्षेत्राधिकार (Governing Law & Legal Jurisdiction):
ये नियम एवं शर्तें भारत के गणराज्य के कानूनों द्वारा शासित होंगी। खबरी दोस्त के उपयोग से संबंधित किसी भी विवाद या दावे का निपटारा केवल नई दिल्ली, भारत स्थित सक्षम न्यायालयों के अनन्य क्षेत्राधिकार के अंतर्गत होगा।`,

    disclaimer: `खबरी दोस्त (Khabri Dost) - अस्वीकरण एवं उपयोग नीति (Disclaimer)

1. सामान्य सूचनात्मक उद्देश्य (General Information Only):
खबरी दोस्त (khabridost.com) पर प्रकाशित समस्त समाचार, विश्लेषण, संपादकीय, रिपोर्ट, आंकड़े और तस्वीरें केवल सामान्य जन-सूचना, शिक्षा और जागरूकता के उद्देश्य से प्रस्तुत की जाती हैं। यद्यपि हम सटीकता और समयबद्धता सुनिश्चित करने के लिए हर संभव प्रयास करते हैं, फिर भी किसी अनजाने में हुई चूक या मानवीय त्रुटि के लिए पूर्ण कानूनी गारंटी नहीं दी जा सकती।

2. वित्तीय एवं निवेश संबंधी अस्वीकरण (Financial & Market Disclaimer):
पोर्टल के बिज़नेस, अर्थव्यवस्था और शेयर बाजार अनुभाग में प्रकाशित कोई भी लेख, स्टॉक विश्लेषण, म्यूचुअल फंड समीक्षा अथवा क्रिप्टोकरेंसी से संबंधित समाचार वित्तीय या निवेश सलाह (Investment Advice) नहीं है। शेयर बाज़ार अथवा किसी भी वित्तीय साधन में निवेश बाजार जोखिमों के अधीन है। कोई भी वित्तीय निर्णय लेने से पहले सेबी (SEBI) पंजीकृत वित्तीय सलाहकार से परामर्श अवश्य लें।

3. स्वास्थ्य एवं चिकित्सा अस्वीकरण (Health & Medical Disclaimer):
जीवनशैली, स्वास्थ्य और फिटनेस से जुड़े लेख केवल सामान्य जानकारी के लिए हैं। इन्हें किसी योग्य चिकित्सक या स्वास्थ्य विशेषज्ञ की चिकित्सीय सलाह, निदान अथवा उपचार का विकल्प न माना जाए।

4. तृतीय-पक्ष लिंक एवं बाह्य वेबसाइटें (Third-Party External Links):
हमारी वेबसाइट पर पाठकों की सुविधा के लिए अन्य वेबसाइटों, सरकारी पोर्टलों अथवा संदर्भ स्रोतों के लिंक हो सकते हैं। खबरी दोस्त का इन बाहरी वेबसाइटों की सामग्री, कार्यप्रणाली अथवा उनकी गोपनीयता नीतियों पर कोई नियंत्रण या उत्तरदायित्व नहीं है।

5. निष्पक्ष उपयोग अस्वीकरण (Fair Dealing / Fair Use Notice):
इस पोर्टल पर प्रकाशित कुछ रिपोर्टों में जनहित, समाचार समीक्षा, आलोचना अथवा शोध के उद्देश्य से आवश्यक संदर्भ सामग्री का निष्पक्ष उपयोग (Fair Use under Section 52 of Indian Copyright Act, 1957) किया जा सकता है। सर्वाधिकार संबंधित मूल स्वामियों के पास सुरक्षित हैं।`,

    correctionPolicy: `खबरी दोस्त (Khabri Dost) - सुधार एवं संशोधन नीति (Corrections Policy)

1. सत्यता एवं पारदर्शिता के प्रति प्रतिबद्धता (Commitment to Accuracy):
खबरी दोस्त अपने पाठकों को निष्पक्ष और सटीक समाचार उपलब्ध कराने के लिए समर्पित है। हमारा सिद्धांत है कि गलतियों को छिपाने के बजाय उन्हें तुरंत और पारदर्शी तरीके से सुधारना ही एक जिम्मेदार मीडिया संस्थान की असली पहचान है।

2. सुधार की प्रक्रिया (Correction Workflow):
(क) यदि किसी प्रकाशित लेख में तथ्यात्मक त्रुटि, वर्तनी की बड़ी चूक, गलत नाम, पद अथवा आंकड़ों की गलती पाई जाती है, तो हमारी संपादकीय टीम द्वारा 24 घंटे के भीतर आवश्यक संशोधन किया जाता है।
(ख) सामान्य सुधार (Typo): यदि कोई सामान्य वर्तनी या व्याकरण सुधार है जिससे समाचार के अर्थ पर प्रभाव नहीं पड़ता, तो उसे बिना विशेष नोट के सुधारा जा सकता है।
(ग) वास्तविक तथ्यात्मक सुधार (Substantive Correction): यदि समाचार के मूल अर्थ, आंकड़ों या किसी व्यक्ति/संस्था पर लगे आरोपों से जुड़ा तथ्य सुधारा जाता है, तो आर्टिकल के शीर्ष पर स्पष्ट रूप से 'संशोधन नोट (Correction Note)' अंकित किया जाता है। इस नोट में संशोधन की तिथि, समय और मूल त्रुटि का स्पष्ट विवरण होता है।

3. खंडन एवं अधिकार का प्रत्युत्तर (Right of Reply):
यदि किसी व्यक्ति, संस्थान अथवा कंपनी को लगता है कि हमारे किसी समाचार में उनकी छवि या पक्ष को गलत तरीके से पेश किया गया है, तो वे अपना पक्ष हमारे संपादकीय डेस्क (khabridost.com@gmail.com) पर भेज सकते हैं। सत्यापन के पश्चात उनके आधिकारिक पक्ष को समाचार के साथ प्रमुखता से शामिल किया जाएगा।

4. समाचार वापसी नीति (Retraction Policy):
यदि कोई प्रकाशित समाचार पूरी तरह से अपुष्ट, भ्रामक अथवा कानूनी रूप से अस्वीकार्य पाया जाता है, तो उसे तत्काल वापस (Retract) लिया जाता है और उसके स्थान पर संपादकीय क्षमा-याचना एवं वापसी का स्पष्ट कारण प्रकाशित किया जाता है।`,

    dmcaNotice: `खबरी दोस्त (Khabri Dost) - कॉपीराइट उल्लंघन एवं DMCA नीति (Copyright & Takedown Notice)

1. बौद्धिक संपदा का सम्मान (Intellectual Property Rights):
खबरी दोस्त (Khabri Dost) अन्य सभी रचनाकारों, छायाकारों, लेखकों और संस्थानों के बौद्धिक संपदा अधिकारों का पूर्ण सम्मान करता है। हमारा नीतिगत नियम है कि कॉपीराइट उल्लंघन की किसी भी वैध सूचना पर त्वरित संज्ञान लिया जाए।

2. कॉपीराइट उल्लंघन की शिकायत दर्ज करना (DMCA / Copyright Takedown Procedure):
यदि आप किसी सामग्री के वैधानिक कॉपीराइट स्वामी हैं और आपको लगता है कि खबरी दोस्त पर प्रकाशित कोई तस्वीर, वीडियो, पाठ्य सामग्री अथवा ग्राफिक्स आपके कॉपीराइट का उल्लंघन करता है, तो आप हमारे प्राधिकृत कॉपीराइट एजेंट को लिखित में निम्नलिखित विवरणों के साथ नोटिस भेज सकते हैं:
(क) कॉपीराइट स्वामी अथवा उनके अधिकृत प्रतिनिधि के हस्ताक्षर।
(ख) जिस मूल कृति का उल्लंघन हुआ है, उसका सटीक विवरण एवं कॉपीराइट पंजीकरण प्रमाण।
(ग) खबरी दोस्त पर उल्लंघनकारी सामग्री का सटीक वेब पता (URL)।
(घ) आपका पूरा नाम, डाक पता, टेलीफोन नंबर और आधिकारिक ईमेल।
(ङ) एक सद्भावनापूर्ण बयान कि संबंधित सामग्री का उपयोग कॉपीराइट स्वामी, उनके एजेंट अथवा कानून द्वारा अधिकृत नहीं है।
(च) शपथपूर्वक यह बयान कि नोटिस में दी गई जानकारी सत्य है और आप कॉपीराइट के वैधानिक स्वामी हैं।

3. प्राधिकृत विधिक एवं कॉपीराइट डेस्क (Designated Legal Agent):
- ईमेल: khabridost.com@gmail.com
- संज्ञान समयसीमा: वैध नोटिस प्राप्ति के 48 घंटे के भीतर समीक्षा कर उल्लंघनकारी सामग्री को हटा दिया जाता है।`,

    cookiePolicy: `खबरी दोस्त (Khabri Dost) - कुकीज़ एवं डेटा ट्रैकिंग नीति (Cookie Policy)

1. कुकीज़ क्या हैं? (What Are Cookies):
कुकीज़ छोटी टेक्स्ट फाइलें होती हैं जो वेबसाइट पर आने पर आपके कंप्यूटर, स्मार्टफोन या टैबलेट के ब्राउज़र में सुरक्षित रूप से सहेजी जाती हैं। इनका उपयोग वेबसाइट के सुचारू संचालन, उपयोगकर्ता अनुभव को बेहतर बनाने, फ़ॉन्ट प्राथमिकताओं को याद रखने तथा प्रासंगिक सामग्री और विज्ञापन प्रदर्शित करने के लिए किया जाता है।

2. हम किन कुकीज़ का उपयोग करते हैं? (Categories of Cookies We Use):
(क) आवश्यक तकनीकी कुकीज़ (Strictly Necessary Cookies): ये कुकीज़ वेबसाइट की बुनियादी कार्यप्रणाली जैसे पेज नेविगेशन, सुरक्षित लॉगिन, फ़ॉन्ट आकार समायोजन और सत्र प्रबंधन के लिए अनिवार्य हैं।
(ख) वरीयता कुकीज़ (Preference Cookies): ये आपके द्वारा चुने गए विकल्पों जैसे पसंदीदा राज्य, फ़ॉन्ट आकार (A/A+/A++) और बुकमार्क किए गए समाचारों को याद रखती हैं।
(ग) विश्लेषणात्मक कुकीज़ (Analytics Cookies): हम Google Analytics का उपयोग करके यह समझते हैं कि पाठक किन समाचारों को अधिक पसंद कर रहे हैं और वेबसाइट का ट्रैफ़िक कैसा है। यह सारा डेटा अनामीकृत (Anonymized) होता है।
(घ) विज्ञापन एवं मार्केटिंग कुकीज़ (Advertising Cookies): Google AdSense और प्रमाणित विज्ञापन नेटवर्क आपकी प्राथमिकताओं और रुचियों के अनुरूप विज्ञापन प्रदर्शित करने के लिए कुकीज़ का उपयोग करते हैं।

3. Google AdSense एवं DART कुकी प्रकटीकरण (Third-Party Ad Serving):
(क) Google हमारी वेबसाइट पर विज्ञापनों के वितरण के लिए DART कुकीज़ का उपयोग कर सकता है।
(ख) पाठक Google की विज्ञापन गोपनीयता सेटिंग्स पर जाकर रुचि-आधारित विज्ञापनों से बाहर निकल (opt-out) सकते हैं: https://policies.google.com/technologies/ads

4. कुकीज़ को नियंत्रित अथवा अक्षम करने का तरीका (How to Manage & Disable Cookies):
पाठक अपने वेब ब्राउज़र (Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge) की सेटिंग्स में जाकर किसी भी समय कुकीज़ को ब्लॉक, डिलीट या नियंत्रित कर सकते हैं। कृपया ध्यान दें कि आवश्यक कुकीज़ को बंद करने से वेबसाइट की कुछ सुविधाएं प्रभावित हो सकती हैं।

5. संपर्क एवं सहायता (Cookie Inquiries):
यदि इस कुकी नीति के संबंध में आपके पास कोई प्रश्न है, तो आप हमारे तकनीकी सहायता डेस्क पर संपर्क कर सकते हैं:
ईमेल: khabridost.com@gmail.com`,
  },
};

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSectionsConfig = {
  heroSlider: true,
  liveVideoBulletin: true,
  liveFeedCoverage: false, // Hidden from homepage by default as requested ("yha se hta do")
  headerLiveFeedLink: true, // Visible in Header navigation menu to open Live Feed in Page Style
  briefsTicker: true,
  trendingTopics: true,
  webStories: true,
  photoGallery: true,
  categoryBlocks: true,
  morningCapsule: true,
};

export const DEFAULT_GOOGLE_SERVICES: GoogleServicesConfig = {
  // Real IDs are entered by the owner in Admin › Integrations.
  googleAnalyticsId: '',
  searchConsoleVerification: '',
  googleTagManagerId: '',
  adsenseClientId: '',
  adsenseAutoAds: false,
  adsenseStatus: 'pending',
};

export const DEFAULT_SPEED_WEB_VITALS: SpeedAndWebVitalsConfig = {
  enableLazyLoading: true,
  enableWebpOptimization: true,
  enableDnsPrefetch: true,
  enableScriptDeferral: true,
  targetLcpMs: 1200,
  targetFidMs: 45,
  targetCls: 0.02,
  currentScore: 0, // not measured
};

export const DEFAULT_ADVANCED_SEO: AdvancedSeoConfig = {
  defaultMetaTitle: 'खबरी दोस्त (Khabri Dost) - निष्पक्ष, निर्भीक, सबसे आगे | ताज़ा हिंदी समाचार',
  defaultMetaDescription: 'खबरी दोस्त भारत का विश्वसनीय हिंदी न्यूज़ मंच है। देश-दुनिया, राजनीति, खेल, बिज़नेस, तकनीक और आम जनजीवन की सबसे ताज़ा व सटीक ख़बरें।',
  defaultFocusKeywords: 'हिंदी समाचार, ताज़ा ख़बरें, Khabri Dost, Breaking News Hindi, भारत न्यूज़',
  canonicalDomain: 'https://khabridost.com',
  newsOrganizationSchema: true,
  newsArticleSchema: true,
  breadcrumbSchema: true,
  robotsDirectives: 'User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /#login\nSitemap: https://khabridost.com/sitemap.xml',
  brokenLinkCheck: {
    totalChecked: 0,
    brokenCount: 0,
    lastAuditTime: '',
    status: 'healthy',
  },
};

export const DEFAULT_MOBILE_SETTINGS: MobileSettingsConfig = {
  mobileScale: 'normal',
  stickyMobileBottomNav: true,
  mobileImageQuality: 'balanced',
  touchFriendlyPadding: true,
};

export const DEFAULT_API_CONFIG: ApiConfiguration = {
  geminiApiKey: '',
  openaiApiKey: '',
  anthropicApiKey: '',
  googleTrendsApiKey: '',
  activeAiProvider: 'gemini',
  googleTrendsRegion: 'IN',
  googleTrendsLanguage: 'hi',
  googleTrendsAutoRefresh: true,
  googleTrendsRefreshIntervalMinutes: 15,
};

export const DEFAULT_EPAPER_SETTINGS: EPaperSettings = {
  // Empty until the newsroom uploads its own edition PDF.
  customPdfUrl: '',
  customPdfTitle: '',
  customPdfEdition: '',
  customPdfDate: '',
  customPdfPageCount: 0,
  featuredHeadline: '',
  allowDownload: true,
  allowShare: true,
  allowPrint: true,
  price: '',
  issueNumber: '',
  activeEditionCode: 'national',
  activeEditionDate: '',
  editionsList: [],
};

export const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  apiConfig: DEFAULT_API_CONFIG,
  headerFooter: DEFAULT_HEADER_FOOTER_SETTINGS,
  homepageSections: DEFAULT_HOMEPAGE_SECTIONS,
  googleServices: DEFAULT_GOOGLE_SERVICES,
  speedAndWebVitals: DEFAULT_SPEED_WEB_VITALS,
  advancedSeoSettings: DEFAULT_ADVANCED_SEO,
  mobileSettings: DEFAULT_MOBILE_SETTINGS,
  tickerSpeed: 'slow',
  tickerSpeedSeconds: 90,
  liveVideoSectionEnabled: false,
  liveVideoYoutubeId: '',
  liveVideoTitle: '',
  liveFeedCoverageEnabled: false,
  headerLiveFeedLinkEnabled: true,
  trendingTopics: [],
  pinnedTrendingArticleIds: [],
  spotlightLayout: DEFAULT_SPOTLIGHT_LAYOUT,
  displayOptions: {
    showExcerptOnMobile: false,
    showAuthor: true,
    showDate: true,
    showViews: true,
    showLocation: true,
    showBookmark: true,
    showShare: true,
    showReadLater: true,
    cardStyle: 'compact',
  },
  articleMetaSettings: DEFAULT_ARTICLE_META_SETTINGS,
  articlePageConfig: DEFAULT_ARTICLE_PAGE_CONFIG,
  mobileStickyBar: DEFAULT_MOBILE_STICKY_BAR_CONFIG,
  sidebarWidgets: DEFAULT_ARTICLE_SIDEBAR_WIDGETS,
  typography: {
    defaultFontFamily: "'Noto Sans Devanagari', 'Noto Sans', sans-serif",
    defaultFontWeight: 400,
    globalLineHeight: 1.6,
    globalLetterSpacing: 0,
    globalDesktopFontSize: 16,
    globalMobileFontSize: 15,
    sections: {},
    headerFont: "'Noto Sans Devanagari', 'Noto Sans', sans-serif",
    footerFont: "'Noto Sans Devanagari', 'Noto Sans', sans-serif",
    headlineFont: "'Noto Sans Devanagari', 'Noto Sans', sans-serif",
    bodyFont: "'Noto Sans Devanagari', 'Noto Sans', sans-serif",
    metaFont: "'Noto Sans Devanagari', 'Noto Sans', sans-serif",
    headlineWeight: 700,
    bodyWeight: 400,
    mobileScale: 'normal',
    baseSize: 'normal',
    headingSize: 'normal',
    titleSize: 'normal',
    contentSize: 'normal',
    archiveSize: 'normal',
    metaSize: 'normal',
    headerFontSize: 'normal',
    footerFontSize: 'normal',
    homepageTitleSize: 'normal',
    articleTitleSize: 'normal',
    articleTitleDesktopPx: 32,
    articleTitleMobilePx: 26,
    articleLeadSubtitlePx: 18,
    articleBodyFontSizePx: 17,
    articleBodyLineHeight: 1.75,
    articleExcerptSize: 'normal',
    metaDescriptionSize: 'normal',
    customScaleFont: 1.0,
    sizeHeadingScale: 1.0,
    sizeTitleScale: 1.0,
    sizeContentScale: 1.0,
    sizeArchiveScale: 1.0,
    sizeMetaScale: 1.0,
    sizeHeaderScale: 1.0,
    sizeFooterScale: 1.0,
    sizeHomepageTitleScale: 1.0,
    sizeArticleTitleScale: 1.0,
    sizeExcerptScale: 1.0,
    sizeMetaDescScale: 1.0,
    mobileSidebarFontScale: 1.0,
    headerLogoHeightPx: 52,
    headerTitleCustomPx: 36,
    navLinkFontSizePx: 14,
    tickerFontSizePx: 13,
    sectionHeadingPx: 20,
    heroTitlePx: 26,
    gridCardTitlePx: 16,
    gridCardExcerptPx: 13,
    cardMetaFontSizePx: 11,
    relatedHeadingSize: 'normal',
    relatedHeadingCustomPx: 18,
    relatedCategoryBadgePx: 12,
    relatedCardTitlePx: 15,
    sidebarHeadingPx: 15,
    sidebarItemTitlePx: 13,
    footerHeadingPx: 16,
    footerTextPx: 13,
    baseFontSizePx: 16,
  },
  sharePlatforms: {
    whatsapp: true,
    telegram: true,
    twitter: true,
    facebook: true,
    copyLink: true,
    googleNews: true,
  },
  adSettings: {
    showTopAd: true,
    showMidContentAd: true,
    showBottomAd: true,
    showSidebarAd: true,
    topAdType: 'adsense',
    sidebarAdType: 'private',
    privateBannerUrl: '',
    privateBannerLink: '',
    privateBannerTitle: '',
    customScriptOrHtml: '',
    responsiveBreakpoints: {
      leaderboard: DEFAULT_ARTICLE_BANNER_BREAKPOINTS,
      inContent: DEFAULT_ARTICLE_BANNER_BREAKPOINTS,
      sidebar: DEFAULT_SIDEBAR_AD_BREAKPOINTS,
      bottom: DEFAULT_ARTICLE_BANNER_BREAKPOINTS,
    },
  },
  customPhotoStories: [],
  sidebarAdsConfig: DEFAULT_SIDEBAR_ADS_CONFIG,
  popupConfig: DEFAULT_POPUP_CONFIG,
  mobileSidebarMenu: DEFAULT_MOBILE_SIDEBAR_MENU,
  epaperSettings: DEFAULT_EPAPER_SETTINGS,
  footerBannerAd: DEFAULT_FOOTER_BANNER_AD_CONFIG,
  desktopStickyAd: DEFAULT_DESKTOP_STICKY_AD_CONFIG,
  mobileBottomNav: DEFAULT_MOBILE_BOTTOM_NAV_CONFIG,
  headlineStyling: DEFAULT_HEADLINE_STYLING_CONFIG,
  linkStyling: DEFAULT_LINK_STYLING_CONFIG,
  trendingConfig: DEFAULT_TRENDING_CONFIG,
};

export const DEFAULT_MEDIA_FOLDERS: MediaFolder[] = [
  {
    id: 'folder-hero',
    name: 'Hero',
    path: 'Hero',
    parentId: null,
    description: 'Hero banners, top carousels, and spotlight breaking visuals',
    color: '#dc2626',
    icon: 'Flame',
    isSystem: true,
  },
  {
    id: 'folder-hero-breaking',
    name: 'Breaking',
    path: 'Hero/Breaking',
    parentId: 'folder-hero',
    description: 'Live breaking news hero spotlight cards',
    color: '#ef4444',
    icon: 'Zap',
    isSystem: true,
  },
  {
    id: 'folder-hero-features',
    name: 'Features',
    path: 'Hero/Features',
    parentId: 'folder-hero',
    description: 'Weekly in-depth special investigative hero banners',
    color: '#f97316',
    icon: 'Sparkles',
    isSystem: true,
  },
  {
    id: 'folder-gallery',
    name: 'Gallery',
    path: 'Gallery',
    parentId: null,
    description: 'Photo galleries, press albums, and on-ground photoreports',
    color: '#2563eb',
    icon: 'Image',
    isSystem: true,
  },
  {
    id: 'folder-gallery-events',
    name: 'Events & Rallies',
    path: 'Gallery/Events & Rallies',
    parentId: 'folder-gallery',
    description: 'Political rallies, public conferences, and national events',
    color: '#3b82f6',
    icon: 'Users',
    isSystem: true,
  },
  {
    id: 'folder-gallery-ground',
    name: 'Ground Reports',
    path: 'Gallery/Ground Reports',
    parentId: 'folder-gallery',
    description: 'Correspondent photos from districts and state bureaus',
    color: '#60a5fa',
    icon: 'Camera',
    isSystem: true,
  },
  {
    id: 'folder-author-icons',
    name: 'Author Icons',
    path: 'Author Icons',
    parentId: null,
    description: 'Author avatars, reporter headshots, and editorial column badges',
    color: '#7c3aed',
    icon: 'Users',
    isSystem: true,
  },
  {
    id: 'folder-infographics',
    name: 'Infographics',
    path: 'Infographics',
    parentId: null,
    description: 'Election seat charts, budget graphs, weather maps, data graphics',
    color: '#059669',
    icon: 'BarChart2',
    isSystem: true,
  },
  {
    id: 'folder-commercial',
    name: 'Commercial & Ads',
    path: 'Commercial & Ads',
    parentId: null,
    description: 'Header leaderboard ads, sidebar sponsor slots, and branding banners',
    color: '#d97706',
    icon: 'DollarSign',
    isSystem: true,
  },
];
