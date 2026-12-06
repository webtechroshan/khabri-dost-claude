import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2, X } from 'lucide-react';
import type { PortalPopupConfig } from '../../types/news';
import { hindiVoice, POPUP_KICKERS, popupToShow, speechChunks } from '../../utils/readerTools';
import { NewsletterSignup } from './NewsletterSignup';

const RATES = [0.8, 1, 1.25, 1.5];

/** "सुनें": reads the story aloud with the device's Hindi voice. Hidden when the device has none. */
export const ListenButton: React.FC<{ title: string; html: string }> = ({ title, html }) => {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | undefined>();
  const [state, setState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [rate, setRate] = useState(1);
  const run = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => setVoice(hindiVoice(speechSynthesis.getVoices()) as SpeechSynthesisVoice | undefined);
    load();
    speechSynthesis.addEventListener('voiceschanged', load);
    return () => {
      speechSynthesis.removeEventListener('voiceschanged', load);
      speechSynthesis.cancel();
    };
  }, []);
  const stop = () => {
    run.current++;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) speechSynthesis.cancel();
    setState('idle');
  };
  // Stop when the reader moves to another story.
  useEffect(() => stop, [html]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!voice) return null;
  const start = (r = rate) => {
    stop();
    const id = run.current;
    const body = new DOMParser().parseFromString(html, 'text/html').body.textContent || '';
    const parts = speechChunks(`${title}। ${body}`);
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = r;
      if (i === parts.length - 1) u.onend = () => run.current === id && setState('idle');
      speechSynthesis.speak(u);
    });
    setState('playing');
  };

  return (
    <>
      {state === 'idle' && (
        <button type="button" onClick={() => start()} title="ख़बर सुनें">
          <Volume2 size={15} aria-hidden="true" /> सुनें
        </button>
      )}
      {state === 'playing' && (
        <button type="button" onClick={() => (speechSynthesis.pause(), setState('paused'))}>
          <Pause size={15} aria-hidden="true" /> रोकें
        </button>
      )}
      {state === 'paused' && (
        <button type="button" onClick={() => (speechSynthesis.resume(), setState('playing'))}>
          <Play size={15} aria-hidden="true" /> जारी रखें
        </button>
      )}
      {state !== 'idle' && (
        <>
          <button type="button" onClick={stop} aria-label="सुनना बंद करें" title="सुनना बंद करें">
            <Square size={15} aria-hidden="true" />
          </button>
          <label className="sr-only" htmlFor="kd-rate">
            गति
          </label>
          <select
            id="kd-rate"
            className="kd-listen__rate"
            value={rate}
            onChange={(e) => {
              const r = Number(e.target.value);
              setRate(r);
              start(r);
            }}
          >
            {RATES.map((r) => (
              <option key={r} value={r}>
                {r}x
              </option>
            ))}
          </select>
        </>
      )}
    </>
  );
};

/** Homepage popup set in Newsroom → Settings → Homepage. Off by default; once per browser session unless set otherwise. */
export const HomePopup: React.FC<{ config?: Partial<PortalPopupConfig>; scrollPct?: number }> = ({ config, scrollPct = 0 }) => {
  const cfg = popupToShow(config);
  const ref = useRef<HTMLDialogElement>(null);
  const key = cfg ? `kd-popup:${cfg.title}` : '';

  useEffect(() => {
    if (!cfg) return;
    if (cfg.showFrequency === 'once_session' && sessionStorage.getItem(key)) return;
    const open = () => {
      if (ref.current?.open) return;
      ref.current?.showModal();
      if (cfg.showFrequency === 'once_session') sessionStorage.setItem(key, '1');
    };
    if (scrollPct > 0) {
      // Settings → Homepage → Popup timing: open once the reader has scrolled this far down the page.
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (max > 0 && (window.scrollY / max) * 100 >= scrollPct) {
          window.removeEventListener('scroll', onScroll);
          open();
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }
    const t = window.setTimeout(open, cfg.delaySeconds * 1000);
    return () => window.clearTimeout(t);
  }, [key, scrollPct]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!cfg) return null;
  const close = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      className="kd-popup"
      aria-labelledby="kd-popup-title"
      onClick={(e) => (e.target === e.currentTarget || (e.target as Element).closest('a')) && close()}
    >
      <button type="button" className="kd-iconbtn kd-popup__x" aria-label="बंद करें" onClick={close}>
        <X size={22} aria-hidden="true" />
      </button>
      {cfg.imageUrl && <img src={cfg.imageUrl} alt="" className="kd-popup__img" />}
      <div className="kd-popup__body">
        <span className={`kd-popup__kicker kd-popup__kicker--${cfg.type}`}>{POPUP_KICKERS[cfg.type]}</span>
        <h2 id="kd-popup-title">{cfg.title}</h2>
        {cfg.description && <p>{cfg.description}</p>}
        {cfg.type === 'newsletter_subscribe' ? (
          <NewsletterSignup source="popup" />
        ) : (
          cfg.ctaLink &&
          cfg.ctaText && (
            <a className="kd-btn kd-btn--primary kd-btn--block" href={cfg.ctaLink} {...(cfg.ctaLink.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {cfg.ctaText}
            </a>
          )
        )}
      </div>
    </dialog>
  );
};
