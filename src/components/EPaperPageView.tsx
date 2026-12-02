import React, { useMemo, useState } from 'react';
import type { PortalSettings } from '../types/news';
import type { EPaperEditionRecord } from '../types/epaper';
import { AdPlacement } from './site/AdPlacement';

export interface PublicEdition {
  id: string;
  date: string;
  name: string;
  pdfUrl: string;
  pageCount: number;
  fileSize?: string;
  allowDownload: boolean;
}

/** A link readers can open: a site path or an http(s) address (never a browser-only blob: or data: URL). */
const openable = (url?: string) => !!url && (/^\/(?!\/)/.test(url) || /^https?:\/\//.test(url));

/** Published editions with a usable PDF, newest first. Falls back to the single "current PDF" of older settings. */
export function publicEditions(s?: PortalSettings['epaperSettings']): PublicEdition[] {
  const list = (s?.editionsList || [])
    .filter((e: EPaperEditionRecord) => e.status !== 'draft' && e.status !== 'archived' && openable(e.pdfUrl))
    .map((e) => ({
      id: e.id,
      date: e.date,
      name: e.editionName || e.title || 'संस्करण',
      pdfUrl: e.pdfUrl,
      pageCount: e.pageCount > 0 ? e.pageCount : 0,
      fileSize: e.pdfFileSize,
      allowDownload: e.allowDownload !== false && s?.allowDownload !== false,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
  if (list.length || !openable(s?.customPdfUrl)) return list;
  return [
    {
      id: 'current',
      date: s?.customPdfDate || '',
      name: s?.customPdfEdition || s?.customPdfTitle || 'ताज़ा संस्करण',
      pdfUrl: s!.customPdfUrl!,
      pageCount: s?.customPdfPageCount && s.customPdfPageCount > 0 ? s.customPdfPageCount : 0,
      allowDownload: s?.allowDownload !== false,
    },
  ];
}

const longDate = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d)
    ? new Date(`${d}T12:00:00Z`).toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    : d;

/** E-paper (/epaper): pick an edition, read the PDF on the page (large screens) or open / download it. */
export const EPaperPageView: React.FC<{ portalSettings?: PortalSettings }> = ({ portalSettings }) => {
  const editions = useMemo(() => publicEditions(portalSettings?.epaperSettings), [portalSettings?.epaperSettings]);
  const [id, setId] = useState<string>('');
  const ed = editions.find((e) => e.id === id) || editions[0];

  return (
    <div className="kd-container kd-page">
      <nav className="kd-crumbs" aria-label="ब्रेडक्रम्ब">
        <a href="/">होम</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">ई-पेपर</span>
      </nav>
      <h1 className="kd-page-title kd-page-title--rule">ई-पेपर</h1>

      {!ed ? (
        <div className="kd-notice-box">
          <p className="kd-empty__title">अभी कोई ई-पेपर संस्करण उपलब्ध नहीं है।</p>
          <p>
            ताज़ा ख़बरें <a href="/">होमपेज</a> पर पढ़ें।
          </p>
        </div>
      ) : (
        <>
          <div className="kd-archive__bar">
            {editions.length > 1 && (
              <>
                <label htmlFor="ep-edition">संस्करण</label>
                <select id="ep-edition" className="kd-select" value={ed.id} onChange={(e) => setId(e.target.value)}>
                  {editions.map((e) => (
                    <option key={e.id} value={e.id}>
                      {[e.date, e.name].filter(Boolean).join(' — ')}
                    </option>
                  ))}
                </select>
              </>
            )}
            <a className="kd-btn kd-btn--primary" href={ed.pdfUrl} target="_blank" rel="noopener">
              PDF पढ़ें
            </a>
            {ed.allowDownload && (
              <a className="kd-btn kd-btn--secondary" href={ed.pdfUrl} download>
                डाउनलोड
              </a>
            )}
          </div>
          <p className="kd-meta">
            {[ed.name, ed.date && longDate(ed.date), ed.pageCount ? `${ed.pageCount} पन्ने` : '', ed.fileSize].filter(Boolean).join(' · ')}
          </p>
          {/* Phones open PDFs in their own viewer; large screens read it here. */}
          <div className="kd-epaper__frame">
            <iframe src={`${ed.pdfUrl}#view=FitH`} title={`ई-पेपर: ${ed.name}`} loading="lazy" />
          </div>
        </>
      )}

      <div style={{ marginTop: 24 }}>
        <AdPlacement slot={portalSettings?.sidebarAdsConfig?.topSlot} adsenseClient={portalSettings?.googleServices?.adsenseClientId} size="336x280" />
      </div>
    </div>
  );
};
