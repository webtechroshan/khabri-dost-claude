import { subLabel } from '../../utils/subcategories';
import React, { useEffect, useMemo, useState } from 'react';
import { Share2, Link2, Check, Mail, Printer, ChevronLeft, ChevronRight, MapPin, Eye, ArrowLeft, Camera } from 'lucide-react';
import type { NewsArticle, PortalSettings } from '../../types/news';
import { splitArticleContent, renderArticleBlock } from '../../utils/articleContentParser';
import { getAuthorPhoto } from '../../data/seedNews';
import { incrementArticleViews } from '../../services/newsService';
import { isArticlePubliclyVisible, publishedTime } from '../../utils/articleVisibility';
import { StoryCard } from './StoryCard';
import { BriefPanel } from './Spotlight';
import { BrandIcon, BRAND_ICONS } from './BrandIcons';

/** Share target id → official logo key in BRAND_ICONS (LinkedIn has no logo in simple-icons). */
const SHARE_LOGO: Record<string, string> = { whatsapp: 'whatsappChannel', facebook: 'facebook', twitter: 'twitter', telegram: 'telegramChannel' };
import { SidebarWidgets } from './Widgets';
import { AdPlacement, adKind } from './AdPlacement';
import { ListenButton } from './ReaderTools';
import { articleHref, authorHref, categoryHref, categoryLabel, fullDate, tagHref } from './format';

interface Props {
  article: NewsArticle;
  allArticles: NewsArticle[];
  settings: PortalSettings;
  fontScale: 'normal' | 'large' | 'xlarge';
  onOpen: (a: NewsArticle) => void;
  /** Staff only: open this article in the editor. */
  onEdit?: (a: NewsArticle) => void;
}

const SHARE_TARGETS = [
  { id: 'whatsapp', label: 'WhatsApp', url: (u: string, t: string) => `https://api.whatsapp.com/send?text=${encodeURIComponent(`${t} ${u}`)}` },
  { id: 'facebook', label: 'Facebook', url: (u: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
  { id: 'twitter', label: 'X', url: (u: string, t: string) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { id: 'telegram', label: 'Telegram', url: (u: string, t: string) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { id: 'linkedin', label: 'LinkedIn', url: (u: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
];
const SCALES = ['normal', 'large', 'xlarge'] as const;
type Scale = (typeof SCALES)[number];

const viewed = new Set<string>();

const ShareButtons: React.FC<{ url: string; title: string; compact?: boolean }> = ({ url, title, compact }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('लिंक कॉपी करें', url);
    }
  };
  const native = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      /* cancelled */
    }
  };
  return (
    <div className={compact ? 'kd-sharebar__row' : 'kd-share'} aria-label="शेयर करें" role="group">
      {SHARE_TARGETS.filter((s) => !compact || s.id !== 'linkedin').map((s) => (
        <a key={s.id} className={`kd-share__btn kd-share__btn--${s.id}`} href={s.url(url, title)} target="_blank" rel="noopener noreferrer">
          {SHARE_LOGO[s.id] && (
            <span style={{ display: 'inline-flex', color: BRAND_ICONS[SHARE_LOGO[s.id]].color }}>
              <BrandIcon name={SHARE_LOGO[s.id]} size={compact ? 20 : 16} />
            </span>
          )}
          <span className="kd-share__label">{s.label}</span>
        </a>
      ))}
      {!compact && (
      <a className="kd-share__btn" href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`} aria-label="ईमेल से भेजें">
        <Mail size={16} aria-hidden="true" />
        <span>ईमेल</span>
      </a>
      )}
      <button type="button" className="kd-share__btn" onClick={copy} aria-live="polite">
        {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
        <span className="kd-share__label">{copied ? 'कॉपी हुआ' : 'लिंक'}</span>
      </button>
      {typeof navigator !== 'undefined' && 'share' in navigator && (
        <button type="button" className="kd-share__btn" onClick={native} aria-label="और विकल्प">
          <Share2 size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

/** Lead image, or a photo carousel when the article has gallery images (original hero carousel). */
const ArticleGallery: React.FC<{ a: NewsArticle }> = ({ a }) => {
  const images = useMemo(() => Array.from(new Set([a.imageUrl, ...(a.galleryImages || [])].filter((u): u is string => !!u && /^(https?:|data:image\/|\/)/.test(u)))), [a.imageUrl, a.galleryImages]);
  const [i, setI] = useState(0);
  if (images.length === 0) return null;
  const many = images.length > 1;
  const go = (step: number) => setI((n) => (n + step + images.length) % images.length);
  return (
    <figure className="kd-figure kd-gallery" aria-roledescription={many ? 'carousel' : undefined} aria-label={many ? 'फ़ोटो गैलरी' : undefined}>
      <div className="kd-gallery__frame">
        <img
          src={images[i]}
          srcSet={i === 0 ? a.imageSrcset || undefined : undefined}
          sizes={i === 0 && a.imageSrcset ? '(min-width: 1024px) 812px, 100vw' : undefined}
          alt={i === 0 ? a.imageAltText || '' : `${a.title} — फ़ोटो ${i + 1}`}
          width={1200}
          height={675}
          fetchPriority={i === 0 ? 'high' : undefined}
          decoding="async"
        />
        {many && (
          <>
            <span className="kd-gallery__count">
              <Camera size={14} aria-hidden="true" /> {i + 1} / {images.length}
            </span>
            <button type="button" className="kd-gallery__nav kd-gallery__nav--prev" onClick={() => go(-1)} aria-label="पिछली फ़ोटो">
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button type="button" className="kd-gallery__nav kd-gallery__nav--next" onClick={() => go(1)} aria-label="अगली फ़ोटो">
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
      {i === 0 && (a.imageCaption || a.imageCredit) && (
        <figcaption>
          {a.imageCaption}
          {a.imageCredit && <span className="kd-figure__credit"> फ़ोटो: {a.imageCredit}</span>}
        </figcaption>
      )}
    </figure>
  );
};

/** Article page: one H1, clear byline and dates, readable body, honest author box, related stories. */
export const ArticleView: React.FC<Props> = ({ article: a, allArticles, settings, fontScale, onOpen, onEdit }) => {
  const [scale, setScale] = useState<Scale>(fontScale);
  const step = (d: number) => setScale((s) => SCALES[Math.min(SCALES.length - 1, Math.max(0, SCALES.indexOf(s) + d))]);
  const isPublic = isArticlePubliclyVisible(a);
  const url = typeof window !== 'undefined' ? `${window.location.origin}${articleHref(a)}` : articleHref(a);
  const label = categoryLabel(a.category);
  const deck = (a.subtitle || a.summary || '').trim();
  const updated = a.updatedAt && a.updatedAt !== publishedTime(a) && Date.parse(a.updatedAt) - Date.parse(publishedTime(a)) > 5 * 60_000;
  const ads = settings.sidebarAdsConfig;
  const client = settings.googleServices?.adsenseClientId;
  const highlights = (a.highlights || []).map((h) => (h || '').trim()).filter((h) => h.length > 3).slice(0, 5);
  const authorPhoto = a.authorPhotoUrl && !/images\.unsplash\.com/.test(a.authorPhotoUrl) ? a.authorPhotoUrl : getAuthorPhoto(a.authorName);

  useEffect(() => {
    if (isPublic && !viewed.has(a.id)) {
      viewed.add(a.id);
      incrementArticleViews(a.id, a.viewsCount);
    }
  }, [a.id, isPublic]); // eslint-disable-line react-hooks/exhaustive-deps

  const blocks = useMemo(() => splitArticleContent(a.content || ''), [a.content]);
  const related = useMemo(
    () =>
      allArticles
        .filter((x) => x.id !== a.id && x.category === a.category)
        .sort((x, y) => (Date.parse(publishedTime(y)) || 0) - (Date.parse(publishedTime(x)) || 0))
        .slice(0, settings.sidebarWidgets?.relatedArticlesCount || 4),
    [allArticles, a.id, a.category, settings.sidebarWidgets?.relatedArticlesCount]
  );
  const latest = useMemo(
    () => allArticles.filter((x) => x.id !== a.id).sort((x, y) => (Date.parse(publishedTime(y)) || 0) - (Date.parse(publishedTime(x)) || 0)).slice(0, 10),
    [allArticles, a.id]
  );

  return (
    <div className={`kd-article-page kd-article--${scale}`}>
      <div className="kd-crumbbar">
        <nav className="kd-container kd-crumbs" aria-label="ब्रेडक्रम्ब">
          <a href="/" className="kd-crumbs__home">
            <ArrowLeft size={16} aria-hidden="true" /> होम
          </a>
          <span aria-hidden="true">/</span>
          <a href={categoryHref(a.category)}>{label}</a>
          {subLabel(a.category, a.subcategory) && (
            <>
              <span aria-hidden="true">/</span>
              <a href={`${categoryHref(a.category)}/${a.subcategory}`}>{subLabel(a.category, a.subcategory)}</a>
            </>
          )}
        </nav>
      </div>
      {adKind(ads?.articleTopSlot, client) && (
        <div className="kd-container kd-adtop">
          <AdPlacement slot={ads?.articleTopSlot} adsenseClient={client} size="728x90" mobileSize="320x50" />
        </div>
      )}
    <div className="kd-container kd-page kd-article">
      {!isPublic && (
        <p className="kd-alert kd-alert--info" lang="en" role="status">
          Preview — this article is <strong>{a.status || 'not published'}</strong> and is not visible to readers.
        </p>
      )}
      <div className="kd-layout">
        <article className="kd-article__main" aria-labelledby="article-title">
          <div className="kd-article__top">
            <a href={subLabel(a.category, a.subcategory) ? `${categoryHref(a.category)}/${a.subcategory}` : categoryHref(a.category)} className="kd-badge-cat">
              {a.isBreaking ? 'ब्रेकिंग · ' : ''}
              {subLabel(a.category, a.subcategory) || label}
            </a>
            {/* One compact toolbar: text size, print, listen. */}
            <div className="kd-article__tools kd-sizer" role="group" aria-label="पढ़ने के विकल्प">
              <button type="button" onClick={() => step(-1)} disabled={scale === 'normal'} aria-label="अक्षर छोटे करें" title="अक्षर छोटे करें">
                A−
              </button>
              <button type="button" onClick={() => step(1)} disabled={scale === 'xlarge'} aria-label="अक्षर बड़े करें" title="अक्षर बड़े करें">
                A+
              </button>
              <button type="button" onClick={() => window.print()} aria-label="प्रिंट / PDF" title="प्रिंट / PDF">
                <Printer size={16} aria-hidden="true" />
              </button>
              <ListenButton title={a.title} html={a.content || ''} />
            </div>
          </div>
          <h1 id="article-title" className="kd-article__title">
            {a.title}
          </h1>
          {deck && <p className="kd-article__deck">{deck}</p>}

          <div className="kd-byline">
            <img src={authorPhoto} alt="" width={40} height={40} className="kd-avatar kd-avatar--sm" />
            <div className="kd-byline__text">
              {a.authorName && (
                <p className="kd-byline__name">
                  <a href={authorHref(a.authorName)}>{a.authorName}</a>
                  {a.authorRole && <span className="kd-byline__role"> · {a.authorRole}</span>}
                </p>
              )}
              <p className="kd-meta">
                {a.location && <span>{a.location} · </span>}
                {(a.viewsCount || 0) > 0 && (
                  <>
                    <span className="kd-meta__views">
                      <Eye size={13} aria-hidden="true" /> {a.viewsCount.toLocaleString('hi-IN')} बार पढ़ी गई
                    </span>{' '}
                    ·{' '}
                  </>
                )}
                <span>
                  प्रकाशित: <time dateTime={publishedTime(a)}>{fullDate(publishedTime(a), true)}</time>
                </span>
                {updated && (
                  <span>
                    {' '}
                    · अपडेट: <time dateTime={a.updatedAt}>{fullDate(a.updatedAt, true)}</time>
                  </span>
                )}
              </p>
            </div>
            {onEdit && (
              <button type="button" className="kd-btn kd-btn--secondary kd-byline__edit" onClick={() => onEdit(a)} lang="en">
                Edit
              </button>
            )}
          </div>

          <ShareButtons url={url} title={a.title} />

          <ArticleGallery a={a} />

          {highlights.length > 0 && (
            <aside className="kd-keyfacts" aria-labelledby="keyfacts">
              <h2 id="keyfacts">मुख्य बातें</h2>
              <ul>
                {highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </aside>
          )}

          <div className="kd-prose article-content-container">
            {blocks.map((b, i) => (
              <React.Fragment key={i}>
                {renderArticleBlock(b, `b${i}`)}
                {i === 2 && blocks.length > 5 && <AdPlacement slot={ads?.bottomSlot} adsenseClient={client} size="336x280" className="kd-ad--inline" />}
              </React.Fragment>
            ))}
          </div>

          {(a.corrections || []).length > 0 && (
            <aside className="kd-correction" aria-labelledby="corrections">
              <h2 id="corrections">सुधार</h2>
              <ul>
                {a.corrections!.map((c, i) => (
                  <li key={i}>
                    <time dateTime={c.date}>{fullDate(c.date)}</time>: {c.text}
                  </li>
                ))}
              </ul>
              <a href="/corrections-policy">हमारी सुधार नीति</a>
            </aside>
          )}

          {a.sourceAttribution && <p className="kd-meta kd-article__source">स्रोत: {a.sourceAttribution}</p>}

          {(a.tags || []).length > 0 && (
            <ul className="kd-tags" aria-label="टैग">
              {a.tags!.map((t) => (
                <li key={t}>
                  <a href={tagHref(t)}>#{t.replace(/^#/, '')}</a>
                </li>
              ))}
            </ul>
          )}

          {a.authorName && (a.authorBio || a.authorRole) && (
            <section className="kd-authorbox" aria-labelledby="author-box">
              <img src={authorPhoto} alt="" width={64} height={64} className="kd-avatar" style={{ width: 64, height: 64 }} />
              <div>
                <h2 id="author-box" className="kd-authorbox__name">
                  <a href={authorHref(a.authorName)}>{a.authorName}</a>
                </h2>
                {a.authorRole && <p className="kd-meta">{a.authorRole}</p>}
                {a.authorBio && <p className="kd-authorbox__bio">{a.authorBio}</p>}
                <a href={authorHref(a.authorName)} className="kd-link">
                  इनकी सभी ख़बरें
                </a>
              </div>
            </section>
          )}

          <AdPlacement slot={ads?.articleEndSlot} adsenseClient={client} size="336x280" className="kd-ad--inline" />

          {related.length > 0 && (
            <section aria-labelledby="related" className="kd-related">
              <h2 id="related" className="kd-section-title">
                {settings.sidebarWidgets?.relatedHeadingTitle || 'यह भी पढ़ें'}
              </h2>
              <ul className="kd-grid kd-grid--2" role="list">
                {related.map((r) => (
                  <li key={r.id}>
                    <StoryCard article={r} variant="row" showKicker={false} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside className="kd-aside kd-article__aside" aria-label="साइडबार">
          <AdPlacement slot={ads?.topSlot} adsenseClient={client} size="336x280" />
          {latest.length > 0 && <BriefPanel briefs={latest} onOpen={onOpen} titleId="art-brief" />}
          <AdPlacement slot={ads?.sidebarMiddleSlot} adsenseClient={client} size="300x250" />
          <SidebarWidgets w={settings.sidebarWidgets} />
          <div className="kd-aside--sticky">
            <AdPlacement slot={ads?.middleSlot} adsenseClient={client} size="300x600" />
          </div>
        </aside>
      </div>

      </div>
      {/* Phones: one bottom bar — sharing replaces the navigation bar on articles. */}
      <div className="kd-sharebar">
        <ShareButtons url={url} title={a.title} compact />
      </div>
    </div>
  );
};
