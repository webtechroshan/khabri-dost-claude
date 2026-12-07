import React, { useEffect, useMemo, useState } from 'react';
import type { AuthorProfile } from '../types/news';
import { fetchPublicAuthor } from '../services/publicApi';
import { AuthorCard } from './site/AuthorCard';
import { NewsArticle } from '../types/news';
import { getAuthorPhoto } from '../data/seedNews';
import { StoryCard } from './site/StoryCard';
import { Pagination } from './site/Pagination';
import { usePublicList } from '../hooks/usePublicList';
import { buildPath } from '../utils/routes';

export type ListingKind = 'author' | 'tag' | 'videos';

interface Props {
  kind: ListingKind;
  value: string;
  /** The browser's newest published articles (author details, and page 1 until the server answers). */
  articles: NewsArticle[];
  pageNumber?: number;
  onSelectArticle: (a: NewsArticle) => void;
  onBackToHome: () => void;
  /** Settings → Reader features → Writers: social links on the writer page. */
  writerLinks?: boolean;
}

const key = (s: string) => s.replace(/^#/, '').trim().toLocaleLowerCase('hi');
const time = (a: NewsArticle) => Date.parse(a.publishedAt || a.createdAt) || 0;

/**
 * Author pages (/author/:name), tag pages (/tag/:tag) and the video listing (/videos), page by page.
 * Author details come from what the newsroom saved on the author's own articles; nothing is added.
 */
export const ListingPageView: React.FC<Props> = ({ kind, value, articles, pageNumber = 1, onSelectArticle, onBackToHome, writerLinks = true }) => {
  const k = key(value);
  const remote = usePublicList(kind === 'author' ? { author: value } : kind === 'tag' ? { tag: value } : { video: '1' }, pageNumber);

  const local = useMemo(() => {
    const match =
      kind === 'author'
        ? (a: NewsArticle) => key(a.authorName || '') === k
        : kind === 'tag'
          ? (a: NewsArticle) => (a.tags || []).some((t) => key(t) === k)
          : (a: NewsArticle) => !!a.videoUrl;
    return articles.filter(match).sort((a, b) => time(b) - time(a));
  }, [articles, kind, k]);

  const list = remote.items ?? (pageNumber === 1 ? local.slice(0, remote.pageSize) : []);
  const total = remote.items ? remote.total : local.length;

  const author = useMemo(() => {
    const own = local.length ? local : list;
    if (kind !== 'author' || own.length === 0) return null;
    const withBio = own.find((a) => a.authorBio?.trim()) || own[0];
    const photo = withBio.authorPhotoUrl && !/images\.unsplash\.com/.test(withBio.authorPhotoUrl) ? withBio.authorPhotoUrl : getAuthorPhoto(withBio.authorName);
    return { name: withBio.authorName, role: withBio.authorRole?.trim(), bio: withBio.authorBio?.trim(), photo };
  }, [kind, local, list]);

  // The author's own public profile (one read), found through the uid on their articles.
  const authorUid = kind === 'author' ? (local[0]?.authorUid || (list[0] as { authorUid?: string } | undefined)?.authorUid || '') : '';
  const [profile, setProfile] = useState<AuthorProfile | null>(null);
  useEffect(() => {
    let live = true;
    setProfile(null);
    if (authorUid) fetchPublicAuthor(authorUid).then((p) => live && setProfile(p && key(p.name) === k ? p : null));
    return () => {
      live = false;
    };
  }, [authorUid, k]);

  const heading = kind === 'author' ? author?.name || value : kind === 'tag' ? `#${value.replace(/^#/, '')}` : 'वीडियो';
  const label = kind === 'author' ? 'लेखक' : kind === 'tag' ? 'टैग' : 'वीडियो ख़बरें';
  const hrefFor = (page: number) => (kind === 'videos' ? `/videos${page > 1 ? `?page=${page}` : ''}` : buildPath({ page: kind, value, pageNumber: page }));

  return (
    <div className="kd-container kd-page">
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
        <span aria-current="page">{label}</span>
      </nav>

      {profile ? (
        <header className="kd-listing-head">
          <AuthorCard profile={writerLinks ? profile : { ...profile, links: [], publicEmail: '' }} full headingLevel={1} />
        </header>
      ) : (
      <header className="kd-listing-head">
        {kind === 'author' && <img src={author?.photo || getAuthorPhoto(value)} alt="" width={80} height={80} className="kd-avatar kd-avatar--lg" />}
        <div>
          <p className="kd-kicker">{label}</p>
          <h1 className="kd-page-title">
            {heading}
            {pageNumber > 1 && <span className="kd-meta"> — पेज {pageNumber}</span>}
          </h1>
          {author?.role && <p className="kd-listing-head__role">{author.role}</p>}
          {author?.bio && <p className="kd-listing-head__bio">{author.bio}</p>}
          <p className="kd-meta">{total} प्रकाशित ख़बरें</p>
        </div>
      </header>
      )}
      {profile && <p className="kd-meta">{total} प्रकाशित ख़बरें</p>}

      {list.length === 0 && remote.loading ? (
        <div className="kd-skel" style={{ height: 320 }} aria-busy="true" />
      ) : list.length === 0 ? (
        <div className="kd-empty">
          <p className="kd-empty__title">
            {kind === 'author' ? 'इस लेखक की कोई प्रकाशित ख़बर नहीं मिली।' : kind === 'tag' ? 'इस टैग से जुड़ी कोई ख़बर नहीं मिली।' : 'अभी कोई वीडियो ख़बर नहीं है।'}
          </p>
          <button type="button" className="kd-btn kd-btn--primary" onClick={onBackToHome}>
            होमपेज पर जाएँ
          </button>
        </div>
      ) : (
        <>
          <ul className="kd-grid kd-grid--3" role="list">
            {list.map((a) => (
              <li key={a.id}>
                <StoryCard article={a} headingLevel={2} onOpen={onSelectArticle} />
              </li>
            ))}
          </ul>
          <Pagination page={pageNumber} total={total} pageSize={remote.pageSize} hrefFor={hrefFor} />
        </>
      )}
    </div>
  );
};
