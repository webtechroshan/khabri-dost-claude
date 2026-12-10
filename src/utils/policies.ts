import type { PortalSettings } from '../types/news';
import { DEFAULT_HEADER_FOOTER_SETTINGS } from '../data/portalDefaults';
import { POLICY_PATHS } from './routes';
import { withSiteName } from './head';

export type PolicyTextKey = keyof NonNullable<NonNullable<PortalSettings['headerFooter']>['legalPolicies']>;

/** Policy pages: title and the settings field that holds the text the owner wrote. */
export const POLICIES: Array<{ id: keyof typeof POLICY_PATHS; title: string; key: PolicyTextKey }> = [
  { id: 'ethics', title: 'संपादकीय नीति', key: 'editorialEthics' },
  { id: 'corrections', title: 'सुधार नीति', key: 'correctionPolicy' },
  { id: 'factCheck', title: 'तथ्य-जांच नीति', key: 'factCheckPolicy' },
  { id: 'ownership', title: 'स्वामित्व और फ़ंडिंग', key: 'ownershipFunding' },
  { id: 'privacy', title: 'गोपनीयता नीति', key: 'privacyPolicy' },
  { id: 'terms', title: 'उपयोग की शर्तें', key: 'termsOfService' },
  { id: 'cookies', title: 'कुकी नीति', key: 'cookiePolicy' },
  { id: 'grievance', title: 'शिकायत निवारण', key: 'grievanceRedressal' },
  { id: 'disclaimer', title: 'अस्वीकरण', key: 'disclaimer' },
  { id: 'dmca', title: 'कॉपीराइट / DMCA', key: 'dmcaNotice' },
];

/**
 * The text the owner published for a policy, or '' when none was written. The drafts that shipped with the
 * app (and may have been saved into settings unchanged) were never reviewed, so they are not shown as policy.
 */
export function ownerPolicyText(settings: Pick<PortalSettings, 'headerFooter'> | null | undefined, key: PolicyTextKey): string {
  const saved = ((settings?.headerFooter?.legalPolicies || {}) as Record<string, string>)[key] || '';
  const draft = ((DEFAULT_HEADER_FOOTER_SETTINGS.legalPolicies || {}) as Record<string, string>)[key] || '';
  return saved.trim() && !isUneditedDraft(saved, draft) ? withSiteName(saved.trim()) : '';
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * True when `text` is the built-in draft with nothing changed except its blanks: `{site}` (the site's name) and
 * `{email}`. Older installs saved the drafts with a site name and address already filled in; those still count as drafts.
 */
export function isUneditedDraft(text: string, draft: string): boolean {
  const t = text.trim();
  const d = draft.trim();
  if (!d || !t) return false;
  if (t === d) return true;
  const pattern = d
    .split(/(\{site\}|\{email\})/)
    .map((part) => (part === '{site}' ? '[^\\n]{1,80}?' : part === '{email}' ? '\\S{3,120}?' : escapeRe(part)))
    .join('');
  return new RegExp(`^${pattern}$`).test(t);
}

/** schema.org NewsMediaOrganization policy properties, only for policies the owner has published. */
export function organizationPolicyLinks(settings: Pick<PortalSettings, 'headerFooter'> | null | undefined, base: string, hasTeam: boolean) {
  const has = (key: PolicyTextKey) => !!ownerPolicyText(settings, key);
  const url = (id: keyof typeof POLICY_PATHS) => `${base}${POLICY_PATHS[id]}`;
  return {
    ...(has('editorialEthics') ? { publishingPrinciples: url('ethics'), ethicsPolicy: url('ethics') } : {}),
    ...(has('correctionPolicy') ? { correctionsPolicy: url('corrections') } : {}),
    ...(has('factCheckPolicy') ? { verificationFactCheckingPolicy: url('factCheck') } : {}),
    ...(has('ownershipFunding') ? { ownershipFundingInfo: url('ownership') } : {}),
    ...(hasTeam ? { masthead: `${base}/team` } : {}),
    actionableFeedbackPolicy: `${base}/contact`,
  };
}
