import { subLabel } from '../../utils/subcategories';
import { brandFrom } from '../../utils/head';
import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Share2, Link2, Check, Mail, Printer, ChevronLeft, ChevronRight, MapPin, Eye, ArrowLeft, Camera, X, Maximize2 } from 'lucide-react';
import type { ArticleMetaSettings, NewsArticle, PortalSettings } from '../../types/news';
import { DEFAULT_ARTICLE_META_SETTINGS } from '../../data/portalDefaults';
import { splitArticleContent, renderArticleBlock } from '../../utils/articleContentParser';
import { getAuthorPhoto } from '../../data/seedNews';
import { loadNewsService, whenIdle } from '../../services/publicApi';
import { isArticlePubliclyVisible, publishedTime } from '../../utils/articleVisibility';
import { StoryCard } from './StoryCard';
import { BriefPanel } from './Spotlight';
import { BrandIcon, BRAND_ICONS } from './BrandIcons';
import { themeOf, readingMinutes } from '../../utils/themeOptions';
import { BreakingOptions, isBreakingNow } from '../../utils/breaking';
import { socialLinksOf } from './SiteHeader';
import { NewsletterSignup } from './NewsletterSignup';

/** Share target id → official logo key in BRAND_ICONS (LinkedIn has no logo in simple-icons). */
const SHARE_LOGO: Record<string, string> = { whatsapp: 'whatsappChannel', facebook: 'facebook', twitter: 'twitter', telegram: 'telegramChannel' };
import { SidebarWidgets } from './Widgets';
import { AdPlacement, adKind } from './AdPlacement';
import { useStickyAside } from '../../hooks/useStickyAside';
import { ListenButton } from './ReaderTools';
import { VideoPlayer, videoSource } from './Media';
import { copyMessage, shareMessage } from '../../utils/shareText';
import { pickTrending } from '../../utils/homeSections';
import { articleHref, authorHref, categoryHref, categoryLabel, fullDate, metaDate, tagHref } from './format';

interface Props {
  article: NewsArticle;
  allArticles: NewsArticle[];
  settings: PortalSettings;
  fontScale: 'normal' | 'large' | 'xlarge';
  onOpen: (a: NewsArticle) => void;
  /** Staff only: open this article in the editor. */
  onEdit?: (a: NewsArticle) => void;
}

/** "8:23 PM IST" never breaks across lines (no-break spaces before AM/PM and IST). */
const keepTime = (s: string) => s.replace(/\s(?=(?:AM|PM|am|pm|IST)\b)/g, '\u00a0');

const SHARE_TARGETS = [
  { id: 'whatsapp', label: 'WhatsApp', url: (u: string, t: string, msg: string) => `https://api.whatsapp.com/send?text=${encodeURIComponent(msg || `${t} ${u}`)}` },
  { id: 'facebook', label: 'Facebook', url: (u: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
  { id: 'twitter', label: 'X', url: (u: string, t: string) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { id: 'telegram', label: 'Telegram', url: (u: string, t: string, msg: string) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(msg || t)}` },
  { id: 'linkedin', label: 'LinkedIn', url: (u: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
  { id: 'pinterest', label: 'Pinterest', url: (u: string, t: string) => `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(u)}&description=${encodeURIComponent(t)}` },
  { id: 'reddit', label: 'Reddit', url: (u: string, t: string) => `https://www.reddit.com/submit?url=${encodeURIComponent(u)}&title=${encodeURIComponent(t)}` },
];

/** Thin bar at the top showing how far down the story the reader is (Settings → Article page). */
const ReadingProgress: React.FC = () => {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const el = document.querySelector('.kd-article__main');
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return <div className="kd-progress" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />;
};
const SCALES = ['normal', 'large', 'xlarge'] as const;
type Scale = (typeof SCALES)[number];

const viewed = new Set<string>();

/** `message`: the decorated text (story, more stories, WhatsApp links) for apps that take text. */
const ShareButtons: React.FC<{ url: string; title: string; message?: string; compact?: boolean; meta: ArticleMetaSettings }> = ({ url, title, message = '', compact, meta }) => {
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
      await navigator.share(message ? { title, text: message } : { title, url });
    } catch {
      /* cancelled */
    }
  };
  return (
    <div className={compact ? 'kd-sharebar__row' : 'kd-share'} aria-label="शेयर करें" role="group">
      {SHARE_TARGETS.filter((s) => (!compact || !['linkedin', 'pinterest', 'reddit'].includes(s.id)) && (meta.platforms as Record<string, boolean | undefined>)[s.id] !== false).map((s) => (
        <a key={s.id} className={`kd-share__btn kd-share__btn--${s.id}`} href={s.url(url, title, message)} target="_blank" rel="noopener noreferrer">
          {SHARE_LOGO[s.id] && (
            <span style={{ display: 'inline-flex', color: BRAND_ICONS[SHARE_LOGO[s.id]].color }}>
              <BrandIcon name={SHARE_LOGO[s.id]} size={compact ? 20 : 16} />
            </span>
          )}
          <span className="kd-share__label">{s.label}</span>
        </a>
      ))}
      {!compact && (meta.platforms as Record<string, boolean | undefined>).email !== false && (
      <a className="kd-share__btn" href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(message || url)}`} aria-label="ईमेल से भेजें">
        <Mail size={16} aria-hidden="true" />
        <span>ईमेल</span>
      </a>
      )}
      {meta.platforms?.copyLink !== false && (
      <button type="button" className="kd-share__btn" onClick={copy} aria-live="polite">
        {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
        <span className="kd-share__label">{copied ? 'कॉपी हुआ' : 'लिंक'}</span>
      </button>
      )}
      {meta.showNativeShare !== false && typeof navigator !== 'undefined' && 'share' in navigator && (
        <button type="button" className="kd-share__btn" onClick={native} aria-label="और विकल्प">
          <Share2 size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

/** Settings → Article page → Table of contents: the story's subheadings (at least 3), read from the rendered text. */
const Contents: React.FC<{ body: HTMLDivElement | null; content: unknown }> = ({ body, content }) => {
  const [items, setItems] = useState<Array<{ id: string; text: string }>>([]);
  useLayoutEffect(() => {
    const hs = Array.from(body?.querySelectorAll<HTMLElement>('h2, h3') || []).filter((h) => h.textContent?.trim());
    hs.forEach((h, i) => (h.id ||= `kd-s-${i + 1}`));
    setItems(hs.length >= 3 ? hs.map((h) => ({ id: h.id, text: h.textContent!.trim() })) : []);
  }, [body, content]);
  if (!items.length) return null;
  const jump = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  };
  return (
    <nav className="kd-toc" aria-labelledby="kd-toc-title">
      <h2 id="kd-toc-title">इस ख़बर में</h2>
      <ol>
        {items.map((x) => (
          <li key={x.id}>
            <a href={`#${x.id}`} onClick={(e) => jump(e, x.id)}>
              {x.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};

/** One "शेयर" pill next to the byline; the share targets open in a small menu. */
const ShareMenu: React.FC<{ url: string; title: string; message?: string; meta: ArticleMetaSettings }> = (props) => {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.open = false;
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && ref.current && (ref.current.open = false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => (document.removeEventListener('pointerdown', close), document.removeEventListener('keydown', esc));
  }, []);
  return (
    <details ref={ref} className="kd-sharemenu">
      <summary>
        <span>शेयर</span>
        <span className="kd-sharemenu__icon" aria-hidden="true">
          <Share2 size={14} />
        </span>
      </summary>
      <div className="kd-sharemenu__pop">
        <ShareButtons {...props} />
      </div>
    </details>
  );
};

/** Lead image, or a photo carousel when the article has gallery images (original hero carousel). */
const ArticleGallery: React.FC<{ a: NewsArticle; zoom: boolean }> = ({ a, zoom }) => {
  const images = useMemo(() => Array.from(new Set([a.imageUrl, ...(a.galleryImages || [])].filter((u): u is string => !!u && /^(https?:|data:image\/|\/)/.test(u)))), [a.imageUrl, a.galleryImages]);
  const [i, setI] = useState(0);
  const box = useRef<HTMLDialogElement>(null);
  if (images.length === 0) return null;
  const many = images.length > 1;
  const go = (step: number) => setI((n) => (n + step + images.length) % images.length);
  const nav = (cls = '') =>
    many && (
      <>
        <button type="button" className={`kd-gallery__nav kd-gallery__nav--prev${cls}`} onClick={() => go(-1)} aria-label="पिछली फ़ोटो">
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button type="button" className={`kd-gallery__nav kd-gallery__nav--next${cls}`} onClick={() => go(1)} aria-label="अगली फ़ोटो">
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </>
    );
  return (
    <figure className={`kd-figure kd-gallery${zoom ? ' kd-gallery--zoom' : ''}`} aria-roledescription={many ? 'carousel' : undefined} aria-label={many ? 'फ़ोटो गैलरी' : undefined}>
      {/* Settings → Article page → Photos and video: tap a photo to see it full screen. */}
      {zoom && (
        <dialog ref={box} className="kd-zoombox" aria-label="फ़ोटो पूरी स्क्रीन पर" onClick={(e) => e.target === e.currentTarget && box.current?.close()}>
          <img src={images[i]} alt={i === 0 ? a.imageAltText || '' : `${a.title} — फ़ोटो ${i + 1}`} decoding="async" />
          <button type="button" className="kd-zoombox__close" onClick={() => box.current?.close()} aria-label="बंद करें">
            <X size={24} aria-hidden="true" />
          </button>
          {nav(' kd-zoombox__nav')}
          {many && <span className="kd-zoombox__count">{i + 1} / {images.length}</span>}
        </dialog>
      )}
      <div className="kd-gallery__frame">
        {zoom && (
          <button type="button" className="kd-gallery__zoom" onClick={() => box.current?.showModal()} aria-label="फ़ोटो पूरी स्क्रीन पर देखें">
            <Maximize2 size={18} aria-hidden="true" />
          </button>
        )}
        <img
          onClick={zoom ? () => box.current?.showModal() : undefined}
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
            {nav()}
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
  // What the byline and toolbar show: Newsroom → Settings → Article page.
  const th = themeOf(settings);
  const brk = useContext(BreakingOptions);
  const asideRef = useStickyAside();
  // State, not a ref: the contents box comes before the text, so it needs a re-render once the text is there.
  const [prose, setProse] = useState<HTMLDivElement | null>(null);
  const m: ArticleMetaSettings = {
    ...DEFAULT_ARTICLE_META_SETTINGS,
    ...settings.articleMetaSettings,
    platforms: { ...DEFAULT_ARTICLE_META_SETTINGS.platforms, ...settings.articleMetaSettings?.platforms, email: !!th.shareEmail, pinterest: !!th.sharePinterest, reddit: !!th.shareReddit } as ArticleMetaSettings['platforms'],
  };
  const h12 = th.clock !== '24';
  const savedTheme = (settings.themeOptions || {}) as Record<string, unknown>;
  // Older sites saved these under Daily widgets; the theme option wins once it is saved.
  const relatedCount = savedTheme.relatedCount !== undefined ? Number(th.relatedCount) : settings.sidebarWidgets?.relatedArticlesCount || 4;
  const relatedTitle = savedTheme.relatedTitle ? String(th.relatedTitle) : settings.sidebarWidgets?.relatedHeadingTitle || String(th.relatedTitle);
  const follow = socialLinksOf(settings).filter((l) => ['whatsappChannel', 'googleNews', 'telegramChannel'].includes(l.key));
  const en = m.metaLanguage === 'en';
  const siteName = brandFrom(settings.headerFooter).name;
  const siteIcon = settings.headerFooter?.faviconUrl || '';
  const highlights = (a.highlights || []).map((h) => (h || '').trim()).filter((h) => h.length > 3).slice(0, 5);
  const authorPhoto = a.authorPhotoUrl && !/images\.unsplash\.com/.test(a.authorPhotoUrl) ? a.authorPhotoUrl : getAuthorPhoto(a.authorName);

  useEffect(() => {
    if (isPublic && !viewed.has(a.id)) {
      viewed.add(a.id);
      // After the page settles, so the counter never slows the story down.
      const { id, viewsCount } = a;
      whenIdle(() => loadNewsService().then((s) => s.incrementArticleViews(id, viewsCount)).catch(() => {}));
    }
  }, [a.id, isPublic]); // eslint-disable-line react-hooks/exhaustive-deps

  const blocks = useMemo(() => splitArticleContent(a.content || ''), [a.content]);
  const byTags = th.relatedFrom === 'tags';
  // Shared on WhatsApp etc.: the story, up to 4 trending (or newest) stories, and the site's WhatsApp channel and group.
  const shareText = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const newest = allArticles.filter((x) => x.id !== a.id).sort((x, y) => (Date.parse(publishedTime(y)) || 0) - (Date.parse(publishedTime(x)) || 0));
    const hot = pickTrending(newest, 4);
    const more = [...hot, ...newest.filter((x) => !hot.includes(x))].slice(0, 3);
    const links = (settings.headerFooter?.socialLinks || {}) as { whatsappChannel?: string; whatsappGroup?: string };
    const moreLinks = more.map((x) => ({ title: x.title, url: origin + articleHref(x) }));
    return {
      share: shareMessage({ title: a.title, url, site: siteName, more: moreLinks, channel: links.whatsappChannel, group: links.whatsappGroup }),
      // Copying text from the story puts this on the clipboard instead (headline, description, link, 3 more stories).
      copy: copyMessage({ title: a.title, desc: a.seoDescription || deck, url, site: siteName, more: moreLinks }),
    };
  }, [allArticles, a.id, a.title, a.seoDescription, deck, url, siteName, settings.headerFooter?.socialLinks]);
  const onCopy = (e: React.ClipboardEvent) => {
    if ((e.target as HTMLElement).closest('input, textarea, [contenteditable="true"]') || !window.getSelection()?.toString().trim()) return;
    e.preventDefault();
    e.clipboardData.setData('text/plain', shareText.copy);
  };
  const related = useMemo(() => {
    const newest = (x: NewsArticle, y: NewsArticle) => (Date.parse(publishedTime(y)) || 0) - (Date.parse(publishedTime(x)) || 0);
    const tags = new Set((a.tags || []).map((t) => t.toLowerCase()));
    const shared = (x: NewsArticle) => (x.tags || []).filter((t) => tags.has(t.toLowerCase())).length;
    const others = allArticles.filter((x) => x.id !== a.id);
    const tagged = byTags && tags.size ? others.filter((x) => shared(x) > 0).sort((x, y) => shared(y) - shared(x) || newest(x, y)) : [];
    const sameCat = others.filter((x) => x.category === a.category && !tagged.includes(x)).sort(newest);
    // shortcut: picked stories show only if they are in the loaded feed (newest ~60); fetch by id if older picks matter.
    const picked = (a.relatedArticleIds || []).map((id) => others.find((x) => x.id === id)).filter((x): x is NewsArticle => !!x);
    const rest = [...tagged, ...sameCat].filter((x) => !picked.includes(x));
    return [...picked, ...rest].slice(0, Math.max(relatedCount, picked.length));
  }, [allArticles, a.id, a.category, a.tags, a.relatedArticleIds, relatedCount, byTags]);
  // Previous (older) and next (newer) story in the same category.
  const [prevStory, nextStory] = useMemo(() => {
    const list = allArticles.filter((x) => x.category === a.category).sort((x, y) => (Date.parse(publishedTime(x)) || 0) - (Date.parse(publishedTime(y)) || 0));
    const i = list.findIndex((x) => x.id === a.id);
    return i < 0 ? [undefined, undefined] : [list[i - 1], list[i + 1]];
  }, [allArticles, a.id, a.category]);
  const latest = useMemo(
    () => allArticles.filter((x) => x.id !== a.id).sort((x, y) => (Date.parse(publishedTime(y)) || 0) - (Date.parse(publishedTime(x)) || 0)).slice(0, 10),
    [allArticles, a.id]
  );

  return (
    <div className={`kd-article-page kd-article--${scale}`}>
      {th.progressBar && <ReadingProgress />}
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
        <article className="kd-article__main" aria-labelledby="article-title" onCopy={onCopy}>
          <div className="kd-article__top">
            <a href={subLabel(a.category, a.subcategory) ? `${categoryHref(a.category)}/${a.subcategory}` : categoryHref(a.category)} className="kd-badge-cat">
              {isBreakingNow(a, brk.hours) ? `${brk.label} · ` : ''}
              {subLabel(a.category, a.subcategory) || label}
            </a>
            {a.sponsored && <span className="kd-badge-sponsored">{String(th.sponsoredLabel)}</span>}
            {/* One compact toolbar: text size, print, listen. */}
            {(m.showFontSizeControl !== false || m.showPdfButton !== false || m.showListenButton !== false) && (
            <div className="kd-article__tools kd-sizer" role="group" aria-label="पढ़ने के विकल्प">
              {m.showFontSizeControl !== false && (
                <>
                  <button type="button" onClick={() => step(-1)} disabled={scale === 'normal'} aria-label="अक्षर छोटे करें" title="अक्षर छोटे करें">
                    A−
                  </button>
                  <button type="button" onClick={() => step(1)} disabled={scale === 'xlarge'} aria-label="अक्षर बड़े करें" title="अक्षर बड़े करें">
                    A+
                  </button>
                </>
              )}
              {m.showPdfButton !== false && (
                <button type="button" onClick={() => window.print()} aria-label="प्रिंट / PDF" title="प्रिंट / PDF">
                  <Printer size={16} aria-hidden="true" />
                </button>
              )}
              {m.showListenButton !== false && <ListenButton title={a.title} html={a.content || ''} />}
            </div>
            )}
          </div>
          <h1 id="article-title" className="kd-article__title">
            {a.title}
          </h1>
          {deck && <p className="kd-article__deck">{deck}</p>}


          {/* A story with a video shows the player in place of the lead photo (the photo becomes its poster). */}
          {videoSource(a.videoUrl) ? (
            <figure className="kd-figure">
              <VideoPlayer a={a} autoplay={!!th.videoAutoplay} float={!!th.videoFloat} />
            </figure>
          ) : (
            <ArticleGallery a={a} zoom={!!th.galleryZoom} />
          )}

          {/* "photo | Writer · role | Edited By: editor" over "Updated on: date IST | place | 👁 n", then Google + share; Settings → Article page. */}
          <div className="kd-byline">
            {m.showAuthorName && a.authorName && m.showAuthorAvatar !== false ? (
              <img src={authorPhoto} alt="" width={44} height={44} className="kd-avatar kd-byline__photo" />
            ) : (
              m.showPublisher !== false && siteIcon && <img src={siteIcon} alt="" width={44} height={44} className="kd-avatar kd-byline__photo kd-byline__logo" />
            )}
            <div className="kd-byline__text">
              <p className="kd-meta kd-byline__meta kd-byline__who">
                {m.showPublisher !== false && !(m.showAuthorName && a.authorName) && (
                  <span className="kd-byline__name">
                    <a href="/">{siteName}</a>
                  </span>
                )}
                {m.showAuthorName && a.authorName && (
                  <span className="kd-byline__name">
                    {m.bylineLabel?.trim() && <span className="kd-byline__label">{m.bylineLabel.trim()} </span>}
                    {th.writerPages ? <a href={authorHref(a.authorName)}>{a.authorName}</a> : a.authorName}
                    {m.showAuthorRole && a.authorRole && !a.authorName.includes(a.authorRole) && <span className="kd-byline__role"> · {a.authorRole}</span>}
                  </span>
                )}
                {a.editorName?.trim() && (
                  <span className="kd-byline__name">
                    <span className="kd-byline__label" lang="en">Edited By: </span>
                    {a.editorName.trim()}
                  </span>
                )}
              </p>
              <p className="kd-meta kd-byline__meta">
                {m.showUpdatedDate !== false && updated ? (
                  <span>
                    <span lang={en ? 'en' : undefined}>{en ? 'Updated on' : 'अपडेट'}:</span> <time dateTime={a.updatedAt}>{keepTime(metaDate(a.updatedAt, m.metaLanguage, h12))}</time>
                  </span>
                ) : (
                  m.showPublishDate && (
                    <span>
                      <span lang={en ? 'en' : undefined}>{en ? 'Published on' : 'प्रकाशित'}:</span> <time dateTime={publishedTime(a)}>{keepTime(metaDate(publishedTime(a), m.metaLanguage, h12))}</time>
                    </span>
                  )
                )}
                {m.showLocationBadge && a.location && (
                  <span>
                    <MapPin size={13} aria-hidden="true" /> {a.location}
                  </span>
                )}
                {m.showViewsCount && (a.viewsCount || 0) > 0 && (
                  <span title={en ? 'Views' : 'कितनी बार पढ़ी गई'} aria-label={`${a.viewsCount} ${en ? 'views' : 'बार पढ़ी गई'}`}>
                    <Eye size={14} aria-hidden="true" /> {a.viewsCount.toLocaleString(en ? 'en-IN' : 'hi-IN')}
                  </span>
                )}
                {th.readingTime && <span>{en ? `${readingMinutes(a.content || '')} min read` : `${readingMinutes(a.content || '')} मिनट में पढ़ें`}</span>}
              </p>
            </div>
            <div className="kd-byline__actions">
              {m.showPreferredSource !== false && typeof location !== 'undefined' && (
                <a className="kd-gsource" href={`https://www.google.com/preferences/source?q=${encodeURIComponent(location.hostname)}`} target="_blank" rel="noopener noreferrer" lang="en">
                  <BrandIcon name="google" size={18} />
                  <span>
                    Add as a preferred
                    <br />
                    source on Google
                  </span>
                </a>
              )}
            {m.showSocialIcons !== false && <ShareMenu url={url} title={a.title} message={shareText.share} meta={m} />}
            {onEdit && (
              <button type="button" className="kd-btn kd-btn--secondary kd-byline__edit" onClick={() => onEdit(a)} lang="en">
                Edit
              </button>
            )}
            </div>
          </div>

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

          {th.toc && <Contents body={prose} content={blocks} />}
          <div className="kd-prose article-content-container" ref={setProse}>
            {blocks.map((b, i) => (
              <React.Fragment key={i}>
                {renderArticleBlock(b, `b${i}`)}
                {i === Number(th.adPara) - 1 && blocks.length > Number(th.adPara) + 2 && <AdPlacement slot={ads?.bottomSlot} adsenseClient={client} size="336x280" className="kd-ad--inline" />}
                {i === 2 * Number(th.adPara) - 1 && blocks.length > 2 * Number(th.adPara) + 2 && <AdPlacement slot={ads?.articleMidSlot} adsenseClient={client} size="336x280" className="kd-ad--inline" />}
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

          {th.articleTags && (a.tags || []).length > 0 && (
            <ul className="kd-tags" aria-label="टैग">
              {a.tags!.map((t) => (
                <li key={t}>
                  <a href={tagHref(t)}>#{t.replace(/^#/, '')}</a>
                </li>
              ))}
            </ul>
          )}

          {m.showAuthorBox !== false && a.authorName && (a.authorBio || a.authorRole) && (
            <section className="kd-authorbox" aria-labelledby="author-box">
              <img src={authorPhoto} alt="" width={64} height={64} className="kd-avatar" style={{ width: 64, height: 64 }} />
              <div>
                <h2 id="author-box" className="kd-authorbox__name">
                  {th.writerPages ? <a href={authorHref(a.authorName)}>{a.authorName}</a> : a.authorName}
                </h2>
                {a.authorRole && <p className="kd-meta">{a.authorRole}</p>}
                {a.authorBio && <p className="kd-authorbox__bio">{a.authorBio}</p>}
                {th.writerPages && (
                  <a href={authorHref(a.authorName)} className="kd-link">
                    इनकी सभी ख़बरें
                  </a>
                )}
              </div>
            </section>
          )}

          {th.followBox && follow.length > 0 && (
            <aside className="kd-follow" aria-labelledby="follow-us">
              <h2 id="follow-us">ताज़ा ख़बरों के लिए फ़ॉलो करें</h2>
              <ul>
                {follow.map((l) => (
                  <li key={l.key}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="kd-follow__btn">
                      <span style={{ display: 'inline-flex', color: BRAND_ICONS[l.key]?.color }}>
                        <BrandIcon name={l.key} size={18} />
                      </span>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          {th.articleNewsletter && (
            <div className="kd-article__news">
              <NewsletterSignup source="article_page" />
            </div>
          )}

          {th.nextPrev && (prevStory || nextStory) && (
            <nav className="kd-prevnext" aria-label="और ख़बरें">
              {prevStory ? (
                <a href={articleHref(prevStory)} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onOpen(prevStory); } }} className="kd-prevnext__prev">
                  <span className="kd-meta">
                    <ChevronLeft size={14} aria-hidden="true" /> पिछली ख़बर
                  </span>
                  <span>{prevStory.title}</span>
                </a>
              ) : (
                <span />
              )}
              {nextStory && (
                <a href={articleHref(nextStory)} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onOpen(nextStory); } }} className="kd-prevnext__next">
                  <span className="kd-meta">
                    अगली ख़बर <ChevronRight size={14} aria-hidden="true" />
                  </span>
                  <span>{nextStory.title}</span>
                </a>
              )}
            </nav>
          )}

          <AdPlacement slot={ads?.articleEndSlot} adsenseClient={client} size="336x280" className="kd-ad--inline" />

          {related.length > 0 && (
            <section aria-labelledby="related" className="kd-related">
              <h2 id="related" className="kd-section-title">
                {relatedTitle}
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

        <aside className="kd-aside kd-article__aside" aria-label="साइडबार" ref={asideRef}>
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
      {/* Floating share bar for wide screens (Settings → Article page → Sharing); phones keep the bottom menu and use the Share button. */}
      <div className="kd-sharebar">
        <ShareButtons url={url} title={a.title} message={shareText.share} compact meta={m} />
      </div>
    </div>
  );
};
