import React, { useMemo } from 'react';
import type { NewsArticle, PortalSettings } from '../../types/news';
import { StoryCard } from './StoryCard';
import { publishedTime } from '../../utils/articleVisibility';
import { AdPlacement } from './AdPlacement';
import { articleHref, categoryHref, timeAgo } from './format';
import type { NavCategory } from './SiteHeader';
import { Pagination } from './Pagination';
import { Spotlight } from './Spotlight';
import { SidebarWidgets } from './Widgets';
import { usePublicList } from '../../hooks/usePublicList';
import { buildPath } from '../../utils/routes';
import { subcategoriesOf, subLabel } from '../../utils/subcategories';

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
  const remote = usePublicList(isSearch ? { q: searchQuery.trim() } : isCategory ? { category, ...(subCategory ? { sub: subCategory } : {}) } : null, pageNumber);
  const localPage = pageNumber === 1 ? [...filtered].sort(byNewest).slice(0, remote.pageSize) : [];
  const pageItems = remote.items ?? localPage;
  const total = remote.items ? remote.total : filtered.length;
  const hrefFor = (page: number) =>
    isSearch ? buildPath({ page: 'search', value: searchQuery.trim(), pageNumber: page }) : buildPath({ page: 'category', value: category, sub: subCategory || undefined, pageNumber: page });

  const sorted = useMemo(() => [...articles].sort(byNewest), [articles]);
  const latest = sorted.slice(0, 8);
  const mostRead = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86400_000;
    return sorted
      .filter((a) => (a.viewsCount || 0) > 0 && (Date.parse(publishedTime(a)) || 0) >= weekAgo)
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 5);
  }, [sorted]);

  if (loading && articles.length === 0) return <Skeleton />;

  const sidebar = (
    <aside className="kd-aside" aria-label="साइडबार">
      <AdPlacement slot={ads?.topSlot} adsenseClient={client} size="336x280" />
      {!isSearch && (
        <section aria-labelledby="sb-latest">
          <h2 id="sb-latest" className="kd-widget__title">
            ताज़ा ख़बरें
          </h2>
          <LatestList items={latest} onOpen={onOpen} />
        </section>
      )}
      {mostRead.length > 0 && (
        <section aria-labelledby="sb-most">
          <h2 id="sb-most" className="kd-widget__title">
            सबसे ज़्यादा पढ़ी गईं
          </h2>
          <RankedList items={mostRead} onOpen={onOpen} />
        </section>
      )}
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
                    <StoryCard article={a} variant="row" showSummary onOpen={onOpen} />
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
    const catLabel = categories.find((c) => c.id === category)?.label || category;
    const label = subLabel(category, subCategory) || catLabel;
    const subs = subcategoriesOf(category);
    const list = pageItems;
    // Page 1 opens with a lead story; later pages are a plain grid.
    const lead = pageNumber === 1 ? list[0] : undefined;
    const rest = pageNumber === 1 ? list.slice(1) : list;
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
        <h1 className="kd-page-title kd-page-title--rule">
          {label}
          {pageNumber > 1 && <span className="kd-meta"> — पेज {pageNumber}</span>}
        </h1>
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
              <ul className="kd-grid kd-grid--3" role="list">
                {rest.map((a) => (
                  <li key={a.id}>
                    <StoryCard article={a} showKicker={false} onOpen={onOpen} headingLevel={2} />
                  </li>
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
        <h1 className="sr-only">खबरी दोस्त — ताज़ा हिंदी ख़बरें</h1>
        <div className="kd-empty">
          <p className="kd-empty__title">अभी कोई ख़बर प्रकाशित नहीं हुई है।</p>
          <p className="kd-meta">संपादक ख़बरें प्रकाशित करते ही वे यहाँ दिखेंगी।</p>
        </div>
      </div>
    );
  }

  const pinned = sorted.filter((a) => a.isPinned || a.isTopStory);
  const slides = [...pinned, ...sorted.filter((a) => !pinned.includes(a))].slice(0, 5);
  const stack = sorted.filter((a) => !slides.includes(a)).slice(0, 4);
  const used = new Set([...slides, ...stack].map((a) => a.id));
  // The brief ticker is a headline list: it may repeat stories shown further down.
  const briefs = sorted.filter((a) => !used.has(a.id)).slice(0, 10);
  const top = sorted.filter((a) => !used.has(a.id)).slice(0, 6);
  top.forEach((a) => used.add(a.id));
  const videos = sorted.filter((a) => a.videoUrl).slice(0, 3);
  const blocks = categories
    .map((c) => ({ c, items: sorted.filter((a) => a.category === c.id && !used.has(a.id)).slice(0, 5) }))
    .filter((b) => b.items.length > 0);

  return (
    <div className="kd-container kd-page">
      <h1 className="sr-only">खबरी दोस्त — ताज़ा हिंदी ख़बरें</h1>
      <Spotlight slides={slides} stack={stack} briefs={briefs} onOpen={onOpen} />

      <div className="kd-layout" style={{ marginTop: 32 }}>
        <div className="kd-main-col">
          {top.length > 0 && (
            <section aria-labelledby="sec-top">
              <h2 id="sec-top" className="kd-section-title">
                ताज़ा ख़बरें
              </h2>
              <ul className="kd-grid kd-grid--3" role="list">
                {top.map((a) => (
                  <li key={a.id}>
                    <StoryCard article={a} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <AdPlacement slot={ads?.bottomSlot} adsenseClient={client} size="728x90" className="kd-ad--wide" />

          {videos.length > 0 && (
            <section aria-labelledby="sec-video">
              <h2 id="sec-video" className="kd-section-title">
                <a href="/videos">वीडियो</a>
              </h2>
              <ul className="kd-grid kd-grid--3" role="list">
                {videos.map((a) => (
                  <li key={a.id}>
                    <StoryCard article={a} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {blocks.map(({ c, items }) => {
            const [first, ...others] = items;
            return (
              <section key={c.id} aria-labelledby={`sec-${c.id}`}>
                <h2 id={`sec-${c.id}`} className="kd-section-title">
                  <a href={categoryHref(c.id)}>{c.label}</a>
                </h2>
                <div className="kd-split">
                  <StoryCard article={first} showKicker={false} showSummary onOpen={onOpen} />
                  {others.length > 0 && (
                    <ul className="kd-list" role="list">
                      {others.map((a) => (
                        <li key={a.id}>
                          <StoryCard article={a} variant="text" showKicker={false} onOpen={onOpen} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            );
          })}
        </div>
        {sidebar}
      </div>
    </div>
  );
};
