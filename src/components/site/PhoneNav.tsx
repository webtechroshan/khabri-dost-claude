import React, { useEffect, useRef } from 'react';
import { Clock, Flame, Home, Newspaper, PenLine, PlaySquare, Radio, User, X } from 'lucide-react';
import { BrandIcon, BRAND_ICONS } from './BrandIcons';
import { NewsletterSignup } from './NewsletterSignup';

type Social = { key: string; label: string; url: string };
export type PhoneTab = 'home' | 'latest' | 'shorts' | 'trending' | '';

/** Backlog item 16: the phone bar the owner asked for: Home, Recent, Shorts, Trending, Profile. */
export const BottomNav: React.FC<{ current: PhoneTab; onProfile: () => void }> = ({ current, onProfile }) => {
  const tab = (id: PhoneTab, href: string, icon: React.ReactNode, label: string) => (
    <a href={href} aria-current={current === id ? 'page' : undefined}>
      {icon}
      <span>{label}</span>
    </a>
  );
  return (
    <nav className="kd-bnav" aria-label="मुख्य नेविगेशन">
      {tab('home', '/', <Home size={20} aria-hidden="true" />, 'होम')}
      {tab('latest', '/archive', <Clock size={20} aria-hidden="true" />, 'ताज़ा')}
      {tab('shorts', '/shorts', <PlaySquare size={20} aria-hidden="true" />, 'शॉर्ट्स')}
      {tab('trending', '/category/trending', <Flame size={20} aria-hidden="true" />, 'ट्रेंडिंग')}
      <button type="button" onClick={onProfile} aria-haspopup="dialog">
        <User size={20} aria-hidden="true" />
        <span>प्रोफ़ाइल</span>
      </button>
    </nav>
  );
};

/** WhatsApp / Telegram channel cards (shown only when the links are set in Settings → Social). */
export const ChannelCards: React.FC<{ socials: Social[] }> = ({ socials }) => {
  const channels = socials.filter((s) => s.key === 'whatsappChannel' || s.key === 'telegramChannel');
  if (channels.length === 0) return null;
  return (
    <div className="kd-channels">
      {channels.map((s) => (
        <a key={s.key} href={s.url} target="_blank" rel="noopener noreferrer" style={{ '--ch': BRAND_ICONS[s.key]?.color } as React.CSSProperties}>
          <BrandIcon name={s.key} size={26} />
          <span>
            <strong>{s.key === 'whatsappChannel' ? 'WhatsApp चैनल' : 'Telegram चैनल'}</strong>
            <small>ताज़ा ख़बरें सीधे फ़ोन पर</small>
          </span>
        </a>
      ))}
    </div>
  );
};

/** "प्रोफ़ाइल" bottom sheet: newsletter, channels and reader shortcuts. Nothing about the reader is stored here. */
export const ProfileSheet: React.FC<{ socials: Social[]; showEPaper: boolean; hasLive: boolean; isStaff: boolean; signIn: boolean; onClose: () => void; onOpenNewsroom: () => void }> = ({
  socials,
  showEPaper,
  hasLive,
  isStaff,
  signIn,
  onClose,
  onOpenNewsroom,
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  const close = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      className="kd-sheet"
      aria-labelledby="kd-sheet-title"
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop or on a link closes the sheet.
        if (e.target === e.currentTarget || (e.target as Element).closest('a')) close();
      }}
    >
      <div className="kd-sheet__head">
        <h2 id="kd-sheet-title">आपके लिए</h2>
        <button type="button" className="kd-iconbtn" aria-label="बंद करें" onClick={close}>
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <div className="kd-quick">
        {hasLive && (
          <a href="/live">
            <Radio size={20} aria-hidden="true" /> लाइव
          </a>
        )}
        {showEPaper && (
          <a href="/epaper">
            <Newspaper size={20} aria-hidden="true" /> ई-पेपर
          </a>
        )}
        <a href="/videos">
          <PlaySquare size={20} aria-hidden="true" /> वीडियो
        </a>
        <a href="/submit-news">
          <PenLine size={20} aria-hidden="true" /> ख़बर भेजें
        </a>
      </div>
      <ChannelCards socials={socials} />
      <section className="kd-sheet__news" aria-label="न्यूज़लेटर">
        <NewsletterSignup source="sidebar" />
      </section>
      <div className="kd-sheet__foot" lang="en">
        {isStaff ? (
          <button
            type="button"
            className="kd-btn kd-btn--secondary kd-btn--block"
            onClick={() => {
              close();
              onOpenNewsroom();
            }}
          >
            Open newsroom
          </button>
        ) : (
          signIn && (
            <a href="/login" className="kd-btn kd-btn--ghost kd-btn--block">
              <User size={16} aria-hidden="true" /> Newsroom sign in
            </a>
          )
        )}
      </div>
    </dialog>
  );
};
