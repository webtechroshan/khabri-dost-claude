import React from 'react';
import type { PortalSettings } from '../../types/news';
import { POLICY_PATHS } from '../../utils/routes';
import { POLICIES } from '../../utils/policies';
import { categoryHref } from './format';
import { socialLinksOf, type NavCategory } from './SiteHeader';
import { BrandIcon, BRAND_ICONS } from './BrandIcons';
import { NewsletterSignup } from './NewsletterSignup';

interface Props {
  settings: PortalSettings;
  categories: NavCategory[];
}

/**
 * Site footer: newsletter, who we are (only details the owner entered), sections (large screens; phones
 * already have them in the top row), newsroom pages and policies. Each link appears once.
 */
export const SiteFooter: React.FC<Props> = ({ settings, categories }) => {
  const hf = settings.headerFooter;
  const socials = socialLinksOf(settings);
  const year = new Date().getFullYear();
  const name = hf?.siteTitleHindi || 'खबरी दोस्त';
  const about = (hf?.footerAboutText || '').trim();
  const pages: Array<[string, string]> = [
    ['/about', 'हमारे बारे में'],
    ['/team', 'हमारी टीम'],
    ['/contact', 'संपर्क और विज्ञापन'],
    ['/submit-news', 'ख़बर भेजें'],
    ['/epaper', 'ई-पेपर'],
    ['/live', 'लाइव'],
    ['/archive', 'संग्रह'],
    ['/rss.xml', 'RSS'],
  ];

  return (
    <footer className="kd-foot">
      <div className="kd-foot__news">
        <div className="kd-container">
          <NewsletterSignup source="footer" />
        </div>
      </div>

      <div className="kd-container kd-foot__grid">
        <section className="kd-foot__brand" aria-labelledby="ft-about">
          <h2 id="ft-about" className="kd-foot__name">
            <i aria-hidden="true" />
            {name}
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
          {socials.length > 0 && (
            <ul className="kd-foot__social" aria-label="हमें फ़ॉलो करें">
              {socials.map((s) => (
                <li key={s.key}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="kd-brandlink">
                    <span style={{ color: BRAND_ICONS[s.key]?.color }}>
                      <BrandIcon name={s.key} size={16} />
                    </span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <nav className="kd-foot__col kd-foot__col--sections" aria-labelledby="ft-sections">
          <h2 id="ft-sections" className="kd-foot__title">
            श्रेणियाँ
          </h2>
          <ul>
            {categories.map((c) => (
              <li key={c.id}>
                <a href={categoryHref(c.id)}>{c.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="kd-foot__col" aria-labelledby="ft-more">
          <h2 id="ft-more" className="kd-foot__title">
            {name}
          </h2>
          <ul>
            {pages.map(([href, label]) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="kd-foot__col" aria-labelledby="ft-policy">
          <h2 id="ft-policy" className="kd-foot__title">
            नीतियाँ
          </h2>
          <ul>
            {POLICIES.map((p) => (
              <li key={p.id}>
                <a href={POLICY_PATHS[p.id]}>{p.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="kd-foot__bar">
        <div className="kd-container kd-foot__barrow">
          <span>
            © {year} {hf?.footerBottomName || name}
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
    </footer>
  );
};
