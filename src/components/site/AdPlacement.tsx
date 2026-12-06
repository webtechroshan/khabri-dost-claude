import React, { useContext, useState } from 'react';
import type { SidebarAdSlotConfig as SidebarAdSlot } from '../../types/news';
import { AdSenseUnit } from '../AdCode';

export type AdSize = '300x250' | '336x280' | '300x600' | '350x300' | '728x90' | '970x250' | '320x50' | '320x100';

interface Props {
  slot?: Partial<SidebarAdSlot> | null;
  /** AdSense publisher id from settings (ca-pub-…). */
  adsenseClient?: string;
  size: AdSize;
  /** Size below 768px, when it differs (e.g. 728x90 on desktop, 320x50 on phones). */
  mobileSize?: AdSize;
  className?: string;
}

/** Settings → Ads extras: label text, and no ads for signed-in staff. Provided once by App. */
export const AdOptions = React.createContext({ label: 'विज्ञापन', hidden: false });

const dims = (size: AdSize) => size.split('x').map(Number) as [number, number];

/** A slot renders only with a real ad: a direct creative, or an AdSense unit with a real publisher and slot id. */
export const adKind = (slot: Partial<SidebarAdSlot> | null | undefined, adsenseClient?: string): 'adsense' | 'direct' | null => {
  if (!slot || !slot.enabled) return null;
  if (slot.adType === 'adsense') return /^ca-pub-\d{10,20}$/.test(adsenseClient || '') && /^\d{4,20}$/.test(slot.adSlotId || '') ? 'adsense' : null;
  return slot.adType === 'private' && /^(https?:\/\/|\/)/.test(slot.bannerUrl || '') ? 'direct' : null;
};

/**
 * One ad placement with a reserved box (no layout shift) and an "विज्ञापन" label.
 * Renders nothing unless a real ad is configured. Note: 350px-wide creatives are a custom
 * direct-sale size, not a Google standard size.
 */
export const AdPlacement: React.FC<Props> = ({ slot, adsenseClient, size, mobileSize, className }) => {
  const opt = useContext(AdOptions);
  const kind = adKind(slot, adsenseClient);
  if (!kind || !slot || opt.hidden) return null;
  const [w, h] = dims(size);
  const [mw, mh] = dims(mobileSize || size);
  const box = { '--ad-w': `${w}px`, '--ad-h': `${h}px`, '--ad-mw': `${mw}px`, '--ad-mh': `${mh}px` } as React.CSSProperties;
  const devices = slot.devices && slot.devices !== 'all' ? ` kd-ad--${slot.devices}` : '';
  const mobileImg = /^(https?:\/\/|\/)/.test(slot.bannerUrlMobile || '') ? slot.bannerUrlMobile : '';

  return (
    <aside className={`kd-ad${devices} ${className || ''}`} aria-label={opt.label}>
      <span className="kd-ad__label">{opt.label}</span>
      <div className="kd-ad__slot" style={box}>
        {kind === 'adsense' ? (
          <AdSenseUnit client={adsenseClient!} slot={slot.adSlotId!} format={w > h * 2 ? 'horizontal' : 'rectangle'} style={{ width: '100%', height: '100%' }} />
        ) : (
          <a href={/^(https?:\/\/|\/)/.test(slot.bannerLink || '') ? slot.bannerLink : undefined} target="_blank" rel="sponsored noopener noreferrer">
            <picture>
              {mobileImg && <source media="(max-width: 767px)" srcSet={mobileImg} width={mw} height={mh} />}
              <img src={slot.bannerUrl} alt={slot.altText || slot.bannerTitle || 'विज्ञापन'} width={w} height={h} loading="lazy" />
            </picture>
          </a>
        )}
      </div>
    </aside>
  );
};

type DockState = '' | 'min' | 'closed';
const DOCK_KEY = 'kd-ad-dock';

/**
 * AD-009/010/011: one sticky ad at the bottom of the screen (728×90 desktop, 320×50 phones, above the phone bar).
 * Close and minimise buttons are on the left; the choice lasts for the browser session.
 */
export const StickyAdDock: React.FC<{ slot?: Partial<SidebarAdSlot> | null; adsenseClient?: string }> = ({ slot, adsenseClient }) => {
  const [state, setState] = useState<DockState>(() => {
    try {
      return (sessionStorage.getItem(DOCK_KEY) as DockState) || '';
    } catch {
      return '';
    }
  });
  const opt = useContext(AdOptions);
  if (!adKind(slot, adsenseClient) || state === 'closed' || opt.hidden) return null;
  const change = (next: DockState) => {
    setState(next);
    try {
      sessionStorage.setItem(DOCK_KEY, next);
    } catch {
      /* private mode: state lasts until reload */
    }
  };
  const devices = slot!.devices && slot!.devices !== 'all' ? ` kd-ad--${slot!.devices}` : '';
  if (state === 'min')
    return (
      <button type="button" className={`kd-addock__restore${devices}`} onClick={() => change('')}>
        विज्ञापन दिखाएँ
      </button>
    );
  return (
    <>
      <div className={`kd-addock__spacer${devices}`} aria-hidden="true" />
      <div className={`kd-addock${devices}`}>
        <div className="kd-addock__ctrl">
          <button type="button" onClick={() => change('closed')} aria-label="विज्ञापन बंद करें">
            ×
          </button>
          <button type="button" onClick={() => change('min')} aria-label="विज्ञापन छोटा करें">
            −
          </button>
        </div>
        <AdPlacement slot={{ ...slot, devices: 'all' }} adsenseClient={adsenseClient} size="728x90" mobileSize="320x50" />
      </div>
    </>
  );
};
