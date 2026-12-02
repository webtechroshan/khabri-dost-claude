import { describe, expect, it } from 'vitest';
import { ownerPolicyText } from '../../src/components/LegalPolicyPageView';
import { DEFAULT_HEADER_FOOTER_SETTINGS } from '../../src/data/portalDefaults';
import type { PortalSettings } from '../../src/types/news';

const withPolicy = (text: string) => ({ headerFooter: { legalPolicies: { privacyPolicy: text } } }) as unknown as PortalSettings;

describe('ownerPolicyText', () => {
  it('shows only text the owner wrote, never the unreviewed built-in draft', () => {
    const draft = (DEFAULT_HEADER_FOOTER_SETTINGS.legalPolicies as Record<string, string>).privacyPolicy;
    expect(draft.length).toBeGreaterThan(100);
    expect(ownerPolicyText(withPolicy(draft), 'privacyPolicy')).toBe('');
    expect(ownerPolicyText(withPolicy('  '), 'privacyPolicy')).toBe('');
    expect(ownerPolicyText(withPolicy('हमारी नीति।'), 'privacyPolicy')).toBe('हमारी नीति।');
  });
});
