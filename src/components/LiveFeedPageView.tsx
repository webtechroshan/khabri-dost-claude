import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { LiveBlogEvent, LiveNewsUpdate, NewsArticle, PortalSettings } from '../types/news';
import { fullDate, timeAgo } from './site/format';
import { publishedTime } from '../utils/articleVisibility';
import { BriefPanel } from './site/Spotlight';
import { SidebarWidgets } from './site/Widgets';
import { VideoPlayer } from './site/Media';
import { BrandIcon } from './site/BrandIcons';

interface Props {
  liveBlog: LiveBlogEvent;
  allLiveBlogs: LiveBlogEvent[];
  onSelectLiveBlog: (blog: LiveBlogEvent) => void;
  onBackToHome: () => void;
  /** Public stories for the "बड़ी सुर्खियाँ" side list. */
  articles?: NewsArticle[];
  settings?: PortalSettings;
  onOpenArticle?: (a: NewsArticle) => void;
}

/** Social post or source link → platform name and icon key (no outside scripts are loaded). */
const PLATFORMS: Array<[RegExp, string, string]> = [
  [/(^|\.)(x|twitter)\.com$/, 'X', 'twitter'],
  [/(^|\.)instagram\.com$/, 'Instagram', 'instagram'],
  [/(^|\.)(facebook|fb)\.(com|watch)$/, 'Facebook', 'facebook'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube', 'youtube'],
  [/(^|\.)threads\.(net|com)$/, 'Threads', ''],
];
export function linkInfo(url: string) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.replace(/^www\./, '');
    const hit = PLATFORMS.find(([re]) => re.test(host));
    return { href: u.href, host, name: hit?.[1] || host, icon: hit?.[2] || '' };
  } catch {
    return null;
  }
}
const LinkCard: React.FC<{ url: string }> = ({ url }) => {
  const l = linkInfo(url);
  if (!l) return null;
  return (
    <a className="kd-livelink" href={l.href} target="_blank" rel="noopener noreferrer nofollow">
      <span className="kd-livelink__icon" aria-hidden="true">
        {l.icon ? <BrandIcon name={l.icon} size={20} /> : <span>↗</span>}
      </span>
      <span className="kd-livelink__text">
        <b>{l.name} पर पोस्ट देखें</b>
        <span>{l.host}</span>
      </span>
    </a>
  );
};

const newestFirst = (a: LiveNewsUpdate, b: LiveNewsUpdate) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
const timeOf = (u: LiveNewsUpdate) => {
  const t = Date.parse(u.createdAt);
  return Number.isNaN(t) ? u.timestamp : new Date(t).toLocaleTimeString('hi-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
};

/**
 * Live coverage (/live): a timeline of updates, newest first. Updates that arrive while the reader is
 * further down the page wait behind a "नए अपडेट" button instead of moving the text they are reading.
 */
export const LiveFeedPageView: React.FC<Props> = ({ liveBlog: blog, allLiveBlogs, onSelectLiveBlog, onBackToHome, articles = [], settings, onOpenArticle }) => {
  const updates = useMemo(() => [...(blog.updates || [])].sort(newestFirst), [blog.updates]);
  const [shownIds, setShownIds] = useState<Set<string>>(() => new Set(updates.map((u) => u.id)));
  const timelineRef = useRef<HTMLOListElement>(null);
  const blogId = useRef(blog.id);

  useEffect(() => {
    if (blogId.current !== blog.id) {
      blogId.current = blog.id;
      setShownIds(new Set(updates.map((u) => u.id)));
      return;
    }
    // Near the top: show new updates at once. Further down: keep them behind the button.
    if (window.scrollY < 300) setShownIds(new Set(updates.map((u) => u.id)));
  }, [updates, blog.id]);

  const visible = updates.filter((u) => shownIds.has(u.id));
  const waiting = updates.length - visible.length;
  const others = allLiveBlogs.filter((b) => b.id !== blog.id);
  const latest = useMemo(
    () => [...articles].sort((x, y) => (Date.parse(publishedTime(y)) || 0) - (Date.parse(publishedTime(x)) || 0)).slice(0, 8),
    [articles]
  );
  const highlights = (blog.keyHighlights || []).filter(Boolean);

  const showNew = () => {
    setShownIds(new Set(updates.map((u) => u.id)));
    timelineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="kd-container kd-page kd-live">
      <nav className="kd-crumbs" aria-label="ब्रेडक्रम्ब">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBackToHome();
          }}
        >
          होम
        </a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">लाइव</span>
      </nav>

      <div className="kd-layout">
        <div className="kd-main-col">
          <header className="kd-live__head">
            <p className="kd-live__status">
              {blog.isLive ? <span className="kd-live__badge">LIVE</span> : <span className="kd-live__ended">लाइव कवरेज समाप्त</span>}
              <span>{updates.length} अपडेट</span>
            </p>
            <h1 className="kd-page-title">{blog.title}</h1>
            {blog.summary && <p className="kd-live__summary">{blog.summary}</p>}
            <p className="kd-meta">
              {blog.lastUpdatedAt ? (
                <>
                  अंतिम अपडेट: <time dateTime={blog.lastUpdatedAt}>{fullDate(blog.lastUpdatedAt, true)}</time> ({timeAgo(blog.lastUpdatedAt)})
                </>
              ) : (
                blog.startedAt && <time dateTime={blog.startedAt}>{fullDate(blog.startedAt, true)}</time>
              )}
            </p>
          </header>

          {blog.coverImage && (
            <figure className="kd-figure kd-live__cover">
              <img src={blog.coverImage} alt={blog.title} width={1200} height={675} decoding="async" />
            </figure>
          )}

          {highlights.length > 0 && (
            <section className="kd-live__points" aria-labelledby="live-points">
              <h2 id="live-points" className="kd-panel-title">
                मुख्य बातें
              </h2>
              <ul>
                {highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </section>
          )}

          {waiting > 0 && (
            <div className="kd-live__new" role="status">
              <button type="button" className="kd-btn kd-btn--primary" onClick={showNew}>
                {waiting} नए अपडेट देखें
              </button>
            </div>
          )}

          {visible.length === 0 ? (
            <p className="kd-empty__title">अभी कोई अपडेट नहीं है।</p>
          ) : (
            <ol className="kd-timeline" ref={timelineRef} aria-label="लाइव अपडेट, नए पहले">
              {visible.map((u, i) => (
                <li key={u.id} className={`kd-timeline__item${u.isImportant ? ' kd-timeline__item--key' : ''}${i === 0 ? ' kd-timeline__item--new' : ''}`}>
                  <p className="kd-timeline__time">
                    <time dateTime={u.createdAt}>{timeOf(u)}</time>
                    {i === 0 && <span className="kd-timeline__flag">ताज़ा</span>}
                    {u.isImportant && <span className="kd-timeline__flag">अहम</span>}
                    {u.tag && <span className="kd-timeline__tag">{u.tag}</span>}
                  </p>
                  {u.title && <h2 className="kd-timeline__title">{u.title}</h2>}
                  {u.content && <p className="kd-timeline__body">{u.content}</p>}
                  {u.videoUrl ? (
                    <div className="kd-timeline__video">
                      <VideoPlayer a={{ id: u.id, title: u.title || blog.title, videoUrl: u.videoUrl, imageUrl: u.imageUrl || '' } as NewsArticle} />
                    </div>
                  ) : (
                    u.imageUrl && <img className="kd-timeline__img" src={u.imageUrl} alt={u.title || ''} loading="lazy" decoding="async" />
                  )}
                  {u.linkUrl && <LinkCard url={u.linkUrl} />}
                  {u.authorName && <p className="kd-meta">— {u.authorName}</p>}
                </li>
              ))}
            </ol>
          )}
        </div>

        <aside className="kd-aside" aria-label="साइडबार">
          {others.length > 0 && (
            <section className="kd-brief" aria-labelledby="live-more">
              <h2 id="live-more" className="kd-panel-title">
                अन्य लाइव कवरेज
              </h2>
              <ul className="kd-live__others">
                {others.map((b) => (
                  <li key={b.id}>
                    <button type="button" className="kd-link" onClick={() => (onSelectLiveBlog(b), window.scrollTo({ top: 0 }))}>
                      {b.isLive && <span className="kd-live__badge">LIVE</span>} {b.title}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {latest.length > 0 && onOpenArticle && <BriefPanel briefs={latest} onOpen={onOpenArticle} titleId="live-brief" />}
          {settings && <SidebarWidgets w={settings.sidebarWidgets} />}
        </aside>
      </div>
    </div>
  );
};
