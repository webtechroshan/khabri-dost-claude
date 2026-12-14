import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback, lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useNewsPortalData } from './hooks/useNewsPortalData';

// Layout & Core Views
const LiveFeedPageView = lazy(() => import('./components/LiveFeedPageView').then((m) => ({ default: m.LiveFeedPageView })));
const SubmitNewsPageView = lazy(() => import('./components/SubmitNewsPageView').then((m) => ({ default: m.SubmitNewsPageView })));
import type { LegalPolicyType } from './components/LegalPolicyPageView';
const LegalPolicyPageView = lazy(() => import('./components/LegalPolicyPageView').then((m) => ({ default: m.LegalPolicyPageView })));
import { parseRoute, buildPath, legacyRedirect, POLICY_PATHS, type PolicyKey } from './utils/routes';
import { matchRedirect } from './utils/redirects';
import { ListingPageView } from './components/ListingPageView';
import { NotFoundView } from './components/NotFoundView';
import { useDocumentHead } from './hooks/useDocumentHead';
import { SiteHeader } from './components/site/SiteHeader';
import { SiteFooter } from './components/site/SiteFooter';
import { AnnouncementBar, CookieNotice, MaintenancePage } from './components/site/Notices';
import { ShortsView } from './components/site/Media';
import { AdOptions, AdPlacement, StickyAdDock, adKind } from './components/site/AdPlacement';
const TeamPage = lazy(() => import('./components/site/TeamPage').then((m) => ({ default: m.TeamPage })));
import { HomeView } from './components/site/HomeView';
import { ArticleView } from './components/site/ArticleView';
import { categoryLabel, articleHref } from './components/site/format';
import { themeOf, themeRootAttrs } from './utils/themeOptions';
import { loadFont } from './utils/fonts';
import { isOwnerEmail } from './utils/roles';
import { publishedTime, isArticlePubliclyVisible } from './utils/articleVisibility';
import { fetchPublicArticle, loadNewsService } from './services/publicApi';
const ArchivePageView = lazy(() => import('./components/ArchivePageView').then((m) => ({ default: m.ArchivePageView })));
const EPaperPageView = lazy(() => import('./components/EPaperPageView').then((m) => ({ default: m.EPaperPageView })));

// Homepage Components
import { NotificationToast } from './components/NotificationToast';

// Navigation & Bars

// Modals
const StaffLoginModal = lazy(() => import('./components/StaffLoginModal').then((m) => ({ default: m.StaffLoginModal })));
const NewsroomApp = lazy(() => import('./components/newsroom/NewsroomApp').then((m) => ({ default: m.NewsroomApp })));

// Types & Data
import { NewsArticle, NewsCategory } from './types/news';
import { setTaxonomy, taxonomyFrom, storyCategories } from './utils/subcategories';

// Icons & Utilities
import { useGoogleServices } from './utils/useGoogleServices';
import { BreakingOptions, isBreakingNow } from './utils/breaking';
import { categoryCss } from './utils/categoryStyle';

/**
 * NewsPortalMain
 * Primary application controller for Khabri Dost news portal.
 * Orchestrates views, navigation, elastic touch gestures, dynamic typography, and admin integration.
 */
/** Darken a #rrggbb colour by multiplying each channel (0–1). Returns the input if it is not hex. */
function shadeHex(hex: string, factor: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = (shift: number) => Math.max(0, Math.min(255, Math.round(((n >> shift) & 255) * factor)));
  return `#${[16, 8, 0].map((sh) => ch(sh).toString(16).padStart(2, '0')).join('')}`;
}

function NewsPortalMain() {
  const { user, isStaff, isAdmin, isEditor, loading: authLoading, staffSession, logoutStaff } = useAuth();
  const [currentCategory, setCurrentCategory] = useState<NewsCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Dedicated View Navigation
  const [currentView, setCurrentView] = useState<
    | 'home'
    | 'article'
    | 'live-feed'
    | 'contact'
    | 'about'
    | 'legal'
    | 'submit-news'
    | 'archive'
    | 'epaper'
    | 'author'
    | 'tag'
    | 'videos'
    | 'shorts'
    | 'team'
    | 'not-found'
  >('home');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  // Modals Visibility
  const [showAdminBackend, setShowAdminBackend] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<string>('dashboard');
  const [showStaffLogin, setShowStaffLogin] = useState(false);
  const [activeLegalPolicyType, setActiveLegalPolicyType] = useState<LegalPolicyType>('privacy');
  const fontSize = 'normal' as const;

  // Extracted Data & Cloud Sync Hook
  const {
    articles,
    staffArticles,
    loading,
    portalSettings,
    saveSettingsPatch,
    mediaAssets,
    handleAddMedia,
    handleUpdateMedia,
    handleDeleteMedia,
    editorialUsers,
    handleAddEditorialUser,
    handleUpdateEditorialUser,
    handleDeleteEditorialUser,
    liveBlogs,
    liveLoaded,
    activeLiveBlog,
    setActiveLiveBlog,
    handleAddLiveBlog,
    handleUpdateLiveBlog,
    handleDeleteLiveBlog,
    contactInquiries,
    handleAddContactInquiry,
    handleUpdateInquiryStatus,
    handleDeleteInquiry,
    citizenSubmissions,
    handleAddCitizenSubmission,
    handleUpdateCitizenSubmissionStatus,
    handleDeleteCitizenSubmission,
    activePushToast,
    setActivePushToast,
    handleSaveArticle,
    handleDeleteArticle,
  } = useNewsPortalData({ user, isAdmin, isStaff, isEditor, currentCategory, liveRealtime: isStaff || currentView === 'live-feed' });

  // Admin-made categories and sections (settings): set during render, before routes or menus read them.
  const taxonomyKey = useMemo(() => {
    const t = taxonomyFrom(portalSettings.headerFooter);
    setTaxonomy(t);
    return JSON.stringify([t.categories, t.subs]);
  }, [portalSettings.headerFooter]);

  // Open Admin Backend helper
  // Typography is fixed by the design system (src/index.css): Noto Sans Devanagari + Noto Sans.
  // Older saved font choices in settings are intentionally ignored.


  // Dynamic Brand Customizer: Theme Colors, Document Title, Meta Tags & Favicon
  useEffect(() => {
    const root = document.documentElement;
    const hf = portalSettings?.headerFooter;
    const brandColor = hf?.primaryBrandColor || '#dc2626';
    const secondaryColor = hf?.secondaryBrandColor || '#2563eb';

    // Set CSS brand variables
    root.style.setProperty('--brand-red', brandColor);
    root.style.setProperty('--brand-primary', brandColor);
    root.style.setProperty('--brand-secondary', secondaryColor);
    root.style.setProperty('--brand-red-hover', `${brandColor}e6`);
    // Darker shades for text on white and hover states (keeps 4.5:1 contrast for links).
    root.style.setProperty('--brand-ink', shadeHex(brandColor, 0.82));
    root.style.setProperty('--brand-deep', shadeHex(brandColor, 0.7));

    // Category colours (Settings → Menus & categories): one small style sheet.
    let cats = document.getElementById('kd-cat-colors');
    if (!cats) {
      cats = document.createElement('style');
      cats.id = 'kd-cat-colors';
      document.head.appendChild(cats);
    }
    cats.textContent = categoryCss(hf?.categoryColors);

    // <title> and meta tags: useDocumentHead.

    // Dynamic Favicon
    if (hf?.faviconUrl) {
      let favicon = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (!favicon) {
        favicon = document.createElement('link');
        favicon.rel = 'icon';
        document.getElementsByTagName('head')[0].appendChild(favicon);
      }
      favicon.href = hf.faviconUrl;
    }
  }, [portalSettings?.headerFooter, currentView]);

  // Theme options that are pure styling: data attributes and CSS variables on <html> (Settings → theme tabs).
  const theme = useMemo(() => themeOf(portalSettings), [portalSettings?.themeOptions]);
  const breakingOptions = useMemo(() => ({ label: String(theme.breakingLabel), hours: Number(theme.breakingHours) }), [theme]);
  const adOptions = useMemo(() => ({ label: String(theme.adLabel), hidden: theme.adHideStaff === true && isStaff }), [theme, isStaff]);
  useEffect(() => {
    const root = document.documentElement;
    const { data, vars } = themeRootAttrs(theme);
    Object.entries(data).forEach(([k, v]) => (root.dataset[k] = v));
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    loadFont(String(theme.fontBody));
    loadFont(String(theme.fontHead));
  }, [theme]);
  // Smart sticky: mark the scroll direction so CSS can slide the category bar away while reading down.
  useEffect(() => {
    if (!theme.stickyNav || !theme.smartSticky) return;
    const root = document.documentElement;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      root.dataset.kdScroll = y > last && y > 240 ? 'down' : 'up';
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      delete root.dataset.kdScroll;
    };
  }, [theme.stickyNav, theme.smartSticky]);

  // Google Services injection
  useGoogleServices(portalSettings, {
    path:
      currentView === 'article' && activeArticle
        ? `/article/${activeArticle.id}`
        : `/${currentView === 'home' ? '' : currentView}`,
    title: currentView === 'article' && activeArticle ? activeArticle.title : document.title,
  });

  // ---------------------------------------------------------------------------
  // Routing: the address bar is the source of truth (see src/utils/routes.ts).
  // URL → state on load and Back/Forward; state → URL whenever the reader navigates.
  // ---------------------------------------------------------------------------
  const [pendingArticleId, setPendingArticleId] = useState<string | null>(null);
  const [listingValue, setListingValue] = useState<string>('');
  const [pageNumber, setPageNumber] = useState(1);
  const [subCategory, setSubCategory] = useState('');
  const applyingUrl = useRef(false);

  // SEO → Redirects: links followed inside the app (the server answers direct visits itself).
  const redirectsRef = useRef<unknown>(null);
  redirectsRef.current = portalSettings?.redirects;
  const applyLocation = useCallback(() => {
    const { pathname, search, hash } = window.location;
    const rule = matchRedirect(redirectsRef.current, pathname);
    if (rule && rule.type !== 410) {
      window.location.replace(rule.to.trim());
      return;
    }
    const redirect = legacyRedirect(pathname, search, hash);
    if (redirect) window.history.replaceState(null, '', redirect);
    const route = parseRoute(window.location.pathname, window.location.search);
    applyingUrl.current = true;
    setPageNumber(route.pageNumber || 1);
    setSubCategory(route.page === 'category' ? route.sub || '' : '');
    setSearchQuery(route.page === 'search' ? route.value || '' : '');
    setPendingArticleId(route.page === 'article' ? route.value || null : null);
    if (route.page !== 'article') setActiveArticle(null);
    switch (route.page) {
      case 'home':
        setCurrentCategory('all');
        setCurrentView('home');
        break;
      case 'search':
        setCurrentCategory('all');
        setCurrentView('home');
        break;
      case 'category':
        setCurrentCategory((route.value || 'all') as NewsCategory);
        setCurrentView('home');
        break;
      case 'article':
        break; // resolved below once articles are loaded
      case 'live':
        setCurrentView('live-feed');
        break;
      case 'policy':
        setActiveLegalPolicyType((route.value || 'privacy') as LegalPolicyType);
        setCurrentView('legal');
        break;
      case 'author':
      case 'tag':
      case 'videos':
      case 'archive':
        setListingValue(route.value || '');
        setCurrentView(route.page);
        break;
      case 'not-found':
        setCurrentView('not-found');
        break;
      default:
        setCurrentView(route.page as typeof currentView);
    }
    if (route.overlay === 'login') setShowStaffLogin(true);
    if (route.overlay === 'admin') setPendingAdminOpen(true);
  }, []);

  const [pendingAdminOpen, setPendingAdminOpen] = useState(false);
  useEffect(() => {
    if (!pendingAdminOpen || authLoading) return;
    setPendingAdminOpen(false);
    if (isStaff) setShowAdminBackend(true);
    else setShowStaffLogin(true);
  }, [pendingAdminOpen, authLoading, isStaff]);

  // Before the first paint, so an article or category link never paints the home page first.
  useLayoutEffect(() => {
    applyLocation();
    window.addEventListener('popstate', applyLocation);
    window.addEventListener('hashchange', applyLocation);
    return () => {
      window.removeEventListener('popstate', applyLocation);
      window.removeEventListener('hashchange', applyLocation);
    };
  }, [applyLocation]);

  // Categories changed (settings arrived or an admin saved): read the address again, so a new category opens.
  const seenTaxonomy = useRef(taxonomyKey);
  useEffect(() => {
    if (seenTaxonomy.current === taxonomyKey) return;
    seenTaxonomy.current = taxonomyKey;
    applyLocation();
  }, [taxonomyKey, applyLocation]);

  // Plain internal links (<a href="/author/…">) navigate inside the app without a page reload.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const href = a.getAttribute('href') || '';
      if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/') || /\.[a-z0-9]{2,5}($|\?)/i.test(href)) return;
      e.preventDefault();
      window.history.pushState(null, '', href);
      applyLocation();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [applyLocation]);

  // Resolve a story address (/politics/<words>, or the old /article/<id>) once articles are available. Staff may open their own drafts (preview).
  // A layout effect: an article already in the list shows in the first paint (nothing jumps).
  useLayoutEffect(() => {
    if (!pendingArticleId) return;
    const isIt = (a: NewsArticle) => a.id === pendingArticleId || a.urlSlug === pendingArticleId;
    const found = articles.find(isIt) || staffArticles.find(isIt);
    if (found) {
      setActiveArticle(found);
      setCurrentView('article');
      setPendingArticleId(null);
      return;
    }
    if (loading || authLoading) return;
    // Older stories are not in the newest list: read the one article (rules allow published ones).
    let cancelled = false;
    // Staff may open their own drafts (Firebase, their rules); readers ask the server.
    const pub = () => fetchPublicArticle(pendingArticleId).catch(() => null);
    // Staff read by id (drafts too); readable words only the server can look up.
    const read = isStaff ? loadNewsService().then((s) => s.fetchArticle(pendingArticleId)).then((a) => a || pub(), pub) : pub();
    read.then((art) => {
      if (cancelled) return;
      if (art && (isArticlePubliclyVisible(art) || isStaff)) {
        setActiveArticle(art);
        setCurrentView('article');
        setPendingArticleId(null);
      } else {
        setCurrentView('not-found');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pendingArticleId, articles, staffArticles, loading, authLoading, isStaff]);

  // Keep the open article in sync with live updates (edits, unpublishing).
  useEffect(() => {
    if (!activeArticle) return;
    const fresh = articles.find((a) => a.id === activeArticle.id) || staffArticles.find((a) => a.id === activeArticle.id);
    if (fresh && fresh !== activeArticle) setActiveArticle(fresh);
  }, [articles, staffArticles]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentPath = useMemo(() => {
    switch (currentView) {
      case 'article':
        return activeArticle ? articleHref(activeArticle) : null;
      case 'home':
        if (searchQuery.trim()) return buildPath({ page: 'search', value: searchQuery.trim(), pageNumber });
        return currentCategory === 'all' ? '/' : buildPath({ page: 'category', value: currentCategory, sub: subCategory || undefined, pageNumber });
      case 'live-feed':
        return '/live';
      case 'legal':
        if (activeLegalPolicyType === 'contact') return '/contact';
        if (activeLegalPolicyType === 'about') return '/about';
        if (activeLegalPolicyType === 'complaint') return POLICY_PATHS.grievance;
        return POLICY_PATHS[activeLegalPolicyType as PolicyKey] || POLICY_PATHS.privacy;
      case 'author':
      case 'tag':
        return buildPath({ page: currentView, value: listingValue, pageNumber });
      case 'videos':
        return pageNumber > 1 ? `/videos?page=${pageNumber}` : '/videos';
      case 'archive':
        return buildPath({ page: 'archive', value: listingValue || undefined, pageNumber });
      case 'not-found':
        return null; // keep the address the reader typed
      default:
        return `/${currentView}`;
    }
  }, [currentView, activeArticle, searchQuery, currentCategory, subCategory, activeLegalPolicyType, listingValue, pageNumber]);

  useEffect(() => {
    if (applyingUrl.current) {
      applyingUrl.current = false;
      return;
    }
    if (!currentPath || pendingArticleId) return;
    const here = window.location.pathname + window.location.search;
    if (here === currentPath) return;
    // Typing in search refines the same results page instead of adding history entries;
    // an old or moved story address is swapped for the story's own one.
    const opened = parseRoute(window.location.pathname);
    const sameStory = opened.page === 'article' && !!activeArticle && (opened.value === activeArticle.id || opened.value === activeArticle.urlSlug);
    const replace = sameStory || (here.startsWith('/search') && currentPath.startsWith('/search'));
    window.history[replace ? 'replaceState' : 'pushState'](null, '', currentPath);
  }, [currentPath, pendingArticleId]); // eslint-disable-line react-hooks/exhaustive-deps

  useDocumentHead(
    currentPath,
    currentView === 'article' ? activeArticle : null,
    currentView === 'not-found',
    portalSettings.headerFooter?.categoryDescriptions,
    theme,
    portalSettings.headerFooter?.logoUrl || '',
    portalSettings.pageSeo
  );

  // Every view change starts at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [currentView, activeArticle?.id, currentCategory]);

  // Keyboard shortcut for Staff Login
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) ||
        (e.altKey && (e.key === 'l' || e.key === 'L'))
      ) {
        e.preventDefault();
        setShowStaffLogin(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filtered & Trending articles calculation
  const filteredArticles = useMemo(() => {
    let result = articles;
    if (currentCategory === 'trending') {
      const pinnedIds = portalSettings.pinnedTrendingArticleIds || [];
      const pinned = pinnedIds.map((id) => articles.find((a) => a.id === id)).filter((a): a is NewsArticle => Boolean(a));
      const unpinned = articles.filter((a) => !pinnedIds.includes(a.id));
      unpinned.sort((a, b) => {
        const aT = a.isTrending ? 1 : 0;
        const bT = b.isTrending ? 1 : 0;
        if (aT !== bT) return bT - aT;
        return (b.viewsCount || 0) - (a.viewsCount || 0);
      });
      result = [...pinned, ...unpinned];
    } else if (currentCategory !== 'all') {
      result = result.filter((a) => a.category === currentCategory && (!subCategory || a.subcategory === subCategory));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          (a.content || '').toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          a.authorName.toLowerCase().includes(q) ||
          (a.tags && a.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }
    return result;
  }, [articles, currentCategory, subCategory, searchQuery, portalSettings.pinnedTrendingArticleIds]);

  // Navigation handlers
  const handleSelectArticle = (article: NewsArticle) => {
    if (!article.content) {
      // A listing card from the server (no body): load the full article by id.
      setActiveArticle(null);
      setPendingArticleId(article.id);
      return;
    }
    setPendingArticleId(null);
    setActiveArticle(article);
    setCurrentView('article');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setActiveArticle(null);
    setSearchQuery('');
    setCurrentCategory('all');
  };

  const handleOpenContactPage = () => {
    setActiveLegalPolicyType('contact');
    setCurrentView('legal');
    setActiveArticle(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Categories shown in navigation: owner's order, minus disabled ones, with custom labels.
  const navCategories = useMemo(() => {
    const hf = portalSettings.headerFooter;
    const known = storyCategories(taxonomyFrom(hf));
    const order = (hf?.navCategoryOrder || hf?.categoryOrder || known).filter((id: string) => known.includes(id));
    const rest = known.filter((id) => !order.includes(id));
    const disabled = new Set(hf?.disabledCategories || []);
    return [...order, ...rest]
      .filter((id) => !disabled.has(id as NewsCategory))
      .map((id) => ({ id, label: categoryLabel(id, hf?.customCategoryLabels as Record<string, string> | undefined) }));
  }, [portalSettings.headerFooter]);

  // Ticker: real breaking stories (at most 24 hours old) first, then the latest headlines.
  const ticker = useMemo(() => {
    const breaking = articles.filter((a) => isBreakingNow(a, Math.min(Number(theme.breakingHours) || 24, 24)));
    const rest = articles.filter((a) => !breaking.includes(a));
    // Trending: most read in the last 7 days (real view counts only).
    const weekAgo = Date.now() - 7 * 86400_000;
    const trending = articles
      .filter((a) => (a.viewsCount || 0) > 0 && (Date.parse(publishedTime(a)) || 0) >= weekAgo)
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 6);
    return { breaking: breaking.length > 0, items: [...breaking, ...rest].slice(0, 6), trending };
  }, [articles, theme.breakingHours]);

  const staffLoginModal = showStaffLogin && (
        <StaffLoginModal
          isOpen={showStaffLogin}
          onClose={() => {
            setShowStaffLogin(false);
            if (
              window.location.hash.toLowerCase().includes('login') ||
              window.location.hash.toLowerCase().includes('staff') ||
              window.location.hash.toLowerCase().includes('admin') ||
              window.location.pathname.toLowerCase().includes('/login')
            ) {
              window.history.replaceState(null, '', '/');
            }
          }}
          onLoginSuccess={() => {
            setShowStaffLogin(false);
            if (
              window.location.hash.toLowerCase().includes('login') ||
              window.location.hash.toLowerCase().includes('staff') ||
              window.location.hash.toLowerCase().includes('admin') ||
              window.location.pathname.toLowerCase().includes('/login')
            ) {
              window.history.replaceState(null, '', '/');
            }
            setShowAdminBackend(true);
          }}
        />
      );

  // Settings → Notices → Maintenance mode: readers get a "back soon" page; staff (and the sign-in box) still work.
  if (theme.maintOn && !authLoading && !isStaff) {
    const hf = portalSettings.headerFooter;
    return (
      <div className="kd-app">
        <MaintenancePage th={theme} name={hf?.siteTitleHindi || 'खबरी दोस्त'} logoUrl={hf?.logoUrl} />
        {staffLoginModal}
      </div>
    );
  }

  return (
    <AdOptions.Provider value={adOptions}>
    <BreakingOptions.Provider value={breakingOptions}>
    <div className="kd-app">
      <AnnouncementBar th={theme} isHome={currentView === 'home' && !searchQuery} />
      {/* 1. Primary Header */}
      <SiteHeader
        settings={portalSettings}
        categories={navCategories}
        activeCategory={currentView === 'home' && !searchQuery ? (currentCategory === 'all' ? '' : currentCategory) : ''}
        isHome={currentView === 'home' && !searchQuery}
        isArticle={currentView === 'article'}
        searchQuery={searchQuery}
        onSearch={(q) => {
          setPageNumber(1);
          setCurrentCategory('all');
          setSearchQuery(q);
          setCurrentView('home');
        }}
        ticker={ticker}
        hasLive={liveBlogs.some((b) => b.isLive)}
        isStaff={isStaff}
        onOpenNewsroom={() => setShowAdminBackend(true)}
        suggestFrom={articles}
      />

      {adKind(portalSettings.sidebarAdsConfig?.headerSlot, portalSettings.googleServices?.adsenseClientId) && (
        <div className="kd-container kd-adtop">
          <AdPlacement slot={portalSettings.sidebarAdsConfig?.headerSlot} adsenseClient={portalSettings.googleServices?.adsenseClientId} size="728x90" mobileSize="320x50" />
        </div>
      )}

      {/* 2. View Switcher (less common pages load on demand) */}
      <main id="main-content" tabIndex={-1} className="kd-main">
      <Suspense fallback={<div className="kd-container kd-page" aria-busy="true"><div className="kd-skel" style={{ height: 320 }} /></div>}>
      {pendingArticleId && currentView !== 'not-found' ? (
        <div className="kd-container kd-page" aria-busy="true">
          <h1 className="sr-only">ख़बर लोड हो रही है…</h1>
          <div className="kd-skel" style={{ height: 40, maxWidth: 720 }} />
          <div className="kd-skel" style={{ height: 24, maxWidth: 560, marginTop: 16 }} />
          <div className="kd-skel" style={{ aspectRatio: '16 / 9', maxWidth: 812, marginTop: 24 }} />
        </div>
      ) : currentView === 'article' && activeArticle ? (
        <ArticleView
          article={activeArticle}
          allArticles={articles}
          settings={portalSettings}
          fontScale={fontSize}
          onOpen={handleSelectArticle}
          onEdit={isStaff ? (art) => (setAdminInitialTab(`editor:${art.id}`), setShowAdminBackend(true)) : undefined}
        />
      ) : (currentView === 'author' && theme.writerPages) || currentView === 'tag' || currentView === 'videos' ? (
        <ListingPageView
          kind={currentView}
          writerLinks={theme.writerLinks === true}
          value={listingValue}
          articles={articles}
          pageNumber={pageNumber}
          onSelectArticle={handleSelectArticle}
          onBackToHome={handleBackToHome}
        />
      ) : currentView === 'shorts' ? (
        <ShortsView articles={articles} onOpen={handleSelectArticle} />
      ) : currentView === 'team' && theme.writerPages ? (
        <TeamPage />
      ) : currentView === 'not-found' || currentView === 'author' || currentView === 'team' ? (
        <NotFoundView
          latest={articles}
          th={theme}
          onSelectArticle={handleSelectArticle}
          onBackToHome={handleBackToHome}
          onSearch={(q) => {
            setPageNumber(1);
            setCurrentCategory('all');
            setSearchQuery(q);
            setCurrentView('home');
          }}
        />
      ) : currentView === 'live-feed' && !liveLoaded && !(activeLiveBlog || liveBlogs[0]) ? (
        <div className="kd-container kd-page" aria-busy="true">
          <h1 className="sr-only">लाइव कवरेज लोड हो रहा है…</h1>
          <div className="kd-skel" style={{ height: 40, maxWidth: 640 }} />
          <div className="kd-skel" style={{ height: 240, marginTop: 20 }} />
        </div>
      ) : currentView === 'live-feed' && !(activeLiveBlog || liveBlogs[0]) ? (
        <div className="kd-container kd-page">
          <h1 className="kd-page-title">लाइव ख़बरें</h1>
          <div className="kd-empty">
            <p className="kd-empty__title">अभी कोई लाइव कवरेज नहीं चल रहा है।</p>
            <p className="kd-meta">बड़ी ख़बर पर लाइव अपडेट शुरू होते ही वे यहाँ दिखेंगे।</p>
            <button type="button" className="kd-btn kd-btn--primary" onClick={handleBackToHome}>
              ताज़ा ख़बरें पढ़ें
            </button>
          </div>
        </div>
      ) : currentView === 'live-feed' ? (
        <LiveFeedPageView
          liveBlog={(activeLiveBlog || liveBlogs[0])!}
          allLiveBlogs={liveBlogs}
          onSelectLiveBlog={(blog) => setActiveLiveBlog(blog)}
          onBackToHome={handleBackToHome}
          articles={articles}
          settings={portalSettings}
          onOpenArticle={handleSelectArticle}
        />
      ) : currentView === 'contact' || currentView === 'about' || currentView === 'legal' ? (
        <LegalPolicyPageView
          initialPolicyType={
            currentView === 'contact' ? 'contact' : currentView === 'about' ? 'about' : activeLegalPolicyType
          }
          portalSettings={portalSettings}
          onAddInquiry={handleAddContactInquiry}
        />
      ) : currentView === 'submit-news' ? (
        <SubmitNewsPageView
          onBackToHome={handleBackToHome}
          portalSettings={portalSettings}
          onOpenContactPage={handleOpenContactPage}
          onSubmitNews={(submission) => {
            handleAddCitizenSubmission(submission);
            setActivePushToast({
              id: 'toast-' + Date.now(),
              title: 'खबर सफलतापूर्वक प्राप्त हुई!',
              message: `टिकट ${submission.id}: आपकी खबर संपादकीय डेस्क को भेज दी गई है।`,
              status: 'sent',
              targetAudience: 'all',
              sentAt: new Date().toISOString(),
              clicksCount: 0,
              reachCount: 1,
            });
          }}
        />
      ) : currentView === 'archive' ? (
        <ArchivePageView
          date={listingValue}
          pageNumber={pageNumber}
          onSelectArticle={handleSelectArticle}
          navigate={(href) => {
            window.history.pushState(null, '', href);
            applyLocation();
          }}
        />
      ) : currentView === 'epaper' ? (
        <EPaperPageView portalSettings={portalSettings} />
      ) : (
        <HomeView
          articles={articles}
          filtered={filteredArticles}
          categories={navCategories}
          category={currentCategory}
          searchQuery={searchQuery}
          settings={portalSettings}
          loading={loading}
          pageNumber={pageNumber}
          subCategory={subCategory}
          onOpen={handleSelectArticle}
        />
      )}
      </Suspense>
      </main>

      {/* Overlays load on demand without hiding the page. */}
      <Suspense fallback={null}>


      {/* Push Notification Toast */}
      <NotificationToast
        notification={activePushToast}
        onClose={() => setActivePushToast(null)}
        articles={articles}
        onSelectArticle={handleSelectArticle}
      />

      {/* Admin Backend Studio */}
      {showAdminBackend && isStaff && user && (
        <NewsroomApp
          initialScreen={adminInitialTab}
          onClose={() => (setShowAdminBackend(false), setAdminInitialTab('dashboard'))}
          onSignOut={() => {
            setShowAdminBackend(false);
            setAdminInitialTab('dashboard');
            logoutStaff();
          }}
          articles={staffArticles}
          settings={portalSettings}
          saveSettings={saveSettingsPatch}
          saveArticle={handleSaveArticle}
          deleteArticle={handleDeleteArticle}
          media={mediaAssets}
          addMedia={handleAddMedia}
          updateMedia={handleUpdateMedia}
          deleteMedia={handleDeleteMedia}
          liveBlogs={liveBlogs}
          addLiveBlog={handleAddLiveBlog}
          updateLiveBlog={handleUpdateLiveBlog}
          deleteLiveBlog={handleDeleteLiveBlog}
          staff={editorialUsers}
          addStaff={handleAddEditorialUser}
          updateStaff={handleUpdateEditorialUser}
          deleteStaff={handleDeleteEditorialUser}
          inquiries={contactInquiries}
          updateInquiry={handleUpdateInquiryStatus}
          deleteInquiry={handleDeleteInquiry}
          submissions={citizenSubmissions}
          updateSubmission={handleUpdateCitizenSubmissionStatus}
          deleteSubmission={handleDeleteCitizenSubmission}
          me={{
            uid: user.uid,
            email: user.email || '',
            name: staffSession?.name || user.displayName || user.email || 'Editor',
            role: staffSession?.role || 'reporter',
            isEditor,
            isAdmin,
            isOwner: isOwnerEmail(user.email),
          }}
          viewArticle={(art) => {
            setShowAdminBackend(false);
            setAdminInitialTab('dashboard');
            handleSelectArticle(art);
          }}
        />
      )}

      {staffLoginModal}

      {/* Footer */}
      </Suspense>

      <SiteFooter settings={portalSettings} categories={navCategories} />
      <CookieNotice th={theme} hasPolicy={!!portalSettings.headerFooter?.legalPolicies?.cookiePolicy?.trim()} />
      <StickyAdDock slot={portalSettings.sidebarAdsConfig?.stickySlot} adsenseClient={portalSettings.googleServices?.adsenseClientId} />
      <Suspense fallback={null}>

      {/* 5-Item Mobile Bottom Navigation Bar */}
      {/* Phone bottom navigation lives in SiteHeader (and the article share bar). */}

      </Suspense>
    </div>
    </BreakingOptions.Provider>
    </AdOptions.Provider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NewsPortalMain />
    </AuthProvider>
  );
}
