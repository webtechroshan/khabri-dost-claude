import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { LiveBlogEvent, LiveNewsUpdate } from '../types/news';
import { fullDate, timeAgo } from './site/format';

interface Props {
  liveBlog: LiveBlogEvent;
  allLiveBlogs: LiveBlogEvent[];
  onSelectLiveBlog: (blog: LiveBlogEvent) => void;
  onBackToHome: () => void;
}

const newestFirst = (a: LiveNewsUpdate, b: LiveNewsUpdate) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
const timeOf = (u: LiveNewsUpdate) => {
  const t = Date.parse(u.createdAt);
  return Number.isNaN(t) ? u.timestamp : new Date(t).toLocaleTimeString('hi-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
};

/**
 * Live coverage (/live): a timeline of updates, newest first. Updates that arrive while the reader is
 * further down the page wait behind a "नए अपडेट" button instead of moving the text they are reading.
 */
export const LiveFeedPageView: React.FC<Props> = ({ liveBlog: blog, allLiveBlogs, onSelectLiveBlog, onBackToHome }) => {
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

      <p className="kd-kicker">{blog.isLive ? <span className="kd-live__badge">LIVE</span> : 'लाइव कवरेज समाप्त'}</p>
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

      {blog.coverImage && (
        <figure className="kd-figure kd-live__cover">
          <img src={blog.coverImage} alt="" width={1200} height={675} decoding="async" />
        </figure>
      )}

      {(blog.keyHighlights || []).filter(Boolean).length > 0 && (
        <section className="kd-live__points" aria-labelledby="live-points">
          <h2 id="live-points" className="kd-widget__title">
            मुख्य बातें
          </h2>
          <ul>
            {blog.keyHighlights.filter(Boolean).map((h, i) => (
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
          {visible.map((u) => (
            <li key={u.id} className={`kd-timeline__item${u.isImportant ? ' kd-timeline__item--key' : ''}`}>
              <p className="kd-timeline__time">
                <time dateTime={u.createdAt}>{timeOf(u)}</time>
                {u.isImportant && <span className="kd-timeline__flag">अहम</span>}
                {u.tag && <span className="kd-timeline__tag">{u.tag}</span>}
              </p>
              {u.title && <h2 className="kd-timeline__title">{u.title}</h2>}
              {u.content && <p className="kd-timeline__body">{u.content}</p>}
              {u.imageUrl && <img className="kd-timeline__img" src={u.imageUrl} alt="" loading="lazy" decoding="async" />}
              {u.authorName && <p className="kd-meta">— {u.authorName}</p>}
            </li>
          ))}
        </ol>
      )}

      {others.length > 0 && (
        <section aria-labelledby="live-more" style={{ marginTop: 32 }}>
          <h2 id="live-more" className="kd-widget__title">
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
    </div>
  );
};
