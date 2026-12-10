import React, { useMemo } from 'react';
import type { NewsArticle, PortalSettings } from '../../types/news';
import { StoryCard } from './StoryCard';
import { publishedTime } from '../../utils/articleVisibility';
import { AdPlacement, adKind } from './AdPlacement';
import { useStickyAside } from '../../hooks/useStickyAside';
import { articleHref, categoryHref, categoryLabel, timeAgo } from './format';
import type { NavCategory } from './SiteHeader';
import { Pagination } from './Pagination';
import { Spotlight } from './Spotlight';
import { SidebarWidgets } from './Widgets';
import { PhotoGallery, ShortsRow, VideoStudio } from './Media';
import { FeedTabs, StatesBar, TopCategories, TrendingSection } from './HomeSections';
import { pickTrending, trendingSettings } from '../../utils/homeSections';
import { usePublicList } from '../../hooks/usePublicList';
import { HomePopup } from './ReaderTools';
import { buildPath } from '../../utils/routes';
import { brand } from '../../utils/head';
import { subcategoriesOf, subLabel } from '../../utils/subcategories';
import { themeOf } from '../../utils/themeOptions';

interface Props {
  /** All published articles (newest first). */
  articles: NewsArticle[];
  /** Articles for the current category or search (already filtered). */
  filtered: NewsArticle[];
  categories: NavCategory[];
  /** 'all' for the homepage, a category id, or 'all' with searchQuery for search. */
  category: string;
  searchQuery: string;
  settings: PortalSettings;
  loading: boolean;
  /** 1-based page for category and search listings (?page=N). */
  pageNumber?: number;
  /** Sub-category id on a category page, or ''. */
  subCategory?: string;
  onOpen: (a: NewsArticle) => void;
}

/** Category pages: the list ad sits after this many stories. */
const LIST_AD_AFTER = 6;
const byNewest = (a: NewsArticle, b: NewsArticle) => (Date.parse(publishedTime(b)) || 0) - (Date.parse(publishedTime(a)) || 0);

const Skeleton: React.FC = () => (
  <div className="kd-container kd-page" aria-busy="true" aria-live="polite">
    <span className="sr-only">ख़बरें लोड हो रही हैं…</span>
    <div className="kd-hero">
      <div className="kd-skel" style={{ aspectRatio: '16 / 9' }} />
      <div className="kd-hero__side">
        <div className="kd-skel" style={{ height: 72 }} />
        <div className="kd-skel" style={{ height: 72 }} />
        <div className="kd-skel" style={{ height: 72 }} />
      </div>
    </div>
  </div>
);

const LatestList: React.FC<{ items: NewsArticle[]; onOpen: (a: NewsArticle) => void }> = ({ items, onOpen }) => (
  <ol className="kd-list">
    {items.map((a) => (
      <li key={a.id}>
        <a
          href={articleHref(a)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey) return;
            e.preventDefault();
            onOpen(a);
          }}
        >
          {a.title}
        </a>
        <p className="kd-meta">
          <time dateTime={publishedTime(a)}>{timeAgo(publishedTime(a))}</time>
        </p>
      </li>
    ))}
  </ol>
);

const RankedList: React.FC<{ items: NewsArticle[]; onOpen: (a: NewsArticle) => void }> = ({ items, onOpen }) => (
  <ol className="kd-list kd-list--ranked">
    {items.map((a) => (
      <li key={a.id}>
        <a
          href={articleHref(a)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey) return;
            e.preventDefault();
            onOpen(a);
          }}
        >
          {a.title}
        </a>
      </li>
    ))}
  </ol>
);

/** Homepage, category pages and search results. */
export const HomeView: React.FC<Props> = ({ articles, filtered, categories, category, searchQuery, settings, loading, pageNumber = 1, subCategory = '', onOpen }) => {
  const ads = settings.sidebarAdsConfig;
  const client = settings.googleServices?.adsenseClientId;
  const isSearch = !!searchQuery.trim();
  const isCategory = !isSearch && category !== 'all';
  // Older articles come from the server listing; the browser's own newest list fills page 1 until it answers.
  // "ट्रेंडिंग" is not a stored category: it stays local and keeps the app's order (pinned, marked, most read).
  const isTrendingPage = isCategory && category === 'trending';
  const remote = usePublicList(isSearch ? { q: searchQuery.trim() } : isCategory && !isTrendingPage ? { category, ...(subCategory ? { sub: subCategory } : {}) } : null, pageNumber);
  const localPage = pageNumber === 1 ? (isTrendingPage ? filtered : [...filtered].sort(byNewest)).slice(0, remote.pageSize) : [];
  const pageItems = remote.items ?? localPage;
  const total = remote.items ? remote.total : filtered.length;
  const hrefFor = (page: number) =>
    isSearch ? buildPath({ page: 'search', value: searchQuery.trim(), pageNumber: page }) : buildPath({ page: 'category', value: category, sub: subCategory || undefined, pageNumber: page });

  const th = themeOf(settings);
  const sorted = useMemo(() => [...articles].sort(byNewest), [articles]);
  const latest = sorted.slice(0, Number(th.sideLatestCount));
  const mostReadDays = Number(th.mostReadDays);
  const mostRead = useMemo(() => {
    const since = Date.now() - mostReadDays * 86400_000;
    return sorted
      .filter((a) => (a.viewsCount || 0) > 0 && (Date.parse(publishedTime(a)) || 0) >= since)
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 5);
  }, [sorted, mostReadDays]);
  const cols = `kd-grid--${th.listColumns}`;
  const listCard = (a: NewsArticle, kicker: boolean) =>
    th.listLayout === 'list' ? (
      <StoryCard article={a} variant="row" showSummary={!!th.listSummary} summaryWords={Number(th.summaryWords)} showKicker={kicker} onOpen={onOpen} headingLevel={2} />
    ) : (
      <StoryCard article={a} showSummary={!!th.listSummary} summaryWords={Number(th.summaryWords)} showKicker={kicker} onOpen={onOpen} headingLevel={2} />
    );

  const trend = trendingSettings(settings.trendingConfig);
  const trending = useMemo(() => (trend.enabled ? pickTrending(sorted, trend.count) : []), [sorted, trend.enabled, trend.count]);
  const isHome = !isSearch && !isCategory;
  const asideRef = useStickyAside();

  if (loading && articles.length === 0) return <Skeleton />;

  const sidebar = (
    <aside className="kd-aside" aria-label="साइडबार" ref={asideRef}>
      <AdPlacement slot={ads?.topSlot} adsenseClient={client} size="336x280" />
      {/* On the home page the "ताज़ा ख़बरें" feed already lists these stories; repeating them here left a tall sidebar and a blank gap under the feed. */}
      {!isSearch && th.sideLatest && !(isHome && th.homeOn.feed) && (
        // On phones the home page already lists these stories above, so the list is hidden there (CSS).
        <section aria-labelledby="sb-latest" className={isHome ? 'kd-side-latest--home' : undefined}>
          <h2 id="sb-latest" className="kd-widget__title">
            {String(th.sideLatestTitle)}
          </h2>
          <LatestList items={latest} onOpen={onOpen} />
        </section>
      )}
      {th.sideMostRead && mostRead.length > 0 && !(isHome && trending.length > 0) && (
        <section aria-labelledby="sb-most">
          <h2 id="sb-most" className="kd-widget__title">
            {String(th.sideMostReadTitle)}
          </h2>
          <RankedList items={mostRead} onOpen={onOpen} />
        </section>
      )}
      <AdPlacement slot={ads?.sidebarMiddleSlot} adsenseClient={client} size="300x250" />
      {!isSearch && <SidebarWidgets w={settings.sidebarWidgets} />}
      <div className="kd-aside--sticky">
        <AdPlacement slot={ads?.middleSlot} adsenseClient={client} size="300x600" />
      </div>
    </aside>
  );

  // Search results
  if (isSearch) {
    const results = pageItems;
    return (
      <div className="kd-container kd-page">
        <p className="kd-kicker">खोज</p>
        <h1 className="kd-page-title">“{searchQuery}” के परिणाम</h1>
        <p className="kd-meta" role="status">
          {total} ख़बरें मिलीं
        </p>
        <div className="kd-layout" style={{ marginTop: 20 }}>
          <div className="kd-main-col">
            {results.length === 0 && remote.loading ? (
              <div className="kd-skel" style={{ height: 240 }} aria-busy="true" />
            ) : results.length === 0 ? (
              <div className="kd-empty">
                <p className="kd-empty__title">इस खोज से कोई ख़बर नहीं मिली।</p>
                <p className="kd-meta">दूसरे शब्द आज़माएँ, या ताज़ा ख़बरें पढ़ें।</p>
                <a href="/" className="kd-btn kd-btn--secondary">
                  ताज़ा ख़बरें
                </a>
              </div>
            ) : (
              <ul className="kd-grid" role="list">
                {results.map((a) => (
                  <li key={a.id} className="kd-rowitem">
                    <StoryCard article={a} variant="row" showSummary={!!th.listSummary} summaryWords={Number(th.summaryWords)} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            )}
            <Pagination page={pageNumber} total={total} pageSize={remote.pageSize} hrefFor={hrefFor} />
          </div>
          {sidebar}
        </div>
      </div>
    );
  }

  // Category page
  if (isCategory) {
    const catLabel = categories.find((c) => c.id === category)?.label || categoryLabel(category);
    const label = subLabel(category, subCategory) || catLabel;
    const subs = subcategoriesOf(category);
    const list = pageItems;
    // Page 1 opens with a lead story; later pages are a plain grid.
    const lead = pageNumber === 1 && th.listLead ? list[0] : undefined;
    const rest = lead ? list.slice(1) : list;
    return (
      <div className="kd-container kd-page">
        <nav className="kd-crumbs" aria-label="ब्रेडक्रम्ब">
          <a href="/">होम</a>
          <span aria-hidden="true">›</span>
          {subCategory ? (
            <>
              <a href={categoryHref(category)}>{catLabel}</a>
              <span aria-hidden="true">›</span>
            </>
          ) : null}
          <span aria-current="page">{label}</span>
        </nav>
        {!subCategory && pageNumber === 1 && /^(https:\/\/|\/)/.test(settings.headerFooter?.categoryImages?.[category] || '') && (
          <img className="kd-cat-hero" src={settings.headerFooter!.categoryImages![category]} alt="" width={1280} height={320} fetchPriority="high" decoding="async" />
        )}
        <h1 className="kd-page-title kd-page-title--rule" data-kd-cat={category}>
          {label}
          {pageNumber > 1 && <span className="kd-meta"> — पेज {pageNumber}</span>}
        </h1>
        {!subCategory && pageNumber === 1 && settings.headerFooter?.categoryDescriptions?.[category]?.trim() && (
          <p className="kd-page-intro">{settings.headerFooter.categoryDescriptions[category].trim()}</p>
        )}
        {subs.length > 0 && (
          <nav className="kd-subnav" aria-label={`${catLabel}: उप-श्रेणियाँ`}>
            <a href={categoryHref(category)} aria-current={!subCategory ? 'page' : undefined}>
              सभी
            </a>
            {subs.map((s) => (
              <a key={s.id} href={`${categoryHref(category)}/${s.id}`} aria-current={subCategory === s.id ? 'page' : undefined}>
                {s.label}
              </a>
            ))}
          </nav>
        )}
        {list.length === 0 && remote.loading ? (
          <div className="kd-skel" style={{ height: 320, marginTop: 20 }} aria-busy="true" />
        ) : list.length === 0 ? (
          <div className="kd-empty" style={{ marginTop: 20 }}>
            <p className="kd-empty__title">इस श्रेणी में अभी कोई ख़बर नहीं है।</p>
            <a href="/" className="kd-btn kd-btn--secondary">
              ताज़ा ख़बरें
            </a>
          </div>
        ) : (
          <div className="kd-layout" style={{ marginTop: 20 }}>
            <div className="kd-main-col">
              {lead && <StoryCard article={lead} variant="lead" headingLevel={2} priority showKicker={false} onOpen={onOpen} />}
              <ul className={th.listLayout === 'list' ? 'kd-grid' : `kd-grid ${cols}`} role="list">
                {rest.map((a, i) => (
                  <React.Fragment key={a.id}>
                    <li className={th.listLayout === 'list' ? 'kd-rowitem' : undefined}>{listCard(a, false)}</li>
                    {i === LIST_AD_AFTER - 1 && rest.length > LIST_AD_AFTER && adKind(ads?.listSlot, client) && (
                      <li className="kd-grid__ad">
                        <AdPlacement slot={ads?.listSlot} adsenseClient={client} size="728x90" mobileSize="300x250" />
                      </li>
                    )}
                  </React.Fragment>
                ))}
              </ul>
              <Pagination page={pageNumber} total={total} pageSize={remote.pageSize} hrefFor={hrefFor} />
            </div>
            {sidebar}
          </div>
        )}
      </div>
    );
  }

  // Homepage
  if (sorted.length === 0) {
    return (
      <div className="kd-container kd-page">
        <h1 className="sr-only">{brand().name} — ताज़ा हिंदी ख़बरें</h1>
        <div className="kd-empty">
          <p className="kd-empty__title">अभी कोई ख़बर प्रकाशित नहीं हुई है।</p>
          <p className="kd-meta">संपादक ख़बरें प्रकाशित करते ही वे यहाँ दिखेंगी।</p>
        </div>
      </div>
    );
  }

  // Settings → Homepage → "Stories on the homepage": older stories stay on category pages and in search.
  const maxAge = Number(th.homeMaxAgeDays);
  const fresh = maxAge ? sorted.filter((a) => (Date.parse(publishedTime(a)) || 0) >= Date.now() - maxAge * 86400_000) : sorted;
  const home = fresh.length > 0 ? fresh : sorted;
  const pinned = home.filter((a) => a.isPinned || a.isTopStory);
  const slides = [...pinned, ...home.filter((a) => !pinned.includes(a))].slice(0, Number(th.sliderCount));
  const stack = home.filter((a) => !slides.includes(a)).slice(0, 4);
  const used = new Set([...slides, ...stack].map((a) => a.id));
  // The brief ticker is a headline list: it may repeat stories shown further down.
  const briefs = home.filter((a) => !used.has(a.id)).slice(0, Number(th.briefCount));
  const feed = home.filter((a) => !used.has(a.id));
  const videos = home.filter((a) => a.videoUrl).slice(0, 6);
  const blocks = categories
    .map((c) => ({ c, items: home.filter((a) => a.category === c.id && !slides.includes(a)).slice(0, 3) }))
    .filter((b) => b.items.length > 0)
    .slice(0, Number(th.categoryBlocks));
  const on = (id: string) => th.homeOn[id];
  const below: Record<string, React.ReactNode> = {
    categories: on('categories') && <TopCategories key="categories" blocks={blocks} onOpen={onOpen} title={th.homeTitle.categories} />,
    videos: on('videos') && <VideoStudio key="videos" videos={videos} onOpen={onOpen} title={th.homeTitle.videos} />,
    shorts: on('shorts') && <ShortsRow key="shorts" items={home.slice(0, 10)} title={th.homeTitle.shorts} />,
    photos: on('photos') && <PhotoGallery key="photos" items={home.slice(0, 40)} onOpen={onOpen} title={th.homeTitle.photos} />,
  };
  // States bar and the feed sit above the fold with the sidebar; the rest follow in the saved order.
  const order = th.homeOrder.filter((id) => id in below);

  return (
    <div className="kd-container kd-page">
      <h1 className="sr-only">{brand().name} — ताज़ा हिंदी ख़बरें</h1>
      <Spotlight slides={slides} stack={stack} briefs={briefs} onOpen={onOpen} autoPlay={!!th.sliderAuto} seconds={Number(th.sliderSeconds)} />
      <TrendingSection items={trending} style={trend.style} title={trend.title} onOpen={onOpen} />
      {on('states') && <StatesBar articles={home} />}
      <AdPlacement slot={ads?.homeTopSlot} adsenseClient={client} size="970x250" mobileSize="320x100" className="kd-ad--wide" />
      <HomePopup config={settings.popupConfig} scrollPct={Number(th.popupScroll)} />

      <div className="kd-layout" style={{ marginTop: 32 }}>
        <div className="kd-main-col">
          {on('feed') && <FeedTabs stories={feed} categories={categories} onOpen={onOpen} step={Number(th.feedStep)} />}

          <AdPlacement slot={ads?.bottomSlot} adsenseClient={client} size="728x90" className="kd-ad--wide" />

        </div>
        {sidebar}
      </div>
      {/* Below the fold: rendered when scrolled near (not videos: the floating player must keep working). */}
      {order
        .filter((id) => below[id])
        .map((id, i) => (
          <React.Fragment key={id}>
            {i > 0 && <AdPlacement slot={ads?.homeSectionSlot} adsenseClient={client} size="728x90" mobileSize="320x100" className="kd-ad--wide" />}
            {below[id]}
          </React.Fragment>
        ))}
    </div>
  );
};
