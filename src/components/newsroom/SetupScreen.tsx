import React, { useEffect, useState } from 'react';
import { useNewsroom, Field } from './context';
import { ImageField } from './ImageField';
import { fetchStoredSettings } from '../../services/newsService';
import { DEFAULT_HEADER_FOOTER_SETTINGS } from '../../data/portalDefaults';
import type { HeaderFooterSettings } from '../../types/news';
import { HEX, needsSetup, setupErrors, type SetupForm } from '../../utils/setup';

const SKIP_KEY = 'kd_setup_skipped';
/**
 * First run: when an administrator opens the newsroom of a site that has no name yet, a short form asks for the
 * basics (name, logo, favicon, brand colour, contact email). Everything else stays in Settings. "Later" hides it
 * for this browser tab.
 */
export const FirstRunSetup: React.FC = () => {
  const { saveSettings, notify } = useNewsroom();
  const [stored, setStored] = useState<Record<string, any> | null | undefined>(undefined);
  const [skipped, setSkipped] = useState(() => {
    try {
      return sessionStorage.getItem(SKIP_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const [f, setF] = useState<SetupForm>({ siteTitleHindi: '', siteTitleEnglish: '', logoUrl: '', faviconUrl: '', primaryBrandColor: '#c81e1e', contactEmail: '' });

  useEffect(() => {
    if (skipped) return;
    let dead = false;
    fetchStoredSettings()
      .then((s) => {
        if (dead) return;
        setStored(s);
        const hf = s?.headerFooter || {};
        setF((cur) => ({
          ...cur,
          logoUrl: hf.logoUrl || '',
          faviconUrl: hf.faviconUrl || '',
          primaryBrandColor: HEX.test(hf.primaryBrandColor || '') ? hf.primaryBrandColor : cur.primaryBrandColor,
          contactEmail: hf.contactEmail || '',
        }));
      })
      // Settings could not be read (offline, rules): show nothing rather than a form that may overwrite them.
      .catch(() => !dead && setStored(undefined));
    return () => {
      dead = true;
    };
  }, [skipped]);

  if (skipped || done || stored === undefined || !needsSetup(stored)) return null;

  const errors = setupErrors(f);
  const set = (patch: Partial<SetupForm>) => setF((cur) => ({ ...cur, ...patch }));
  const later = () => {
    try {
      sessionStorage.setItem(SKIP_KEY, '1');
    } catch {}
    setSkipped(true);
  };
  const save = async () => {
    setTried(true);
    if (Object.keys(errors).length) return;
    setBusy(true);
    try {
      const headerFooter: HeaderFooterSettings = {
        ...DEFAULT_HEADER_FOOTER_SETTINGS,
        ...(stored?.headerFooter || {}),
        siteTitleHindi: f.siteTitleHindi.trim(),
        siteTitleEnglish: f.siteTitleEnglish.trim(),
        logoUrl: f.logoUrl,
        faviconUrl: f.faviconUrl,
        primaryBrandColor: f.primaryBrandColor,
        contactEmail: f.contactEmail.trim(),
      };
      await saveSettings({ headerFooter }, stored?.revisions || {});
      setDone(true);
      notify('Site details saved. More options are in Settings.');
    } catch (e: any) {
      notify(e?.message || 'Could not save. Try again.', 'error');
    } finally {
      setBusy(false);
    }
  };
  const err = (k: keyof SetupForm) => (tried ? errors[k] : undefined);

  return (
    <section className="kd-panel kd-form kd-form--2 kd-setup" aria-labelledby="setup-title">
      <div className="kd-span">
        <h2 id="setup-title" className="kd-panel__title">Set up your site</h2>
        <p className="kd-help">This site has no name yet. Fill in the basics; you can change all of it later in Settings.</p>
      </div>
      <Field label="Site name (Hindi)" id="setup-name" error={err('siteTitleHindi')}>
        <input id="setup-name" className="kd-input kd-input--hi" lang="hi" value={f.siteTitleHindi} maxLength={80} onChange={(e) => set({ siteTitleHindi: e.target.value })} />
      </Field>
      <Field label="Site name (English)" id="setup-name-en" help="The same name in English letters, for search engines.">
        <input id="setup-name-en" className="kd-input" value={f.siteTitleEnglish} maxLength={80} onChange={(e) => set({ siteTitleEnglish: e.target.value })} />
      </Field>
      <ImageField label="Logo (optional)" id="setup-logo" help="PNG or WebP with a transparent background, about 220×56px. Without one, the name is shown." value={f.logoUrl} onChange={(v) => set({ logoUrl: v })} />
      <ImageField label="Favicon (optional)" id="setup-fav" help="Square, at least 48×48px." value={f.faviconUrl} onChange={(v) => set({ faviconUrl: v })} />
      <Field label="Brand colour" id="setup-color" help="Links, buttons and section rules." error={err('primaryBrandColor')}>
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <input id="setup-color" type="color" value={HEX.test(f.primaryBrandColor) ? f.primaryBrandColor : '#c81e1e'} onChange={(e) => set({ primaryBrandColor: e.target.value })} />
          <code>{f.primaryBrandColor}</code>
        </span>
      </Field>
      <Field label="Contact email (optional)" id="setup-email" help="Shown on the contact page and in the footer." error={err('contactEmail')}>
        <input id="setup-email" className="kd-input" type="email" value={f.contactEmail} onChange={(e) => set({ contactEmail: e.target.value })} />
      </Field>
      <div className="kd-span" style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="kd-btn kd-btn--primary" onClick={save} disabled={busy}>
          {busy ? 'Saving…' : 'Save and continue'}
        </button>
        <button type="button" className="kd-btn kd-btn--secondary" onClick={later} disabled={busy}>
          Later
        </button>
      </div>
    </section>
  );
};
