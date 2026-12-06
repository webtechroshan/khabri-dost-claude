import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Flame, Pause, Play } from "lucide-react";
import type { NewsArticle } from "../../types/news";
import { publishedTime } from "../../utils/articleVisibility";
import { StoryCard } from "./StoryCard";
import { articleHref, timeAgo } from "./format";

interface Props {
  /** Hero slider stories (first one is the lead). */
  slides: NewsArticle[];
  /** Four stories stacked in the middle column. */
  stack: NewsArticle[];
  /** Headlines for the bottom-to-top brief ticker. */
  briefs: NewsArticle[];
  onOpen: (a: NewsArticle) => void;
  /** Settings → Homepage → Top slider. */
  autoPlay?: boolean;
  seconds?: number;
}

/**
 * Homepage spotlight (original FE-HOME-001): hero slider | 4-story stack | "संक्षेप में" brief ticker.
 * Real articles only; the slider stops on hover/focus, on the pause button and for reduced motion.
 */
export const Spotlight: React.FC<Props> = ({
  slides,
  stack,
  briefs,
  onOpen,
  autoPlay = true,
  seconds = 6,
}) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused || held || !autoPlay) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(
      () => setIndex((i) => (i + 1) % count),
      seconds * 1000,
    );
    return () => window.clearTimeout(t);
  }, [index, count, paused, held, autoPlay, seconds]);

  const go = (step: number) => setIndex((i) => (i + step + count) % count);
  const hold = {
    onMouseEnter: () => setHeld(true),
    onMouseLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: () => setHeld(false),
  };

  return (
    <section className="kd-spot-wrap" aria-labelledby="kd-spot-title">
      <h2 id="kd-spot-title" className="kd-spot__head">
        <Flame size={18} aria-hidden="true" />
        प्रमुख सुर्खियाँ
      </h2>
      <div className="kd-spot">
        <div
          className="kd-spot__slider"
          role="region"
          aria-roledescription="carousel"
          aria-label="प्रमुख सुर्खियाँ"
          {...hold}
        >
          {slides.map((a, i) => (
            <div
              key={a.id}
              className="kd-spot__slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}`}
              hidden={i !== index}
            >
              <StoryCard
                article={a}
                variant="lead"
                headingLevel={2}
                priority={i === 0}
                onOpen={onOpen}
              />
            </div>
          ))}
          {count > 1 && (
            <div className="kd-spot__controls">
              <button
                type="button"
                className="kd-iconbtn"
                onClick={() => go(-1)}
                aria-label="पिछली ख़बर"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span className="kd-spot__dots" aria-hidden="true">
                {slides.map((a, i) => (
                  <span
                    key={a.id}
                    className={i === index ? "is-on" : undefined}
                  />
                ))}
              </span>
              <span className="sr-only" aria-live="polite">
                {index + 1} / {count}
              </span>
              {autoPlay && (
                <button
                  type="button"
                  className="kd-iconbtn"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "स्लाइड चलाएँ" : "स्लाइड रोकें"}
                >
                  {paused ? (
                    <Play size={16} aria-hidden="true" />
                  ) : (
                    <Pause size={16} aria-hidden="true" />
                  )}
                </button>
              )}
              <button
                type="button"
                className="kd-iconbtn"
                onClick={() => go(1)}
                aria-label="अगली ख़बर"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {stack.length > 0 && (
          <section className="kd-spot__stack" aria-labelledby="kd-stack-title">
            <h3 id="kd-stack-title" className="kd-panel-title">
              ख़ास ख़बरें
            </h3>
            {stack.map((a) => (
              <StoryCard
                key={a.id}
                article={a}
                variant="row"
                headingLevel={3}
                onOpen={onOpen}
              />
            ))}
          </section>
        )}

        {briefs.length > 0 && <BriefPanel briefs={briefs} onOpen={onOpen} />}
      </div>
    </section>
  );
};


/** Numbered headline panel that scrolls bottom-to-top (original SpotlightBriefTicker); used on the homepage and article sidebar. */
export const BriefPanel: React.FC<{ briefs: NewsArticle[]; onOpen: (a: NewsArticle) => void; titleId?: string }> = ({ briefs, onOpen, titleId = "kd-brief-title" }) => (
    <section className="kd-brief" aria-labelledby={titleId}>
      <h3 id={titleId} className="kd-panel-title">
        बड़ी सुर्खियाँ
      </h3>
      <div className="kd-brief__viewport">
        <div
          className="kd-brief__track"
          style={{
            animationDuration: `${Math.max(24, briefs.length * 5)}s`,
          }}
        >
          {[false, true].map((copy) => (
            <ol
              key={String(copy)}
              className="kd-brief__list"
              aria-hidden={copy || undefined}
            >
              {briefs.map((a, i) => (
                <li key={a.id} data-n={i + 1}>
                  <time dateTime={publishedTime(a)}>
                    {timeAgo(publishedTime(a))}
                  </time>
                  <a
                    href={articleHref(a)}
                    tabIndex={copy ? -1 : undefined}
                    onClick={(e) => {
                      if (
                        e.metaKey ||
                        e.ctrlKey ||
                        e.shiftKey ||
                        e.button !== 0
                      )
                        return;
                      e.preventDefault();
                      onOpen(a);
                    }}
                  >
                    {a.title}
                  </a>
                </li>
              ))}
            </ol>
          ))}
        </div>
      </div>
    </section>
);
