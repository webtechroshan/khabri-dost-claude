import React, { useEffect, useRef, useState } from 'react';
import { Menu, Search, X, Home, PlaySquare, Newspaper, Radio, User, ChevronDown, Tv, PenLine, Archive, Smartphone } from 'lucide-react';
import { BottomNav, ChannelCards, ProfileSheet, type PhoneTab } from './PhoneNav';
import type { NewsArticle, PortalSettings } from '../../types/news';
import { articleHref, categoryHref, categoryLabel } from './format';
import { BrandIcon, BRAND_ICONS } from './BrandIcons';
import { POLICY_PATHS, buildPath } from '../../utils/routes';
import { subcategoriesOf } from '../../utils/subcategories';
import { themeOf } from '../../utils/themeOptions';
import { brand, brandFrom } from '../../utils/head';
import { menuLinksOf } from '../../utils/menuLinks';

export interface NavCategory {
  id: string;
  label: string;
}

interface Props {
  settings: PortalSettings;
  categories: NavCategory[];
  /** Active category id, or '' when not on a category page. */
  activeCategory: string;
  isHome: boolean;
  isArticle: boolean;
  searchQuery: string;
  onSearch: (q: string) => void;
  /** Ticker headlines; `breaking` = the first ones are real breaking stories (last 24 h). */
  ticker: { breaking: boolean; items: NewsArticle[]; trending: NewsArticle[] };
  hasLive: boolean;
  isStaff: boolean;
  onOpenNewsroom: () => void;
  /** Stories for "suggestions while typing" (Settings → Header → Search). */
  suggestFrom: NewsArticle[];
}

/** Up to `max` headlines containing the typed text (2+ characters). */
export const suggestHeadlines = (items: NewsArticle[], q: string, max = 6) => {
  const s = q.trim().toLowerCase();
  return s.length < 2 ? [] : items.filter((a) => (a.title || '').toLowerCase().includes(s)).slice(0, max);
};

const IST = 'Asia/Kolkata';
const DATE_FORMATS: Record<string, [string, Intl.DateTimeFormatOptions]> = {
  long: ['hi-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }],
  medium: ['hi-IN', { day: 'numeric', month: 'long', year: 'numeric' }],
  short: ['en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }],
  en: ['en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }],
};
/** Date and time in India for the top strip (Appearance → Header). */
export function indiaDateTime(now: Date, dateStyle: string, clock: string | null): string {
  const [loc, opts] = DATE_FORMATS[dateStyle] || DATE_FORMATS.long;
  const date = now.toLocaleDateString(loc, { ...opts, timeZone: IST });
  if (!clock) return date;
  const time = now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', ...(clock === '12s' ? { second: '2-digit' } : {}), hour12: clock !== '24', timeZone: IST });
  return `${date} · ${time} IST`;
}

/** Ticks once a second with seconds shown, otherwise every 15 s (the minute never lags long). */
const TopDate: React.FC<{ dateStyle: string; clock: string | null }> = ({ dateStyle, clock }) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!clock) return;
    const id = window.setInterval(() => setNow(new Date()), clock === '12s' ? 1000 : 15000);
    return () => window.clearInterval(id);
  }, [clock]);
  return <span suppressHydrationWarning>{indiaDateTime(now, dateStyle, clock)}</span>;
};

const SOCIAL_LABELS: Record<string, string> = {
  whatsappChannel: 'WhatsApp',
  whatsappGroup: 'WhatsApp ग्रुप',
  telegramChannel: 'Telegram',
  facebook: 'Facebook',
  twitter: 'X',
  youtube: 'YouTube',
  instagram: 'Instagram',
  googleNews: 'Google News',
};

export function socialLinksOf(settings: PortalSettings): Array<{ key: string; label: string; url: string }> {
  const links = (settings.headerFooter?.socialLinks || {}) as unknown as Record<string, string>;
  const more = (settings.headerFooter?.customSocialChannels || [])
    .filter((c) => c && c.enabled !== false && (c.platform || '').trim())
    .map((c) => ({ key: `custom:${c.id}`, label: c.platform.trim().slice(0, 30), url: (c.url || '').trim() }));
  return [...Object.entries(SOCIAL_LABELS).map(([key, label]) => ({ key, label, url: (links[key] || '').trim() })), ...more].filter((l) =>
    /^https?:\/\//.test(l.url)
  );
}

const Wordmark: React.FC<{ settings: PortalSettings; compact?: boolean }> = ({ settings, compact }) => {
  const hf = settings.headerFooter;
  const name = brandFrom(hf).name;
  if (hf?.logoUrl) {
    const img = <img src={hf.logoUrl} alt={name} className="kd-logo__img" style={{ height: compact ? 32 : Math.min(Math.max(hf.headerLogoHeight || 48, 32), 56) }} />;
    // Phone logo (Settings → Branding): a smaller file for screens under 768px.
    return hf.mobileLogoUrl ? (
      <picture>
        <source media="(max-width: 767px)" srcSet={hf.mobileLogoUrl} />
        {img}
      </picture>
    ) : (
      img
    );
  }
  return (
    <span className="kd-logo__text">
      <i aria-hidden="true" />
      {name}
    </span>
  );
};

/**
 * Site header. Desktop: utility strip, masthead and a sticky category bar (the only sticky part).
 * Phones: a 56px sticky top bar and a scrollable category row; the full menu opens as a dialog.
 */
export const SiteHeader: React.FC<Props> = ({
  settings,
  categories,
  activeCategory,
  isHome,
  isArticle,
  searchQuery,
  onSearch,
  ticker,
  hasLive,
  isStaff,
  onOpenNewsroom,
  suggestFrom,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(!!searchQuery);
  const [q, setQ] = useState(searchQuery);
  const searchRef = useRef<HTMLInputElement>(null);
  // Which search form has focus ('desk' or 'box'); suggestions show only under that one.
  const [typingIn, setTypingIn] = useState('');
  const showEPaper = settings.headerFooter?.headerShowEPaper !== false;
  const socials = socialLinksOf(settings);
  const extraLinks = menuLinksOf(settings.headerFooter?.menuLinks);
  const th = themeOf(settings);
  const speed = th.tickerSpeed === 'slow' ? 1.5 : th.tickerSpeed === 'fast' ? 0.65 : 1;

  useEffect(() => setQ(searchQuery), [searchQuery]);
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTypingIn('');
    if (q.trim()) onSearch(q.trim());
  };
  const hits = th.searchSuggest ? suggestHeadlines(suggestFrom, q) : [];
  const focusProps = (id: string) => ({
    onFocus: () => setTypingIn(id),
    onBlur: (e: React.FocusEvent<HTMLFormElement>) => !e.currentTarget.contains(e.relatedTarget as Node) && setTypingIn(''),
    onKeyDown: (e: React.KeyboardEvent) => e.key === 'Escape' && setTypingIn(''),
  });
  const suggestions = (id: string) =>
    typingIn === id &&
    hits.length > 0 && (
      <ul className="kd-suggest" aria-label="मिलती-जुलती ख़बरें">
        {hits.map((a) => (
          <li key={a.id}>
            <a href={articleHref(a)} onClick={() => (setTypingIn(''), setSearchOpen(false))}>
              {a.title}
            </a>
          </li>
        ))}
      </ul>
    );

  const navLink = (c: NavCategory) => (
    <li key={c.id}>
      <a href={categoryHref(c.id)} aria-current={activeCategory === c.id ? 'page' : undefined}>
        {c.label}
      </a>
    </li>
  );

  return (
    <>
      <a href="#main-content" className="kd-skip">
        मुख्य सामग्री पर जाएँ
      </a>

      {/* Desktop utility strip */}
      <div className="kd-util">
        <div className="kd-container kd-util__row">
          <TopDate dateStyle={String(th.dateStyle)} clock={th.showTime ? String(th.topClock) : null} />
          <nav aria-label="उपयोगी लिंक">
            {hasLive && (
              <a href="/live" className="kd-pill kd-pill--live">
                <Tv size={14} aria-hidden="true" /> लाइव
              </a>
            )}
            {showEPaper && (
              <a href="/epaper" className="kd-pill">
                <Newspaper size={14} aria-hidden="true" /> ई-पेपर
              </a>
            )}
            <a href="/submit-news" className="kd-pill">
              <PenLine size={14} aria-hidden="true" /> ख़बर भेजें
            </a>
            {editionsOf(th).map((e) => (
              <a key={e.url} href={e.url} className="kd-pill" rel="noopener">
                {e.name}
              </a>
            ))}
            {socials.length > 0 && (
              <span className="kd-social">
                {socials.map((s) => (
                  <a key={s.key} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label} className="kd-social__a" style={{ background: BRAND_ICONS[s.key]?.color }}>
                    <BrandIcon name={s.key} size={14} />
                  </a>
                ))}
              </span>
            )}
            {isStaff && (
              <button type="button" className="kd-util__btn" onClick={onOpenNewsroom}>
                Newsroom
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Masthead (tablet/desktop) and top bar (phones) */}
      <header className="kd-mast">
        <div className="kd-container kd-mast__row">
          <button type="button" className="kd-iconbtn" aria-label="मेनू खोलें" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <Menu size={22} aria-hidden="true" />
          </button>
          <a href="/" className="kd-logo" aria-label={`${brandFrom(settings.headerFooter).name} — होम`}>
            <Wordmark settings={settings} />
            {settings.headerFooter?.siteTagline?.trim() && <span className="kd-logo__tag">{settings.headerFooter.siteTagline.trim()}</span>}
          </a>
          <form role="search" className="kd-mast__search" onSubmit={submit} {...focusProps('desk')}>
            <Search size={16} aria-hidden="true" />
            <label htmlFor="kd-q-desk" className="sr-only">
              ख़बर खोजें
            </label>
            <input id="kd-q-desk" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ख़बरें खोजें…" />
            {suggestions('desk')}
          </form>
          <button
            type="button"
            className="kd-iconbtn kd-mast__searchbtn"
            aria-label={searchOpen ? 'खोज बंद करें' : 'ख़बर खोजें'}
            aria-expanded={searchOpen}
            aria-controls="kd-search"
            onClick={() => setSearchOpen((v) => !v)}
          >
            {searchOpen ? <X size={22} aria-hidden="true" /> : <Search size={22} aria-hidden="true" />}
          </button>
        </div>
        {searchOpen && (
          <div className="kd-container" id="kd-search">
            <form role="search" className="kd-search-row kd-search-row--header" onSubmit={submit} {...focusProps('box')}>
              <label htmlFor="kd-q" className="sr-only">
                ख़बर खोजें
              </label>
              <input id="kd-q" ref={searchRef} className="kd-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ख़बर, जगह या विषय खोजें…" />
              <button type="submit" className="kd-btn kd-btn--primary">
                खोजें
              </button>
              {suggestions('box')}
            </form>
          </div>
        )}
      </header>

      {/* Category navigation: sticky on desktop, scroll row on phones */}
      <nav className="kd-nav" aria-label="श्रेणियाँ">
        <div className="kd-container">
          <ul>
            <li>
              <a href="/" className="kd-nav__home" aria-current={isHome && !activeCategory ? 'page' : undefined}>
                <Home size={16} aria-hidden="true" /> होम
              </a>
            </li>
            {categories.map((c) => (subcategoriesOf(c.id).length > 0 ? <StatesMenu key={c.id} category={c} active={activeCategory === c.id} /> : navLink(c)))}
            {extraLinks.map((l) => (
              <li key={l.url + l.label}>
                <a href={l.url} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {l.label}
                </a>
              </li>
            ))}
            {hasLive && (
              <li>
                <a href="/live" className="kd-nav__live">
                  <Radio size={16} aria-hidden="true" /> लाइव कवरेज
                </a>
              </li>
            )}
          </ul>
        </div>
      </nav>

      {th.breakingTicker && ticker.items.length > 0 && !isArticle && (
        <Ticker label={String(ticker.breaking ? th.breakingLabel : th.latestLabel)} items={ticker.items} secondsPerItem={7 * speed} variant={ticker.breaking ? 'breaking' : undefined} />
      )}
      {th.trendingTicker && ticker.trending.length > 0 && !isArticle && <Ticker label={String(th.trendingLabel)} items={ticker.trending} secondsPerItem={12 * speed} variant="trending" />}
      {isHome && !activeCategory && (settings.trendingTopics || []).length > 0 && (
        <nav className="kd-hashtags" aria-label="ट्रेंडिंग विषय">
          <div className="kd-container">
            <ul>
              {(settings.trendingTopics || []).map((t) => (
                <li key={t}>
                  <a href={buildPath({ page: 'search', value: t.replace(/^#+/, '').replace(/_/g, ' ') })}>#{t.replace(/^#+/, '')}</a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      {menuOpen && (
        <MenuDrawer
          categories={categories}
          extraLinks={extraLinks}
          showEPaper={showEPaper}
          hasLive={hasLive}
          isStaff={isStaff}
          signIn={th.staffLink === true}
          socials={socials}
          onClose={() => setMenuOpen(false)}
          onOpenNewsroom={() => {
            setMenuOpen(false);
            onOpenNewsroom();
          }}
        />
      )}

      {profileOpen && (
        <ProfileSheet
          socials={socials}
          showEPaper={showEPaper}
          hasLive={hasLive}
          isStaff={isStaff}
          signIn={th.staffLink === true}
          onClose={() => setProfileOpen(false)}
          onOpenNewsroom={onOpenNewsroom}
        />
      )}

      {<BottomNav current={phoneTab(isHome, activeCategory)} onProfile={() => setProfileOpen(true)} />}
    </>
  );
};

/** "राज्य" nav item with a states panel (original FE-HEADER-002). Opens on click; Escape or a click outside closes it. */
const StatesMenu: React.FC<{ category: NavCategory; active: boolean }> = ({ category, active }) => {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  return (
    <li ref={root} className="kd-nav__drop">
      <a href={categoryHref(category.id)} aria-current={active ? 'page' : undefined}>
        {category.label}
      </a>
      <button type="button" className="kd-nav__caret" aria-expanded={open} aria-controls="kd-states" aria-label={`${category.label}: सभी राज्य`} onClick={() => setOpen((v) => !v)}>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div id="kd-states" className="kd-states" onClick={(e) => (e.target as Element).closest('a') && setOpen(false)}>
          <ul>
            {subcategoriesOf(category.id).map((s) => (
              <li key={s.id}>
                <a href={`${categoryHref(category.id)}/${s.id}`}>{s.label}</a>
              </li>
            ))}
          </ul>
          <a className="kd-states__all" href={categoryHref(category.id)}>
            सभी राज्यों की ख़बरें →
          </a>
        </div>
      )}
    </li>
  );
};

const MenuDrawer: React.FC<{
  categories: NavCategory[];
  extraLinks: ReturnType<typeof menuLinksOf>;
  showEPaper: boolean;
  hasLive: boolean;
  isStaff: boolean;
  signIn: boolean;
  socials: Array<{ key: string; label: string; url: string }>;
  onClose: () => void;
  onOpenNewsroom: () => void;
}> = ({ categories, extraLinks, showEPaper, hasLive, isStaff, signIn, socials, onClose, onOpenNewsroom }) => {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.querySelector<HTMLElement>('button, a')?.focus();
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panel.current) {
        const items = panel.current.querySelectorAll<HTMLElement>('a, button');
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      opener?.focus?.();
    };
  }, [onClose]);

  // Accordion: one category's sub-sections open at a time.
  const [openCat, setOpenCat] = useState<string | null>(null);
  // Any link inside closes the menu (navigation is handled by the app).
  const onClick = (e: React.MouseEvent) => {
    if ((e.target as Element).closest('a')) onClose();
  };

  return (
    <div className="kd-drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} className="kd-drawer" role="dialog" aria-modal="true" aria-label="मेनू" onClick={onClick}>
        <div className="kd-drawer__head">
          <span className="kd-logo__text">
            <i aria-hidden="true" />
            {brand().name}
          </span>
          <button type="button" className="kd-iconbtn" aria-label="मेनू बंद करें" onClick={onClose}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="kd-quick kd-quick--drawer">
          {hasLive && (
            <a href="/live">
              <Radio size={20} aria-hidden="true" /> लाइव
            </a>
          )}
          <a href="/videos">
            <PlaySquare size={20} aria-hidden="true" /> वीडियो
          </a>
          <a href="/shorts">
            <Smartphone size={20} aria-hidden="true" /> शॉर्ट्स
          </a>
          {showEPaper && (
            <a href="/epaper">
              <Newspaper size={20} aria-hidden="true" /> ई-पेपर
            </a>
          )}
          <a href="/submit-news">
            <PenLine size={20} aria-hidden="true" /> ख़बर भेजें
          </a>
          <a href="/archive">
            <Archive size={20} aria-hidden="true" /> संग्रह
          </a>
        </div>
        <ChannelCards socials={socials} />
        <nav aria-label="श्रेणियाँ">
          <h2 className="kd-drawer__title">श्रेणियाँ</h2>
          <ul className="kd-drawer__list">
            {categories.map((c) => (
              <li key={c.id}>
                <div className="kd-drawer__row">
                  <a href={categoryHref(c.id)}>{c.label}</a>
                  {subcategoriesOf(c.id).length > 0 && (
                    <button
                      type="button"
                      className="kd-drawer__toggle"
                      aria-expanded={openCat === c.id}
                      aria-controls={`dsub-${c.id}`}
                      aria-label={`${c.label}: उप-श्रेणियाँ`}
                      onClick={() => setOpenCat((o) => (o === c.id ? null : c.id))}
                    >
                      <ChevronDown size={18} aria-hidden="true" />
                    </button>
                  )}
                </div>
                {subcategoriesOf(c.id).length > 0 && openCat === c.id && (
                  <ul className="kd-drawer__sub" id={`dsub-${c.id}`}>
                    {subcategoriesOf(c.id).map((s) => (
                      <li key={s.id}>
                        <a href={`${categoryHref(c.id)}/${s.id}`}>{s.label}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            {extraLinks.map((l) => (
              <li key={l.url + l.label}>
                <div className="kd-drawer__row">
                  <a href={l.url} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {l.label}
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <details className="kd-drawer__acc">
          <summary>
            <h2 className="kd-drawer__title">जानकारी</h2>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <ul className="kd-drawer__list kd-drawer__list--info">
            <li>
              <a href="/about">हमारे बारे में</a>
            </li>
            <li>
              <a href="/contact">संपर्क</a>
            </li>
            <li>
              <a href={POLICY_PATHS.ethics}>संपादकीय नीति</a>
            </li>
            <li>
              <a href={POLICY_PATHS.corrections}>सुधार नीति</a>
            </li>
          </ul>
          </details>
          {socials.length > 0 && (
            <>
              <h2 className="kd-drawer__title">हमें फ़ॉलो करें</h2>
              <div className="kd-drawer__social">
                {socials.map((s) => (
                  <a key={s.key} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label} style={{ background: BRAND_ICONS[s.key]?.color }}>
                    <BrandIcon name={s.key} size={20} />
                  </a>
                ))}
              </div>
            </>
          )}
          <div className="kd-drawer__foot" lang="en">
            {isStaff ? (
              <button type="button" className="kd-btn kd-btn--secondary kd-btn--block" onClick={onOpenNewsroom}>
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
        </nav>
      </div>
    </div>
  );
};

/**
 * Headline ticker: scrolls by itself, pauses on hover or keyboard focus, and stands still for readers who
 * ask for reduced motion (then it scrolls sideways by hand). The copy for the loop is hidden from screen readers.
 */
const Ticker: React.FC<{ label: string; items: NewsArticle[]; secondsPerItem: number; variant?: 'trending' | 'breaking' }> = ({ label, items, secondsPerItem, variant }) => {
  const list = (hidden?: boolean) => (
    <ul className="kd-ticker__list" aria-hidden={hidden || undefined}>
      {items.map((a) => (
        <li key={a.id}>
          <a href={articleHref(a)} tabIndex={hidden ? -1 : undefined}>
            {a.title}
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`kd-ticker${variant ? ` kd-ticker--${variant}` : ''}`} role="region" aria-label={`${label} ख़बरें`}>
      <div className="kd-container kd-ticker__row">
        <strong className="kd-ticker__label">{label}</strong>
        <div className="kd-ticker__viewport">
          <div className="kd-ticker__track" style={{ ["--kd-dur" as string]: `${Math.max(20, items.length * secondsPerItem)}s` } as React.CSSProperties}>
            {list()}
            {list(true)}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Which phone-bar tab the current page belongs to. */
/** Settings → Header → Other editions: links to the owner's other sites (https only). */
export const editionsOf = (th: Record<string, unknown>) =>
  [1, 2]
    .map((i) => ({ name: String(th[`ed${i}Name`] || ''), url: String(th[`ed${i}Url`] || '') }))
    .filter((e) => e.name && /^https:\/\/[^\s]+$/.test(e.url));

const phoneTab = (isHome: boolean, activeCategory?: string): PhoneTab => {
  const path = typeof window === 'undefined' ? '/' : window.location.pathname;
  if (activeCategory === 'trending') return 'trending';
  if (isHome && !activeCategory) return 'home';
  if (path.startsWith('/archive')) return 'latest';
  if (path === '/shorts') return 'shorts';
  return '';
};

export { categoryLabel };
