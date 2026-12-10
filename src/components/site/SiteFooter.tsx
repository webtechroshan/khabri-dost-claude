import React, { useEffect, useState } from 'react';
import type { PortalSettings } from '../../types/news';
import { POLICY_PATHS } from '../../utils/routes';
import { POLICIES } from '../../utils/policies';
import { categoryHref } from './format';
import { socialLinksOf, type NavCategory } from './SiteHeader';
import { menuLinksOf } from '../../utils/menuLinks';
import { BrandIcon, BRAND_ICONS } from './BrandIcons';
import { NewsletterSignup } from './NewsletterSignup';
import { ArrowUp } from 'lucide-react';
import { themeOf } from '../../utils/themeOptions';
import { DEFAULT_HEADER_FOOTER_SETTINGS } from '../../data/portalDefaults';
import { brandFrom, withSiteName } from '../../utils/head';

/** Round back-to-top button after the reader has scrolled a screen; Settings → Footer turns it on per screen size (CSS). */
const BackToTop: React.FC = () => {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const on = () => setShown(window.scrollY > window.innerHeight);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  if (!shown) return null;
  return (
    <button type="button" className="kd-totop" aria-label="ऊपर जाएँ" title="ऊपर जाएँ" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  );
};

interface Props {
  settings: PortalSettings;
  categories: NavCategory[];
}

const WIDE = '(min-width: 1024px)';
/** True on large screens, where the footer columns are always open. */
function useWide() {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(WIDE).matches);
  useEffect(() => {
    const m = window.matchMedia(WIDE);
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

/** A footer link group: an accordion on phones and tablets (item 1), a plain open column on large screens. */
const FootGroup: React.FC<{ id: string; title: string; wide: boolean; className?: string; children: React.ReactNode }> = ({ id, title, wide, className = '', children }) => (
  <nav className={`kd-foot__col ${className}`} aria-labelledby={id}>
    <details className="kd-foot__acc" open={wide || undefined} key={String(wide)}>
      <summary onClick={(e) => wide && e.preventDefault()} tabIndex={wide ? -1 : undefined}>
        <h2 id={id} className="kd-foot__title">
          {title}
        </h2>
      </summary>
      {children}
    </details>
  </nav>
);

/**
 * Site footer: newsletter, who we are (only details the owner entered), sections (large screens; phones
 * already have them in the top row), newsroom pages and policies. Each link appears once.
 */
export const SiteFooter: React.FC<Props> = ({ settings, categories }) => {
  const hf = settings.headerFooter;
  const socials = socialLinksOf(settings);
  const year = new Date().getFullYear();
  const name = brandFrom(hf).name;
  // Settings → "About text in the footer"; until the owner writes one, the default introduction (with this site's name).
  // (first two sentences, so it stays a short 3–4 line introduction).
  // Saved texts may still hold the default's `{site}` blank, so the name is filled in either way.
  const about = withSiteName(
    (hf?.footerAboutText || '').trim() || (DEFAULT_HEADER_FOOTER_SETTINGS.footerAboutText || '').split('।').slice(0, 2).join('।').trim() + '।',
    name,
  );
  const wide = useWide();
  const th = themeOf(settings);
  const pages: Array<[string, string]> = [
    ['/about', 'हमारे बारे में'],
    ...(th.writerPages ? ([['/team', 'हमारी टीम']] as Array<[string, string]>) : []),
    ['/contact', 'संपर्क और विज्ञापन'],
    ['/submit-news', 'ख़बर भेजें'],
    ['/epaper', 'ई-पेपर'],
    ['/live', 'लाइव'],
    ['/archive', 'संग्रह'],
    ['/rss.xml', 'RSS'],
  ];

  return (
    <footer className="kd-foot">
      {th.footerNewsletter && (
        <div className="kd-foot__news">
          <div className="kd-container">
            <NewsletterSignup source="footer" />
          </div>
        </div>
      )}

      <div className="kd-container kd-foot__grid">
        <section className="kd-foot__brand" aria-labelledby="ft-about">
          <h2 id="ft-about" className="kd-foot__name">
            {hf?.footerLogoUrl ? (
              <img src={hf.footerLogoUrl} alt={name} className="kd-foot__logo" height={40} />
            ) : (
              <>
                <i aria-hidden="true" />
                {String(th.footerAboutHeading) || name}
              </>
            )}
          </h2>
          {about && <p className="kd-foot__about">{about}</p>}
          <ul className="kd-foot__contact">
            {hf?.contactEmail && (
              <li>
                <a href={`mailto:${hf.contactEmail}`}>{hf.contactEmail}</a>
              </li>
            )}
            {hf?.contactPhone && <li>{hf.contactPhone}</li>}
            {hf?.contactAddress && <li>{hf.contactAddress}</li>}
            {hf?.showRniNumber && hf?.rniNumber && <li>RNI: {hf.rniNumber}</li>}
          </ul>
          {th.footerSocial && socials.length > 0 && (
            <ul className="kd-foot__social" aria-label="हमें फ़ॉलो करें">
              {socials.map((s) => (
                <li key={s.key}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="kd-brandlink" aria-label={s.label} title={s.label}>
                    <span style={{ color: BRAND_ICONS[s.key]?.color }}>
                      <BrandIcon name={s.key} size={20} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        {th.footerCategories && (
          <FootGroup id="ft-sections" wide={wide} title="श्रेणियाँ" className="kd-foot__col--sections">
            <ul>
              {categories.map((c) => (
                <li key={c.id}>
                  <a href={categoryHref(c.id)}>{c.label}</a>
                </li>
              ))}
            </ul>
          </FootGroup>
        )}

        <FootGroup id="ft-more" wide={wide} title={name}>
          <ul>
            {pages.map(([href, label]) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
            {menuLinksOf(hf?.footerLinks).map((l) => (
              <li key={l.url + l.label}>
                <a href={l.url} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </FootGroup>

        <FootGroup id="ft-policy" wide={wide} title="नीतियाँ">
          <ul>
            {POLICIES.map((p) => (
              <li key={p.id}>
                <a href={POLICY_PATHS[p.id]}>{p.title}</a>
              </li>
            ))}
          </ul>
        </FootGroup>
      </div>

      <div className="kd-foot__bar">
        <div className="kd-container kd-foot__barrow">
          <span>
            © {year} {String(th.copyright) || hf?.footerBottomName || name}
          </span>
          {hf?.footerBrandingPartnerName && hf?.footerBrandingPartnerUrl && (
            <span>
              तकनीकी सहयोग:{' '}
              <a href={hf.footerBrandingPartnerUrl} target="_blank" rel="noopener noreferrer">
                {hf.footerBrandingPartnerName}
              </a>
            </span>
          )}
        </div>
      </div>
      <BackToTop />
    </footer>
  );
};
