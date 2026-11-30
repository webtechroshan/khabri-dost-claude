import type { NewsArticle, PortalSettings } from '../types/news';

/**
 * Downloads a complete daily newspaper edition PDF directly from the stored/uploaded file.
 */
export async function downloadDailyEPaperPdf(
  portalSettings?: PortalSettings,
  _articles?: NewsArticle[],
  _pages?: any[],
  editionTitle?: string,
  dateString?: string,
  explicitPdfUrl?: string
): Promise<boolean> {
  const dateStr = dateString || new Date().toISOString().slice(0, 10);
  const pdfUrl = explicitPdfUrl || portalSettings?.epaperSettings?.customPdfUrl || '';
  if (!pdfUrl) return false;

  try {
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = `KhabriDost-EPaper-${editionTitle ? editionTitle.replace(/\s+/g, '-') : 'National'}-${dateStr}.pdf`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch (err) {
    console.error('Error downloading EPaper PDF:', err);
    window.open(pdfUrl, '_blank');
    return true;
  }
}
