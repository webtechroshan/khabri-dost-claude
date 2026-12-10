import { DEFAULT_HEADER_FOOTER_SETTINGS } from '../../data/portalDefaults';
import React, { useRef, useState } from 'react';
import { useNewsroom, PageHead, Field, Denied, useSettingsSave, ConflictNote, reloadable } from './context';
import { ImageField } from './ImageField';
import { ThemeFields, HomeBlocksEditor } from './ThemeFields';
import type { ThemeTab } from '../../utils/themeOptions';
import { storyCategories } from '../../utils/subcategories';
import { categoryLabel } from '../site/format';
import { CATEGORY_LABELS, brandFrom } from '../../utils/head';
import { isUneditedDraft } from '../../utils/policies';
import { readableCategoryColor } from '../../utils/categoryStyle';
import { MAX_MENU_LINKS, menuUrlOk } from '../../utils/menuLinks';
import type { ArticleMetaSettings, CustomSocialChannel, HeaderFooterSettings, MenuLink, PortalPopupConfig, PortalSettings, TrendingSectionConfig } from '../../types/news';
import { DEFAULT_ARTICLE_META_SETTINGS, DEFAULT_POPUP_CONFIG } from '../../data/portalDefaults';
import { POPUP_KICKERS } from '../../utils/readerTools';
import { TRENDING_STYLES, trendingSettings } from '../../utils/homeSections';
import { linkOk } from '../../utils/settingsSave';

type Section = 'branding' | 'notices' | 'seo' | 'media' | 'adsx' | 'readers' | 'header' | 'navigation' | 'homepage' | 'sidebar' | 'listings' | 'design' | 'article' | 'footer' | 'contact' | 'social' | 'policies' | 'epaper';
/** Settings pages, listed under Settings in the newsroom menu (like WordPress → Settings → General, Reading…). */
export const SETTINGS_SECTIONS: Array<{ id: Section; label: string }> = [
  { id: 'branding', label: 'Branding' },
  { id: 'notices', label: 'Notices' },
  { id: 'seo', label: 'SEO & feeds' },
  { id: 'media', label: 'Media & uploads' },
  { id: 'adsx', label: 'Ads extras' },
  { id: 'readers', label: 'Reader features' },
  { id: 'header', label: 'Header' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'homepage', label: 'Homepage' },
  { id: 'sidebar', label: 'Sidebar' },
  { id: 'listings', label: 'Category & search pages' },
  { id: 'design', label: 'Cards & design' },
  { id: 'article', label: 'Article page' },
  { id: 'footer', label: 'Footer' },
  { id: 'contact', label: 'Contact & legal' },
  { id: 'social', label: 'Social links' },
  { id: 'policies', label: 'Policy pages' },
];
const THEME_ONLY: Section[] = ['notices', 'seo', 'media', 'adsx', 'readers', 'header', 'sidebar', 'listings', 'design', 'footer'];

const POLICY_FIELDS: Array<{ key: string; label: string }> = [
  { key: 'editorialEthics', label: 'Editorial policy' },
  { key: 'correctionPolicy', label: 'Corrections policy' },
  { key: 'factCheckPolicy', label: 'Fact-checking policy' },
  { key: 'privacyPolicy', label: 'Privacy policy' },
  { key: 'termsOfService', label: 'Terms of use' },
  { key: 'cookiePolicy', label: 'Cookie policy' },
  { key: 'grievanceRedressal', label: 'Grievance redressal' },
  { key: 'disclaimer', label: 'Disclaimer' },
  { key: 'dmcaNotice', label: 'DMCA / copyright' },
  { key: 'ownershipFunding', label: 'Ownership and funding' },
];

/** Appearance → Menus: a short list of name + link rows (add, edit, move, remove). */
const MenuLinksEditor: React.FC<{ title: string; help: string; id: string; list: MenuLink[]; onChange: (next: MenuLink[]) => void }> = ({ title, help, id, list, onChange }) => {
  const put = (i: number, patch: Partial<MenuLink>) => onChange(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <section className="kd-panel kd-form" aria-labelledby={`${id}-links-h`}>
      <h2 id={`${id}-links-h`}>{title}</h2>
      <p className="kd-panel__note">{help}</p>
      {list.map((l, i) => (
        <div key={i} className="kd-form kd-form--2 kd-morelink">
          <Field label="Name readers see" id={`${id}-l${i}-name`}>
            <input id={`${id}-l${i}-name`} className="kd-input kd-input--hi" value={l.label} maxLength={30} onChange={(e) => put(i, { label: e.target.value })} lang="hi" />
          </Field>
          <Field label="Link" id={`${id}-l${i}-url`} error={l.url.trim() && !menuUrlOk(l.url.trim()) ? 'Start with / or https://' : undefined}>
            <input id={`${id}-l${i}-url`} className="kd-input" value={l.url} onChange={(e) => put(i, { url: e.target.value })} placeholder="/about or https://…" />
          </Field>
          <div className="kd-span">
            <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${l.label || 'link'} up`}>
              ↑
            </button>{' '}
            <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${l.label || 'link'} down`}>
              ↓
            </button>{' '}
            <button type="button" className="kd-btn kd-btn--danger kd-btn--sm" onClick={() => onChange(list.filter((_, j) => j !== i))}>
              Remove
            </button>
          </div>
        </div>
      ))}
      <div>
        <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={list.length >= MAX_MENU_LINKS} onClick={() => onChange([...list, { label: '', url: '' }])}>
          + Add a link
        </button>
      </div>
    </section>
  );
};

const SOCIAL_FIELDS: Array<{ key: string; label: string }> = [
  { key: 'whatsappChannel', label: 'WhatsApp channel' },
  { key: 'whatsappGroup', label: 'WhatsApp group' },
  { key: 'telegramChannel', label: 'Telegram' },
  { key: 'facebook', label: 'Facebook page' },
  { key: 'twitter', label: 'X (Twitter)' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'googleNews', label: 'Google News' },
];

type MetaFlag = { [K in keyof ArticleMetaSettings]-?: ArticleMetaSettings[K] extends boolean | undefined ? K : never }[keyof ArticleMetaSettings];
// Only switches the article page actually reads (ArticleView); others in the type are unused.
const META_GROUPS: Array<{ title: string; items: Array<[MetaFlag, string]> }> = [
  { title: 'Byline', items: [['showPublisher', 'Site name and logo (when the story has no writer)'], ['showAuthorAvatar', 'Writer photo'], ['showAuthorName', 'Writer name'], ['showAuthorRole', 'Writer role (e.g. संवाददाता)']] },
  { title: 'Date and stats line', items: [['showPublishDate', 'Published date and time'], ['showUpdatedDate', 'Show “Updated on” instead when the story was edited 5+ minutes after publishing'], ['showLocationBadge', 'Place'], ['showViewsCount', 'Views (eye icon + number)']] },
  { title: 'Reader tools', items: [['showFontSizeControl', 'Text size A− / A+'], ['showPdfButton', 'Print / PDF'], ['showListenButton', 'सुनें (read aloud)']] },
  { title: 'Sharing and writer box', items: [['showSocialIcons', 'Share button (opens WhatsApp, Facebook, X…)'], ['showNativeShare', 'Phone “Share” button'], ['showPreferredSource', '“Add as a preferred source on Google” button'], ['showAuthorBox', 'About-the-writer box below the story']] },
];
const META_PLATFORMS: Array<[keyof ArticleMetaSettings['platforms'], string]> = [['whatsapp', 'WhatsApp'], ['facebook', 'Facebook'], ['twitter', 'X'], ['telegram', 'Telegram'], ['linkedin', 'LinkedIn'], ['copyLink', 'Copy link']];

/** "a, #b , a" → ["a", "b"]: trimmed, no "#", no duplicates, at most 12 tags of 40 characters. */
export const topicList = (text: string) =>
  Array.from(new Set(text.split(/[,،\n]/).map((t) => t.trim().replace(/^#+/, '').slice(0, 40)).filter(Boolean))).slice(0, 12);

/** Site settings that actually change the public site. */
const SettingsForm: React.FC<{ initialSection?: string; reload: () => void }> = ({ initialSection, reload }) => {
  const { settings, me, notify } = useNewsroom();
  // The menu picks the page; edits on every page stay until one Save.
  const current = SETTINGS_SECTIONS.find((s) => s.id === initialSection) || SETTINGS_SECTIONS[0];
  const section = current.id;
  const [hf, setHf] = useState<HeaderFooterSettings>(() => JSON.parse(JSON.stringify(settings.headerFooter || {})));
  const [topics, setTopics] = useState(() => (settings.trendingTopics || []).join(', '));
  const [trend, setTrend] = useState<Partial<TrendingSectionConfig>>(() => ({ ...settings.trendingConfig }));
  const [popup, setPopup] = useState<PortalPopupConfig>(() => ({ ...DEFAULT_POPUP_CONFIG, ...settings.popupConfig }));
  const pop = (patch: Partial<PortalPopupConfig>) => (setPopup((p) => ({ ...p, ...patch })), touch());
  const [meta, setMeta] = useState<ArticleMetaSettings>(() => ({ ...DEFAULT_ARTICLE_META_SETTINGS, ...settings.articleMetaSettings, platforms: { ...DEFAULT_ARTICLE_META_SETTINGS.platforms, ...settings.articleMetaSettings?.platforms } }));
  const mt = (patch: Partial<ArticleMetaSettings>) => (setMeta((m) => ({ ...m, ...patch })), touch());
  const [theme, setTheme] = useState<Record<string, unknown>>(() => ({ ...(settings.themeOptions || {}) }));
  const tp = (patch: Record<string, unknown>) => (setTheme((t) => ({ ...t, ...patch })), touch());
  const [policy, setPolicy] = useState('editorialEthics');
  const [saving, setSaving] = useState(false);
  /** Settings pages with unsaved changes (edits on every page stay until one Save). */
  const [dirtyIn, setDirtyIn] = useState<string[]>([]);
  const dirty = dirtyIn.length > 0;
  const touch = () => setDirtyIn((d) => (d.includes(current.label) ? d : [...d, current.label]));
  const { save: safeSave, conflict } = useSettingsSave(dirty, reload);
  if (!me.isAdmin) return <Denied what="changing site settings" />;

  const set = (patch: Partial<HeaderFooterSettings>) => {
    setHf((h) => ({ ...h, ...patch }));
    touch();
  };
  const known = storyCategories();
  const order: string[] = [...((hf.navCategoryOrder as string[]) || known).filter((c) => known.includes(c)), ...known.filter((c) => !((hf.navCategoryOrder as string[]) || known).includes(c))];
  const disabled = new Set((hf.disabledCategories as string[]) || []);
  const labels = (hf.customCategoryLabels || {}) as Record<string, string>;
  const descs = hf.categoryDescriptions || {};
  const move = (id: string, dir: -1 | 1) => {
    const i = order.indexOf(id);
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    set({ navCategoryOrder: next as any });
  };

  const urlOk = linkOk;
  /** Everything this form saves; only the parts that differ from what the page opened with are sent. */
  const formParts = (): Record<string, unknown> => ({ headerFooter: hf, trendingTopics: topicList(topics), trendingConfig: trend, popupConfig: popup, articleMetaSettings: { ...meta, bylineLabel: (meta.bylineLabel || '').trim().slice(0, 24) }, themeOptions: theme });
  const opened = useRef<Record<string, string> | null>(null);
  if (!opened.current) opened.current = Object.fromEntries(Object.entries(formParts()).map(([k, v]) => [k, JSON.stringify(v)]));

  const save = async (force = false) => {
    const links = (hf.socialLinks || {}) as unknown as Record<string, string>;
    const more = hf.customSocialChannels || [];
    const bad = [hf.logoUrl, hf.mobileLogoUrl, hf.footerLogoUrl, hf.faviconUrl, ...Object.values(links), ...more.map((c) => c.url)].filter((u) => !urlOk(u));
    if ([...(hf.menuLinks || []), ...(hf.footerLinks || [])].some((l) => !l.label.trim() || !menuUrlOk(l.url.trim()))) {
      notify('Every menu link needs a name and a link starting with / or https:// (or remove the row).', 'error');
      return;
    }
    if (more.some((c) => !(c.platform || '').trim() || !(c.url || '').trim())) {
      notify('Every extra social link needs a name and a link (or remove the row).', 'error');
      return;
    }
    if ([popup.imageUrl, popup.ctaLink, theme.annLink as string, theme.seoImage as string, theme.ed1Url as string, theme.ed2Url as string].some((u) => !linkOk(u))) {
      notify('Popup, announcement, share-image and edition links must start with https:// or /.', 'error');
      return;
    }
    if (popup.enabled && !popup.title.trim()) {
      notify('Give the popup a title, or turn it off.', 'error');
      return;
    }
    if (bad.length) {
      notify('Links must start with https:// (or / for files on this site).', 'error');
      return;
    }
    if (hf.primaryBrandColor && !/^#[0-9a-f]{6}$/i.test(hf.primaryBrandColor)) {
      notify('Brand colour must be a 6-digit hex value such as #dc2626.', 'error');
      return;
    }
    setSaving(true);
    try {
      const all = Object.entries(formParts()).map(([k, v]) => [k, v, JSON.stringify(v)] as const);
      const changed = all.filter(([k, , j]) => j !== opened.current![k]);
      if (!changed.length) {
        setDirtyIn([]);
        notify('Nothing changed, so nothing was saved.');
        return;
      }
      const ok = await safeSave(Object.fromEntries(changed.map(([k, v]) => [k, v])) as Partial<PortalSettings>, force);
      if (!ok) return;
      for (const [k, , j] of changed) opened.current![k] = j;
      setDirtyIn([]);
      notify('Settings saved. The public site shows them within a minute.');
    } catch {
      notify('Could not save. Check your connection and role.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const policies = ((hf as any).legalPolicies || {}) as Record<string, string>;

  return (
    <div className="kd-nr__page">
      <PageHead title={current.label} sub="Settings. Only settings that change the public site are shown here; one Save keeps changes from every settings page." />
      {conflict && <ConflictNote keys={conflict} onReload={reload} onOverwrite={() => save(true)} />}
      {theme.seoHide === true && (
        <div className="kd-panel kd-hidden-warn" role="status">
          <p>
            <b>The site is hidden from Google.</b> Every page says noindex{settings.themeOptions?.seoHide === true ? '' : ' after you save'}. Turn it off under SEO › SEO &amp; feeds settings.
          </p>
        </div>
      )}

      {section === 'branding' && (
        <section className="kd-panel kd-form kd-form--2">
          <Field label="Site name (Hindi)" id="s-name" help="Shown as the wordmark when there is no logo, and in page titles, share cards and feeds.">
            <input id="s-name" className="kd-input kd-input--hi" value={hf.siteTitleHindi || ''} onChange={(e) => set({ siteTitleHindi: e.target.value })} />
          </Field>
          <Field label="Site name (English)" id="s-name-en" help="The same name in English letters, for search engines. Optional.">
            <input id="s-name-en" className="kd-input" value={hf.siteTitleEnglish || ''} maxLength={80} onChange={(e) => set({ siteTitleEnglish: e.target.value })} />
          </Field>
          <Field label="Footer name" id="s-footname" help="Shown after © in the footer.">
            <input id="s-footname" className="kd-input kd-input--hi" value={hf.footerBottomName || ''} onChange={(e) => set({ footerBottomName: e.target.value })} />
          </Field>
          <ImageField label="Logo" id="s-logo" help="PNG or WebP with a transparent background, about 220×56px." value={hf.logoUrl || ''} onChange={(v) => set({ logoUrl: v })} />
          <ImageField label="Favicon (browser tab icon)" id="s-fav" help="Square, at least 48×48px." value={hf.faviconUrl || ''} onChange={(v) => set({ faviconUrl: v })} />
          <ImageField label="Phone logo (optional)" id="s-mlogo" help="A smaller or square logo for screens under 768px. Empty uses the main logo." value={hf.mobileLogoUrl || ''} onChange={(v) => set({ mobileLogoUrl: v })} />
          <ImageField label="Footer logo (optional)" id="s-flogo" help="For example a version that reads well on the footer. Empty shows the site name." value={hf.footerLogoUrl || ''} onChange={(v) => set({ footerLogoUrl: v })} />
          <Field label="Logo height on desktop (32–56 px)" id="s-logoh">
            <input id="s-logoh" className="kd-input" type="number" min={32} max={56} value={hf.headerLogoHeight || 48} onChange={(e) => set({ headerLogoHeight: Math.min(56, Math.max(32, Number(e.target.value) || 48)) })} />
          </Field>
          <Field label="Tagline (optional)" id="s-tagline" help="A short line under the logo on large screens.">
            <input id="s-tagline" className="kd-input kd-input--hi" value={hf.siteTagline || ''} maxLength={80} onChange={(e) => set({ siteTagline: e.target.value })} />
          </Field>
          <Field label="Brand colour" id="s-color" help="Used for links, buttons and section rules. Darker shades are calculated for readable text.">
            <input id="s-color" className="kd-input" value={hf.primaryBrandColor || '#dc2626'} onChange={(e) => set({ primaryBrandColor: e.target.value })} />
          </Field>
          <div className="kd-field">
            <span className="kd-field__label">Preview</span>
            <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
              <span style={{ width: 28, height: 28, borderRadius: 4, background: /^#[0-9a-f]{6}$/i.test(hf.primaryBrandColor || '') ? hf.primaryBrandColor : '#dc2626' }} />
              {hf.logoUrl ? <img src={hf.logoUrl} alt="Logo preview" style={{ height: 32 }} /> : <strong lang="hi">{brandFrom(hf).name}</strong>}
            </span>
          </div>
          <Field label="About text in the footer" id="s-about" span>
            <textarea id="s-about" className="kd-textarea kd-textarea--hi" value={hf.footerAboutText || ''} onChange={(e) => set({ footerAboutText: e.target.value })} rows={3} />
          </Field>
          <label className="kd-check kd-span">
            <input type="checkbox" checked={hf.headerShowEPaper !== false} onChange={(e) => set({ headerShowEPaper: e.target.checked })} />
            <span>Show the e-paper link (turn off if you do not publish an e-paper)</span>
          </label>
        </section>
      )}

      {section === 'navigation' && (
        <section className="kd-panel">
          <h2>Categories in the navigation</h2>
          <p className="kd-panel__note">
            Order, visibility, the label readers see, and a short description shown under the category heading (search engines use it too).
            Category addresses (/national, /sports …) do not change.
          </p>
          <div className="kd-table-wrap">
            <table className="kd-table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Category</th>
                  <th scope="col">Label and description</th>
                  <th scope="col">Shown</th>
                </tr>
              </thead>
              <tbody>
                {order.map((id, i) => (
                  <tr key={id}>
                    <td>
                      <div className="kd-table__actions">
                        <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => move(id, -1)} disabled={i === 0} aria-label={`Move ${id} up`}>
                          ↑
                        </button>
                        <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => move(id, 1)} disabled={i === order.length - 1} aria-label={`Move ${id} down`}>
                          ↓
                        </button>
                      </div>
                    </td>
                    <td>/{id}</td>
                    <td>
                      <label className="sr-only" htmlFor={`lbl-${id}`}>
                        Label for {id}
                      </label>
                      <input
                        id={`lbl-${id}`}
                        className="kd-input kd-input--hi"
                        value={labels[id] ?? ''}
                        placeholder={CATEGORY_LABELS[id]}
                        onChange={(e) => set({ customCategoryLabels: { ...labels, [id]: e.target.value } as any })}
                      />
                      <label className="sr-only" htmlFor={`desc-${id}`}>
                        Description for {id}
                      </label>
                      <textarea
                        id={`desc-${id}`}
                        className="kd-textarea kd-textarea--hi kd-cat-desc"
                        lang="hi"
                        rows={2}
                        maxLength={300}
                        value={descs[id] ?? ''}
                        placeholder="Description (optional, up to 300 characters)"
                        onChange={(e) => set({ categoryDescriptions: { ...descs, [id]: e.target.value } })}
                      />
                    </td>
                    <td>
                      <label className="kd-check">
                        <input
                          type="checkbox"
                          checked={!disabled.has(id)}
                          onChange={(e) => {
                            const next = new Set(disabled);
                            if (e.target.checked) next.delete(id);
                            else next.add(id);
                            set({ disabledCategories: Array.from(next) as any });
                          }}
                        />
                        <span className="sr-only">Show {id}</span>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Field label="Trending tags (comma separated)" id="s-topics" help="Shown as #tag chips under the tickers; each opens a search. Only real topics you are covering. Empty hides the row.">
            <input
              id="s-topics"
              className="kd-input kd-input--hi"
              value={topics}
              onChange={(e) => {
                setTopics(e.target.value);
                touch();
              }}
              placeholder="बजट, चुनाव, मौसम"
            />
          </Field>
        </section>
      )}

      {section === 'article' && (
        <section className="kd-panel kd-form kd-form--2" aria-labelledby="s-meta-h">
          <h2 id="s-meta-h" className="kd-span">
            What every story page shows
          </h2>
          <Field label="Label before the writer's name" id="s-meta-label" help="Optional, e.g. “Edited By:” or “रिपोर्ट:”. Leave empty for the name alone.">
            <input id="s-meta-label" className="kd-input kd-input--hi" value={meta.bylineLabel || ''} onChange={(e) => mt({ bylineLabel: e.target.value })} maxLength={24} placeholder="Edited By:" />
          </Field>
          <Field label="Date format" id="s-meta-lang">
            <select id="s-meta-lang" className="kd-select" value={meta.metaLanguage || 'hi'} onChange={(e) => mt({ metaLanguage: e.target.value as 'hi' | 'en' })}>
              <option value="hi">प्रकाशित: 6 दिसंबर 2026, 8:03 pm IST</option>
              <option value="en">Published on: Dec 06, 2026 8:03 PM IST</option>
            </select>
          </Field>
          {META_GROUPS.map((g) => (
            <fieldset key={g.title} className="kd-span kd-fieldset">
              <legend>{g.title}</legend>
              {g.items.map(([k, label]) => (
                <label key={k} className="kd-check">
                  <input type="checkbox" checked={meta[k] !== false} onChange={(e) => mt({ [k]: e.target.checked } as Partial<ArticleMetaSettings>)} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
          ))}
          <fieldset className="kd-span kd-fieldset" disabled={meta.showSocialIcons === false}>
            <legend>Share buttons to show</legend>
            {META_PLATFORMS.map(([k, label]) => (
              <label key={k} className="kd-check">
                <input type="checkbox" checked={meta.platforms[k] !== false} onChange={(e) => mt({ platforms: { ...meta.platforms, [k]: e.target.checked } })} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        </section>
      )}

      {section === 'navigation' && <CategoryLook hf={hf} set={set} />}
      {section === 'navigation' && (
        <>
          <MenuLinksEditor title="Extra links in the top menu" help="Shown after the categories, on desktop and in the phone menu. A page on this site (/about, /tag/चुनाव) or an https:// address." id="menu" list={hf.menuLinks || []} onChange={(menuLinks) => set({ menuLinks })} />
          <MenuLinksEditor title="Extra links in the footer" help="Added to the footer's site column, after the built-in pages." id="foot" list={hf.footerLinks || []} onChange={(footerLinks) => set({ footerLinks })} />
        </>
      )}
      {section === 'homepage' && (
        <section className="kd-panel kd-form kd-form--2" aria-labelledby="s-trend-h">
          <h2 id="s-trend-h" className="kd-span">
            Trending section
          </h2>
          <p className="kd-panel__note kd-span">
            Shows stories you mark “Trending” in the article editor, then the most-read stories of the last 7 days (real read counts only). Hidden when there are none.
          </p>
          <label className="kd-check kd-span">
            <input type="checkbox" checked={trend.enabled !== false} onChange={(e) => (setTrend((x) => ({ ...x, enabled: e.target.checked })), touch())} />
            <span>Show the trending section on the homepage</span>
          </label>
          <Field label="Style" id="s-trend-style">
            <select id="s-trend-style" className="kd-select" value={trendingSettings(trend).style} onChange={(e) => (setTrend((x) => ({ ...x, displayStyle: e.target.value as TrendingSectionConfig['displayStyle'] })), touch())}>
              {TRENDING_STYLES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Number of stories (3–8)" id="s-trend-count">
            <input id="s-trend-count" className="kd-input" type="number" min={3} max={8} value={trendingSettings(trend).count} onChange={(e) => (setTrend((x) => ({ ...x, itemCount: Number(e.target.value) })), touch())} />
          </Field>
          <Field label="Heading" id="s-trend-title" span>
            <input id="s-trend-title" className="kd-input kd-input--hi" value={trend.title || ''} onChange={(e) => (setTrend((x) => ({ ...x, title: e.target.value })), touch())} placeholder="ट्रेंडिंग ख़बरें" maxLength={60} />
          </Field>
        </section>
      )}

      {section === 'homepage' && (
        <section className="kd-panel kd-form kd-form--2" aria-labelledby="s-popup-h" style={{ marginTop: 16 }}>
          <h2 id="s-popup-h" className="kd-span">
            Homepage popup
          </h2>
          <p className="kd-panel__note kd-span">Opens over the homepage after a short delay. Use it for real alerts only; readers can close it with Esc or a click outside.</p>
          <label className="kd-check kd-span">
            <input type="checkbox" checked={popup.enabled} onChange={(e) => pop({ enabled: e.target.checked })} />
            <span>Show the popup</span>
          </label>
          <Field label="Type" id="s-pop-type">
            <select id="s-pop-type" className="kd-select" value={popup.type} onChange={(e) => pop({ type: e.target.value as PortalPopupConfig['type'] })}>
              {(Object.keys(POPUP_KICKERS) as Array<PortalPopupConfig['type']>).map((t) => (
                <option key={t} value={t}>
                  {POPUP_KICKERS[t]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="How often" id="s-pop-freq">
            <select id="s-pop-freq" className="kd-select" value={popup.showFrequency} onChange={(e) => pop({ showFrequency: e.target.value as PortalPopupConfig['showFrequency'] })}>
              <option value="once_session">Once per visit (until the browser closes)</option>
              <option value="every_visit">Every time the homepage opens</option>
            </select>
          </Field>
          <Field label="Title" id="s-pop-title" span>
            <input id="s-pop-title" className="kd-input kd-input--hi" value={popup.title} onChange={(e) => pop({ title: e.target.value })} maxLength={90} />
          </Field>
          <Field label="Text" id="s-pop-desc" span>
            <textarea id="s-pop-desc" className="kd-input kd-input--hi" rows={3} value={popup.description} onChange={(e) => pop({ description: e.target.value })} maxLength={280} />
          </Field>
          <ImageField label="Image (optional)" id="s-pop-img" span value={popup.imageUrl || ''} onChange={(v) => pop({ imageUrl: v })} />
          <Field label="Button text" id="s-pop-cta" help="Not used for the newsletter type, which shows the signup form.">
            <input id="s-pop-cta" className="kd-input kd-input--hi" value={popup.ctaText} onChange={(e) => pop({ ctaText: e.target.value })} maxLength={30} />
          </Field>
          <Field label="Button link" id="s-pop-link">
            <input id="s-pop-link" className="kd-input" value={popup.ctaLink} onChange={(e) => pop({ ctaLink: e.target.value.trim() })} placeholder="/article/… or https://…" />
          </Field>
          <Field label="Delay (seconds, 0–30)" id="s-pop-delay">
            <input id="s-pop-delay" className="kd-input" type="number" min={0} max={30} value={popup.delaySeconds} onChange={(e) => pop({ delaySeconds: Number(e.target.value) })} />
          </Field>
        </section>
      )}

      {section === 'homepage' && (
        <>
          <HomeBlocksEditor value={theme} onChange={tp} />
          <ThemeFields tab="homepage" value={theme} onChange={tp} />
        </>
      )}
      {section === 'article' && <ThemeFields tab="article" value={theme} onChange={tp} />}
      {THEME_ONLY.includes(section) && <ThemeFields tab={section as ThemeTab} value={theme} onChange={tp} />}

      {section === 'contact' && (
        <section className="kd-panel kd-form kd-form--2">
          <p className="kd-panel__note kd-span">Enter only real details. Empty fields are simply not shown on the site.</p>
          <Field label="Public email" id="s-email">
            <input id="s-email" className="kd-input" type="email" value={hf.contactEmail || ''} onChange={(e) => set({ contactEmail: e.target.value })} />
          </Field>
          <Field label="Phone" id="s-phone">
            <input id="s-phone" className="kd-input" value={hf.contactPhone || ''} onChange={(e) => set({ contactPhone: e.target.value })} />
          </Field>
          <Field label="Postal address" id="s-addr" span>
            <textarea id="s-addr" className="kd-textarea kd-textarea--hi" value={hf.contactAddress || ''} onChange={(e) => set({ contactAddress: e.target.value })} rows={2} />
          </Field>
          <Field label="Registration number (RNI or other, if any)" id="s-rni">
            <input id="s-rni" className="kd-input" value={hf.rniNumber || ''} onChange={(e) => set({ rniNumber: e.target.value })} />
          </Field>
          <label className="kd-check" style={{ alignSelf: 'end' }}>
            <input type="checkbox" checked={!!hf.showRniNumber} onChange={(e) => set({ showRniNumber: e.target.checked })} />
            <span>Show the registration number in the footer</span>
          </label>
          <Field label="Technology partner name (optional)" id="s-partner">
            <input id="s-partner" className="kd-input" value={hf.footerBrandingPartnerName || ''} onChange={(e) => set({ footerBrandingPartnerName: e.target.value })} />
          </Field>
          <Field label="Technology partner link" id="s-partnerurl">
            <input id="s-partnerurl" className="kd-input" value={hf.footerBrandingPartnerUrl || ''} onChange={(e) => set({ footerBrandingPartnerUrl: e.target.value })} />
          </Field>
        </section>
      )}

      {section === 'social' && (
        <section className="kd-panel kd-form kd-form--2">
          <p className="kd-panel__note kd-span">Full links to your own accounts. Add a link to show its icon on the site; clear it to remove the icon. The WhatsApp channel and group links also go out with shared stories.</p>
          {SOCIAL_FIELDS.map((f) => (
            <Field key={f.key} label={f.label} id={`soc-${f.key}`}>
              <input
                id={`soc-${f.key}`}
                className="kd-input"
                type="url"
                value={((hf.socialLinks || {}) as any)[f.key] || ''}
                onChange={(e) => set({ socialLinks: { ...(hf.socialLinks as any), [f.key]: e.target.value } })}
                placeholder="https://…"
              />
            </Field>
          ))}
          <div className="kd-span">
            <h3>More links</h3>
            <p className="kd-help">Any other account (LinkedIn, Threads, ShareChat, Dailyhunt…). It shows with a globe icon. Untick to hide it for a while.</p>
          </div>
          {(hf.customSocialChannels || []).map((c, i) => {
            const list = hf.customSocialChannels || [];
            const put = (patch: Partial<CustomSocialChannel>) => set({ customSocialChannels: list.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
            return (
              <div key={c.id} className="kd-span kd-form kd-form--2 kd-morelink">
                <Field label="Name" id={`soc-more-${c.id}-name`}>
                  <input id={`soc-more-${c.id}-name`} className="kd-input" value={c.platform} maxLength={30} onChange={(e) => put({ platform: e.target.value })} placeholder="LinkedIn" />
                </Field>
                <Field label="Link" id={`soc-more-${c.id}-url`}>
                  <input id={`soc-more-${c.id}-url`} className="kd-input" type="url" value={c.url} onChange={(e) => put({ url: e.target.value })} placeholder="https://…" />
                </Field>
                <label className="kd-check">
                  <input type="checkbox" checked={c.enabled !== false} onChange={(e) => put({ enabled: e.target.checked })} />
                  <span>Show on the site</span>
                </label>
                <div>
                  <button type="button" className="kd-btn kd-btn--danger kd-btn--sm" onClick={() => set({ customSocialChannels: list.filter((_, j) => j !== i) })}>
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
          <div className="kd-span">
            <button
              type="button"
              className="kd-btn kd-btn--secondary kd-btn--sm"
              disabled={(hf.customSocialChannels || []).length >= 8}
              onClick={() => set({ customSocialChannels: [...(hf.customSocialChannels || []), { id: Date.now().toString(36), platform: '', url: '', enabled: true }] })}
            >
              + Add a link
            </button>
          </div>
        </section>
      )}

      {section === 'policies' && (
        <section className="kd-panel kd-form">
          <p className="kd-panel__note">
            These texts appear on the policy pages. Have them reviewed by the publisher; do not claim certifications or memberships you do not hold.
          </p>
          <Field label="Policy" id="s-policy">
            <select id="s-policy" className="kd-select" value={policy} onChange={(e) => setPolicy(e.target.value)}>
              {POLICY_FIELDS.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>
          </Field>
          <p className="kd-help kd-span">
            Only text written or approved by the newsroom is shown on the site. The built-in drafts were written without legal review and
            make promises (response times, a fact-check team) the newsroom may not keep: edit every line before saving. Text left identical to the draft is not shown.
          </p>
          {!(policies[policy] || '').trim() || isUneditedDraft(policies[policy] || '', (DEFAULT_HEADER_FOOTER_SETTINGS.legalPolicies as Record<string, string> | undefined)?.[policy] || '') ? (
            <button
              type="button"
              className="kd-btn kd-btn--secondary kd-btn--sm"
              onClick={() => set({ legalPolicies: { ...policies, [policy]: ((DEFAULT_HEADER_FOOTER_SETTINGS.legalPolicies as Record<string, string> | undefined)?.[policy] || '') } } as any)}
            >
              Start from the unreviewed draft
            </button>
          ) : null}
          <Field label="Text" id="s-policytext" help={`${(policies[policy] || '').length} characters`}>
            <textarea
              id="s-policytext"
              className="kd-textarea kd-textarea--hi"
              rows={18}
              value={policies[policy] || ''}
              onChange={(e) => set({ legalPolicies: { ...policies, [policy]: e.target.value } } as any)}
            />
          </Field>
        </section>
      )}

      <div className="kd-savebar">
        {dirty && <span className="kd-help">Unsaved changes on: {dirtyIn.join(', ')}</span>}
        <button type="button" className="kd-btn kd-btn--primary" onClick={() => save()} disabled={saving || !dirty}>
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </div>
  );
};

export const SettingsScreen = reloadable(SettingsForm);

/** Menus & categories: colour and header image, one category at a time (keeps the order table readable). */
const CategoryLook: React.FC<{ hf: HeaderFooterSettings; set: (patch: Partial<HeaderFooterSettings>) => void }> = ({ hf, set }) => {
  const [cat, setCat] = useState<string>(storyCategories()[0] || '');
  const colors = hf.categoryColors || {};
  const images = hf.categoryImages || {};
  const color = colors[cat] || '';
  const bad = !!color && !readableCategoryColor(color);
  return (
    <section className="kd-panel kd-form kd-form--2">
      <h2 className="kd-span">Category colour and header image</h2>
      <Field label="Category" id="s-catlook" span>
        <select id="s-catlook" className="kd-select" value={cat} onChange={(e) => setCat(e.target.value)}>
          {storyCategories().map((id) => (
            <option key={id} value={id}>
              {categoryLabel(id, hf.customCategoryLabels as Record<string, string> | undefined)}
              {colors[id] || images[id] ? ' •' : ''}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="Colour"
        id="s-catcolor"
        help={bad ? 'Too light to read on white, so the site keeps the brand colour. Pick a darker shade.' : 'Category label on cards and story pages, and the line above its headings. Empty uses the brand colour.'}
      >
        <span style={{ display: 'flex', gap: 8 }}>
          <input aria-label="Pick a colour" type="color" value={color || '#dc2626'} onChange={(e) => set({ categoryColors: { ...colors, [cat]: e.target.value } })} />
          <input id="s-catcolor" className="kd-input" value={color} placeholder="#1d4ed8" maxLength={7} onChange={(e) => set({ categoryColors: { ...colors, [cat]: e.target.value.trim() } })} />
        </span>
      </Field>
      <ImageField label="Header image" id="s-catimg" help="Wide banner on page 1 of the category, shown at 4:1. Empty shows none." value={images[cat] || ''} onChange={(v) => set({ categoryImages: { ...images, [cat]: v } })} />
    </section>
  );
};

