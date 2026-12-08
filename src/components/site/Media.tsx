import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, Play, X } from 'lucide-react';
import type { NewsArticle } from '../../types/news';
import { articleHref, cardImage, timeAgo } from './format';
import { extractYouTubeId } from '../../utils/articleContentParser';
import { publishedTime } from '../../utils/articleVisibility';

type Open = (a: NewsArticle) => void;
const SAFE_URL = /^(https?:\/\/|\/)/;

/** A playable video: a YouTube id, or an MP4/WebM file on this site or over https. */
export function videoSource(url?: string): { yt: string } | { file: string } | null {
  if (!url) return null;
  const yt = url.match(/youtube\.com\/shorts\/([\w-]{11})/)?.[1] || extractYouTubeId(url);
  if (yt) return { yt };
  return SAFE_URL.test(url) && /\.(mp4|webm)(\?|#|$)/i.test(url) ? { file: url } : null;
}

/** Lead image plus gallery images, without duplicates or unsafe URLs. */
export const photosOf = (a: NewsArticle) =>
  Array.from(new Set([a.imageUrl, ...(a.galleryImages || [])].filter((u): u is string => !!u && /^(https?:|data:image\/|\/)/.test(u))));

const openLink = (a: NewsArticle, onOpen: Open) => (e: React.MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  onOpen(a);
};

const thumb = (a: NewsArticle) => {
  const s = videoSource(a.videoUrl);
  return cardImage(a) || (s && 'yt' in s ? `https://i.ytimg.com/vi/${s.yt}/hqdefault.jpg` : '');
};

/** One article's video: an MP4 player, or a YouTube facade that loads the embed only after a click. */
/** `autoplay`: start muted at once (not for readers who ask for less motion). `float`: once playing, keep it in a corner while scrolled past. */
export const VideoPlayer: React.FC<{ a: NewsArticle; autoplay?: boolean; float?: boolean }> = ({ a, autoplay, float }) => {
  const auto = !!autoplay && typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [playing, setPlaying] = useState(auto);
  const [past, setPast] = useState(false);
  const [closed, setClosed] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = slot.current;
    if (!float || !playing || !el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [float, playing]);
  const src = videoSource(a.videoUrl);
  if (!src) return null;
  const floating = !!float && playing && past && !closed;
  return (
    <div ref={slot} className={float ? 'kd-vslot' : undefined}>
    <div className={`kd-vstudio__player${floating ? ' kd-vstudio__player--float' : ''}`}>
      {floating && (
        <button type="button" className="kd-vfloat__close" onClick={() => setClosed(true)} aria-label="छोटी विंडो बंद करें">
          <X size={16} aria-hidden="true" />
        </button>
      )}
      {'file' in src ? (
        <video src={src.file} poster={cardImage(a) || undefined} controls preload={auto ? 'metadata' : 'none'} playsInline autoPlay={auto} muted={auto} onPlay={() => setPlaying(true)} />
      ) : playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${src.yt}?autoplay=1&rel=0${auto ? '&mute=1&playsinline=1' : ''}`}
          title={a.title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" className="kd-vstudio__facade" onClick={() => setPlaying(true)} aria-label={`वीडियो चलाएँ: ${a.title}`}>
          {thumb(a) && <img src={thumb(a)} alt="" width={1200} height={675} loading="lazy" decoding="async" />}
          <span className="kd-vstudio__play" aria-hidden="true">
            <Play size={30} fill="currentColor" />
          </span>
        </button>
      )}
    </div>
    </div>
  );
};

/** FE-HOME-006: one player with a playlist. YouTube loads only after a click (privacy-enhanced embed). */
export const VideoStudio: React.FC<{ videos: NewsArticle[]; onOpen: Open; title?: string }> = ({ videos, onOpen, title = 'वीडियो' }) => {
  const [i, setI] = useState(0);
  const list = videos.filter((a) => videoSource(a.videoUrl));
  if (list.length === 0) return null;
  const cur = list[Math.min(i, list.length - 1)];
  return (
    <section className="kd-vstudio" aria-labelledby="sec-video">
      <h2 id="sec-video" className="kd-section-title">
        <a href="/videos">{title}</a>
      </h2>
      <div className="kd-vstudio__grid">
        <div className="kd-vstudio__main">
          <VideoPlayer key={cur.id} a={cur} />
          <h3 className="kd-vstudio__title">
            <a href={articleHref(cur)} onClick={openLink(cur, onOpen)}>
              {cur.title}
            </a>
          </h3>
          <p className="kd-meta">
            <time dateTime={publishedTime(cur)}>{timeAgo(publishedTime(cur))}</time>
          </p>
        </div>
        {list.length > 1 && (
          <ol className="kd-vstudio__list" aria-label="वीडियो की सूची">
            {list.map((a, n) => (
              <li key={a.id}>
                <button
                  type="button"
                  aria-pressed={a.id === cur.id}
                  onClick={() => setI(n)}
                >
                  <span className="kd-vstudio__thumb">{thumb(a) && <img src={thumb(a)} alt="" width={160} height={90} loading="lazy" decoding="async" />}</span>
                  <span className="kd-vstudio__ltitle">{a.title}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
};

/** Homepage strip of vertical cards that open the /shorts reader at that story. */
export const ShortsRow: React.FC<{ items: NewsArticle[]; title?: string }> = ({ items, title = 'शॉर्ट्स: एक मिनट में ख़बर' }) => {
  const list = items.filter((a) => cardImage(a));
  if (list.length < 3) return null;
  return (
    <section className="kd-shortsrow" aria-labelledby="sec-shorts">
      <h2 id="sec-shorts" className="kd-section-title">
        <a href="/shorts">{title}</a>
      </h2>
      {/* Slides right to left (two copies for a seamless loop); stops on hover, touch or keyboard focus. */}
      <div className="kd-shortsrow__viewport">
        <div className="kd-shortsrow__track" style={{ ['--kd-dur' as string]: `${Math.max(30, list.length * 6)}s` } as React.CSSProperties}>
          {[false, true].map((copy) => (
            <ul key={String(copy)} role="list" aria-hidden={copy || undefined}>
              {list.map((a) => (
                <li key={a.id}>
                  <a href={`/shorts#s-${encodeURIComponent(a.id)}`} tabIndex={copy ? -1 : undefined}>
                    <img src={cardImage(a)} alt="" width={180} height={320} loading="lazy" decoding="async" />
                    <span>{a.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
};

/** Full-screen photo viewer: arrow buttons, ←/→ keys, Esc to close. */
export const Lightbox: React.FC<{ a: NewsArticle; start?: number; onClose: () => void; onOpen: Open }> = ({ a, start = 0, onClose, onOpen }) => {
  const photos = photosOf(a);
  const [i, setI] = useState(start);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const go = (step: number) => setI((n) => (n + step + photos.length) % photos.length);
  const caption = photos[i] === a.imageUrl ? a.imageCaption : a.galleryCaptions?.[(a.galleryImages || []).indexOf(photos[i])];
  return (
    <dialog
      ref={ref}
      className="kd-lightbox"
      aria-label={`${a.title}: फ़ोटो`}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1);
        if (e.key === 'ArrowRight') go(1);
      }}
    >
      <div className="kd-lightbox__bar">
        <span>
          {i + 1} / {photos.length}
        </span>
        <button type="button" onClick={() => ref.current?.close()} aria-label="बंद करें">
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <figure className="kd-lightbox__fig">
        <img src={photos[i]} alt={`${a.title} — फ़ोटो ${i + 1}`} />
        <figcaption>
          {caption && <span>{caption} </span>}
          <a
            href={articleHref(a)}
            onClick={(e) => {
              openLink(a, onOpen)(e);
              ref.current?.close();
            }}
          >
            पूरी ख़बर पढ़ें ›
          </a>
        </figcaption>
      </figure>
      {photos.length > 1 && (
        <>
          <button type="button" className="kd-lightbox__nav kd-lightbox__nav--prev" onClick={() => go(-1)} aria-label="पिछली फ़ोटो">
            <ChevronLeft size={28} aria-hidden="true" />
          </button>
          <button type="button" className="kd-lightbox__nav kd-lightbox__nav--next" onClick={() => go(1)} aria-label="अगली फ़ोटो">
            <ChevronRight size={28} aria-hidden="true" />
          </button>
        </>
      )}
    </dialog>
  );
};

/** FE-HOME-007: stories with two or more photos; a card opens the lightbox. */
export const PhotoGallery: React.FC<{ items: NewsArticle[]; onOpen: Open; title?: string }> = ({ items, onOpen, title = 'फ़ोटो गैलरी' }) => {
  const [open, setOpen] = useState<NewsArticle | null>(null);
  const list = items.filter((a) => photosOf(a).length >= 2);
  if (list.length === 0) return null;
  return (
    <section className="kd-photos" aria-labelledby="sec-photos">
      <h2 id="sec-photos" className="kd-section-title">
        {title}
      </h2>
      <ul role="list">
        {list.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => setOpen(a)} aria-haspopup="dialog">
              <img src={photosOf(a)[0]} alt="" width={400} height={300} loading="lazy" decoding="async" />
              <span className="kd-photos__count">
                <Images size={14} aria-hidden="true" /> {photosOf(a).length}
              </span>
              <span className="kd-photos__title">{a.title}</span>
            </button>
          </li>
        ))}
      </ul>
      {open && <Lightbox a={open} onClose={() => setOpen(null)} onOpen={onOpen} />}
    </section>
  );
};

const words = (t: string, n: number) => {
  const w = (t || '').replace(/\s+/g, ' ').trim().split(' ');
  return w.length > n ? `${w.slice(0, n).join(' ')}…` : w.join(' ');
};

/** Backlog item 3: /shorts, one story per screen, scroll or swipe up for the next. */
export const ShortsView: React.FC<{ articles: NewsArticle[]; onOpen: Open }> = ({ articles, onOpen }) => {
  const list = articles.slice(0, 30);
  useEffect(() => {
    const id = decodeURIComponent(location.hash.replace(/^#s-/, ''));
    if (id) document.getElementById(`s-${id}`)?.scrollIntoView({ block: 'start' });
  }, [list.length]);
  return (
    <div className="kd-container kd-page kd-shorts-page">
      <h1 className="kd-page-title">शॉर्ट्स</h1>
      <p className="kd-meta">एक मिनट में ताज़ा ख़बरें। अगली ख़बर के लिए ऊपर स्क्रॉल करें।</p>
      {list.length === 0 ? (
        <p className="kd-empty__title">अभी कोई ख़बर नहीं है।</p>
      ) : (
        <ol className="kd-shorts" aria-label="शॉर्ट ख़बरें">
          {list.map((a) => (
            <li key={a.id} id={`s-${a.id}`} className="kd-short">
              <article>
                {cardImage(a) && <img src={cardImage(a)} alt={a.imageAltText || ''} width={1200} height={675} loading="lazy" decoding="async" />}
                <div className="kd-short__body">
                  <h2>{a.title}</h2>
                  <p>{words(a.summary, 60)}</p>
                  <p className="kd-meta">
                    <time dateTime={publishedTime(a)}>{timeAgo(publishedTime(a))}</time>
                  </p>
                  <a className="kd-btn kd-btn--primary" href={articleHref(a)} onClick={openLink(a, onOpen)}>
                    पूरी ख़बर पढ़ें
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};
