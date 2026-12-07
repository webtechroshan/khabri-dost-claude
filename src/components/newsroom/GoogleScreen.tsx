import React, { useState } from 'react';
import { useNewsroom, PageHead, Field, Denied, useSettingsSave, ConflictNote, reloadable } from './context';
import { verifyToken } from '../../utils/head';
import { psiUrl, summarizePsi, type SpeedReport } from '../../utils/pagespeed';

/** Google → Services: Analytics, Tag Manager, Search Console, Bing, AdSense and ads.txt in one place (like WordPress Site Kit). */
const GoogleForm: React.FC<{ reload: () => void }> = ({ reload }) => {
  const { settings, me, notify } = useNewsroom();
  const g = settings.googleServices || ({} as NonNullable<typeof settings.googleServices>);
  const savedV = {
    googleAnalyticsId: g.googleAnalyticsId || '',
    googleTagManagerId: g.googleTagManagerId || '',
    searchConsoleVerification: g.searchConsoleVerification || '',
    bingVerification: g.bingVerification || '',
    adsenseClientId: g.adsenseClientId || '',
    adsTxtExtra: g.adsTxtExtra || '',
  };
  const [v, setV] = useState(savedV);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(v) !== JSON.stringify(savedV);
  const { save: safeSave, conflict } = useSettingsSave(dirty);
  if (!me.isAdmin) return <Denied what="Google services" />;
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((x) => ({ ...x, [k]: e.target.value }));
  const t = (k: keyof typeof v) => v[k].trim();
  const errors = {
    ga: t('googleAnalyticsId') && !/^G-[A-Z0-9]{4,20}$/i.test(t('googleAnalyticsId')) ? 'Format: G- followed by letters and digits.' : undefined,
    gtm: t('googleTagManagerId') && !/^GTM-[A-Z0-9]{4,12}$/i.test(t('googleTagManagerId')) ? 'Format: GTM- followed by letters and digits.' : undefined,
    gsc: t('searchConsoleVerification') && !verifyToken(v.searchConsoleVerification) ? 'Paste the code, or the whole <meta> tag Google gives you.' : undefined,
    bing: t('bingVerification') && !verifyToken(v.bingVerification) ? 'Paste the code, or the whole <meta> tag Bing gives you.' : undefined,
    ads: t('adsenseClientId') && !/^ca-pub-\d{10,20}$/.test(t('adsenseClientId')) ? 'Format: ca-pub- followed by 10–20 digits.' : undefined,
  };
  const pub = t('adsenseClientId').match(/^ca-(pub-\d{10,20})$/)?.[1];

  const save = async (force = false) => {
    if (Object.values(errors).some(Boolean)) return notify('Fix the fields marked in red first.', 'error');
    setSaving(true);
    try {
      const googleServices = {
          ...g,
          googleAnalyticsId: t('googleAnalyticsId').toUpperCase(),
          googleTagManagerId: t('googleTagManagerId').toUpperCase(),
          searchConsoleVerification: verifyToken(v.searchConsoleVerification),
          bingVerification: verifyToken(v.bingVerification),
          adsenseClientId: t('adsenseClientId'),
          adsTxtExtra: v.adsTxtExtra.trim().slice(0, 5000),
        };
      if (!(await safeSave({ googleServices }, force))) return;
      setV({ ...savedV, ...googleServices });
      notify('Google services saved. The site uses them within a minute.');
    } catch {
      notify('Could not save.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="kd-nr__page">
      <PageHead title="Google services" sub="Connect the site to Google tools. These codes are public anyway (they appear in every page), so no passwords or keys go here." />
      <section className="kd-panel kd-form kd-form--2">
        <h2 className="kd-span">Measure visitors</h2>
        <Field label="Google Analytics 4 measurement ID" id="g-ga" help="Analytics → Admin → Data streams, e.g. G-ABC123XYZ. Every page view is counted, also when readers move between pages." error={errors.ga}>
          <input id="g-ga" className="kd-input" value={v.googleAnalyticsId} onChange={set('googleAnalyticsId')} placeholder="G-…" />
        </Field>
        <Field label="Google Tag Manager container ID" id="g-gtm" help="Optional, e.g. GTM-ABC1234. Use either Analytics above or Analytics inside Tag Manager, not both." error={errors.gtm}>
          <input id="g-gtm" className="kd-input" value={v.googleTagManagerId} onChange={set('googleTagManagerId')} placeholder="GTM-…" />
        </Field>
      </section>
      <section className="kd-panel kd-form kd-form--2">
        <h2 className="kd-span">Search engines</h2>
        <Field label="Google Search Console verification" id="g-gsc" help="Search Console → Add property → HTML tag. Paste the tag or its code, save, then press Verify in Search Console." error={errors.gsc}>
          <input id="g-gsc" className="kd-input" value={v.searchConsoleVerification} onChange={set('searchConsoleVerification')} />
        </Field>
        <Field label="Bing Webmaster Tools verification" id="g-bing" help="Bing Webmaster Tools → Add site → HTML meta tag (msvalidate.01)." error={errors.bing}>
          <input id="g-bing" className="kd-input" value={v.bingVerification} onChange={set('bingVerification')} />
        </Field>
        <p className="kd-help kd-span">
          After verifying, submit <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">/sitemap.xml</a> and{' '}
          <a href="/news-sitemap.xml" target="_blank" rel="noopener noreferrer">/news-sitemap.xml</a> under Sitemaps in Search Console.
        </p>
      </section>
      <section className="kd-panel kd-form kd-form--2">
        <h2 className="kd-span">Google AdSense</h2>
        <Field label="AdSense publisher ID" id="g-ads" help="AdSense → Account → Account information, e.g. ca-pub-1234567890123456. Auto ads are switched on in your AdSense account; ad slots are set under Advertisements." error={errors.ads}>
          <input id="g-ads" className="kd-input" value={v.adsenseClientId} onChange={set('adsenseClientId')} placeholder="ca-pub-…" />
        </Field>
        <Field label="Other ads.txt lines (optional)" id="g-adstxt" help="One line per ad network, exactly as the network gives it.">
          <textarea id="g-adstxt" className="kd-input" rows={3} value={v.adsTxtExtra} onChange={set('adsTxtExtra')} />
        </Field>
        <p className="kd-help kd-span">
          {pub ? (
            <>
              <a href="/ads.txt" target="_blank" rel="noopener noreferrer">/ads.txt</a> will start with <code>google.com, {pub}, DIRECT, f08c47fec0942fa0</code>. AdSense checks it before showing ads.
            </>
          ) : (
            'Add the publisher ID and /ads.txt is written for you.'
          )}
        </p>
      </section>
      <div className="kd-savebar">
        {dirty && <span className="kd-help">Unsaved changes</span>}
        <button type="button" className="kd-btn kd-btn--primary" onClick={() => save()} disabled={saving || !dirty}>
          {saving ? 'Saving…' : 'Save Google services'}
        </button>
      </div>
    </div>
  );
};

const RATING_LABEL = { good: 'Good', ni: 'Needs work', poor: 'Poor' } as const;

/** Google → Speed check: runs PageSpeed Insights on a page of this site, phone or computer. */
export const GoogleScreen = reloadable(GoogleForm);

export const SpeedScreen: React.FC = () => {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const [path, setPath] = useState('/');
  const [strategy, setStrategy] = useState<'mobile' | 'desktop'>('mobile');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<SpeedReport | null>(null);
  const url = `${origin}${path.startsWith('/') ? path : `/${path}`}`;
  const local = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin);

  const run = async () => {
    setBusy(true);
    setError('');
    setReport(null);
    try {
      const res = await fetch(psiUrl(url, strategy));
      const json = await res.json();
      if (!res.ok) throw new Error(res.status === 429 ? 'Google is busy; try again in a minute.' : json?.error?.message || `PageSpeed error ${res.status}`);
      setReport(summarizePsi(json));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PageSpeed could not be reached.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="kd-nr__page">
      <PageHead title="Speed check" sub="Google PageSpeed Insights for any page of this site. A test takes about 30 seconds." />
      <section className="kd-panel kd-form kd-form--2">
        <Field label="Page" id="sp-path" help={`Path on ${origin || 'this site'}, e.g. / or /category/national.`}>
          <input id="sp-path" className="kd-input" value={path} onChange={(e) => setPath(e.target.value)} />
        </Field>
        <Field label="Device" id="sp-dev">
          <select id="sp-dev" className="kd-input" value={strategy} onChange={(e) => setStrategy(e.target.value as 'mobile' | 'desktop')}>
            <option value="mobile">Phone</option>
            <option value="desktop">Computer</option>
          </select>
        </Field>
        <div className="kd-span kd-row">
          <button type="button" className="kd-btn kd-btn--primary" onClick={run} disabled={busy || local}>
            {busy ? 'Testing…' : 'Run speed check'}
          </button>
          <a className="kd-btn kd-btn--secondary" href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
            Open in PageSpeed Insights
          </a>
        </div>
        {local && <p className="kd-help kd-span">Google can only test a public address. This is a local preview, so run the check on the live site.</p>}
        {error && (
          <p className="kd-alert kd-alert--error kd-span" role="alert">
            {error}
          </p>
        )}
      </section>
      {report && (
        <>
          <div className="kd-stats">
            {report.scores.map((s) => (
              <div key={s.id} className={`kd-stat kd-speed--${s.score >= 90 ? 'good' : s.score >= 50 ? 'ni' : 'poor'}`}>
                <span>{s.label}</span>
                <strong>{s.score}</strong>
              </div>
            ))}
          </div>
          <section className="kd-panel">
            <h2>Real visitors (last 28 days)</h2>
            {report.field.length ? (
              <ul className="kd-checklist">
                {report.field.map((f) => (
                  <li key={f.label}>
                    {f.label}: <strong>{f.value}</strong> <span className={`kd-speed--${f.rating}`}>({RATING_LABEL[f.rating]})</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="kd-help">Not enough Chrome visitors yet for Google to report real-world data. The test numbers below still apply.</p>
            )}
            <h2>This test</h2>
            <ul className="kd-checklist">
              {report.lab.map((l) => (
                <li key={l.label}>
                  {l.label}: <strong>{l.value}</strong>
                </li>
              ))}
            </ul>
            {report.fixes.length > 0 && (
              <>
                <h2>Biggest savings</h2>
                <ul className="kd-checklist">
                  {report.fixes.map((f) => (
                    <li key={f.title}>
                      {f.title} (about {f.saving})
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
};
