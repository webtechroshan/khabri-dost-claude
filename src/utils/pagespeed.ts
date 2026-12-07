/** Google PageSpeed Insights (public API, no key): scores, real-visitor Core Web Vitals and the biggest fixes. */

export type Rating = 'good' | 'ni' | 'poor';
export interface SpeedReport {
  scores: Array<{ id: string; label: string; score: number }>;
  /** Real visitors over the last 28 days (Chrome UX Report); empty when the site has too little traffic. */
  field: Array<{ label: string; value: string; rating: Rating }>;
  lab: Array<{ label: string; value: string }>;
  fixes: Array<{ title: string; saving: string }>;
}

export const psiUrl = (pageUrl: string, strategy: 'mobile' | 'desktop') =>
  `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(pageUrl)}&strategy=${strategy}` +
  ['performance', 'accessibility', 'best-practices', 'seo'].map((c) => `&category=${c}`).join('');

const CATS: Array<[string, string]> = [['performance', 'Performance'], ['accessibility', 'Accessibility'], ['best-practices', 'Best practices'], ['seo', 'SEO']];
const FIELD: Array<[string, string, (n: number) => string, number, number]> = [
  ['LARGEST_CONTENTFUL_PAINT_MS', 'Largest Contentful Paint', (n) => `${(n / 1000).toFixed(1)} s`, 2500, 4000],
  ['INTERACTION_TO_NEXT_PAINT', 'Interaction to Next Paint', (n) => `${Math.round(n)} ms`, 200, 500],
  ['CUMULATIVE_LAYOUT_SHIFT_SCORE', 'Cumulative Layout Shift', (n) => (n / 100).toFixed(2), 10, 25],
];
const LAB: Array<[string, string]> = [
  ['first-contentful-paint', 'First Contentful Paint'],
  ['largest-contentful-paint', 'Largest Contentful Paint'],
  ['total-blocking-time', 'Total Blocking Time'],
  ['cumulative-layout-shift', 'Cumulative Layout Shift'],
  ['speed-index', 'Speed Index'],
];

/* eslint-disable @typescript-eslint/no-explicit-any */
export function summarizePsi(json: any): SpeedReport {
  const lh = json?.lighthouseResult || {};
  const audits = lh.audits || {};
  const metrics = json?.loadingExperience?.metrics || {};
  return {
    scores: CATS.filter(([id]) => typeof lh.categories?.[id]?.score === 'number').map(([id, label]) => ({ id, label, score: Math.round(lh.categories[id].score * 100) })),
    field: FIELD.filter(([k]) => typeof metrics[k]?.percentile === 'number').map(([k, label, fmt, good, poor]) => {
      const p = metrics[k].percentile as number;
      return { label, value: fmt(p), rating: p <= good ? 'good' : p <= poor ? 'ni' : 'poor' };
    }),
    lab: LAB.filter(([k]) => audits[k]?.displayValue).map(([k, label]) => ({ label, value: String(audits[k].displayValue) })),
    fixes: Object.values(audits as Record<string, any>)
      .filter((a) => a?.details?.type === 'opportunity' && typeof a.score === 'number' && a.score < 0.9 && (a.details.overallSavingsMs || 0) > 0)
      .sort((a, b) => b.details.overallSavingsMs - a.details.overallSavingsMs)
      .slice(0, 6)
      .map((a) => ({ title: String(a.title), saving: `${(a.details.overallSavingsMs / 1000).toFixed(1)} s` })),
  };
}
