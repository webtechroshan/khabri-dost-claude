import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Theme } from '../../utils/themeOptions';
import { safeLink } from '../../utils/readerTools';
import { POLICY_PATHS } from '../../utils/routes';

const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private mode: the notice simply shows again */
    }
  },
};

/** Settings → Notices → Announcement bar. Closing is remembered until the text changes. */
export const AnnouncementBar: React.FC<{ th: Theme; isHome: boolean }> = ({ th, isHome }) => {
  const text = String(th.annText || '');
  const key = `kd-ann:${text}`;
  const [closed, setClosed] = useState(() => !!store.get(key));
  useEffect(() => setClosed(!!store.get(key)), [key]);
  if (!th.annOn || !text || closed || (th.annHomeOnly && !isHome)) return null;
  const link = safeLink(String(th.annLink)) ? String(th.annLink).trim() : '';
  return (
    <div className={`kd-ann kd-ann--${th.annColor}`} role="region" aria-label="सूचना">
      <div className="kd-container kd-ann__in">
        {link ? (
          <a href={link} {...(link.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {text}
          </a>
        ) : (
          <span>{text}</span>
        )}
        {th.annClose && (
          <button type="button" className="kd-ann__x" aria-label="सूचना बंद करें" onClick={() => (store.set(key, '1'), setClosed(true))}>
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};

/** Settings → Notices → Cookie notice. Shown until the reader taps “ठीक है”. */
export const CookieNotice: React.FC<{ th: Theme; hasPolicy: boolean }> = ({ th, hasPolicy }) => {
  const [ok, setOk] = useState(() => !!store.get('kd-cookie-ok'));
  if (!th.cookieOn || ok) return null;
  return (
    <div className={`kd-cookie kd-cookie--${th.cookiePos}`} role="region" aria-label="कुकी सूचना">
      <p>
        {String(th.cookieText)}
        {hasPolicy && (
          <>
            {' '}
            <a href={POLICY_PATHS.cookies}>कुकी नीति</a>
          </>
        )}
      </p>
      <button type="button" className="kd-btn kd-btn--primary kd-btn--sm" onClick={() => (store.set('kd-cookie-ok', '1'), setOk(true))}>
        ठीक है
      </button>
    </div>
  );
};

/** Settings → Notices → Maintenance mode: what readers see while it is on. */
export const MaintenancePage: React.FC<{ th: Theme; name: string; logoUrl?: string }> = ({ th, name, logoUrl }) => (
  <main id="main" className="kd-maint">
    {logoUrl ? <img src={logoUrl} alt={name} className="kd-maint__logo" /> : <p className="kd-maint__name">{name}</p>}
    <h1>{String(th.maintText)}</h1>
  </main>
);
