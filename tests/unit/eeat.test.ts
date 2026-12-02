import { describe, expect, it } from 'vitest';
import { enrichStructured, personJsonLd } from '../../server/seo';
import { organizationPolicyLinks } from '../../src/utils/policies';
import { profileGaps } from '../../src/components/newsroom/ProfileScreen';
import { DEFAULT_HEADER_FOOTER_SETTINGS } from '../../src/data/portalDefaults';

const author = { uid: 'u1', name: 'राम कुमार', role: 'वरिष्ठ संवाददाता', bio: 'दस साल से राजनीति कवर करते हैं।', photoUrl: '/uploads/media/a-480.webp', expertise: ['राजनीति'], links: ['https://x.com/ram'] };

describe('publisher and author structured data', () => {
  it('links only the policies the owner published (never the built-in drafts)', () => {
    const drafts = { headerFooter: { legalPolicies: { ...DEFAULT_HEADER_FOOTER_SETTINGS.legalPolicies } } } as any;
    expect(organizationPolicyLinks(drafts, 'https://s.example', false)).toEqual({ actionableFeedbackPolicy: 'https://s.example/contact' });
    const real = { headerFooter: { legalPolicies: { editorialEthics: 'हमारी नीति', correctionPolicy: 'सुधार' } } } as any;
    expect(organizationPolicyLinks(real, 'https://s.example', true)).toMatchObject({
      publishingPrinciples: 'https://s.example/editorial-policy',
      correctionsPolicy: 'https://s.example/corrections-policy',
      masthead: 'https://s.example/team',
    });
  });
  it('replaces a bare byline with the full public profile', () => {
    const out = enrichStructured(
      [{ '@type': 'NewsArticle', author: [{ '@type': 'Person', name: 'राम कुमार' }], publisher: { '@type': 'NewsMediaOrganization', name: 'x' } }],
      { headerFooter: { logoUrl: '/logo.png', socialLinks: { facebook: 'https://facebook.com/kd', bad: 'javascript:x' } } },
      [author],
      'https://s.example'
    ) as any[];
    expect(out[0].author[0]).toMatchObject({ jobTitle: 'वरिष्ठ संवाददाता', sameAs: ['https://x.com/ram'], image: 'https://s.example/uploads/media/a-480.webp' });
    expect(out[0].publisher.logo.url).toBe('https://s.example/logo.png');
    expect(out[0].publisher.sameAs).toEqual(['https://facebook.com/kd']);
    expect(personJsonLd(author, 'https://s.example').url).toBe('https://s.example/author/%E0%A4%B0%E0%A4%BE%E0%A4%AE%20%E0%A4%95%E0%A5%81%E0%A4%AE%E0%A4%BE%E0%A4%B0');
  });
  it('lists what a profile still needs', () => {
    expect(profileGaps({ name: 'राम', role: '', bio: 'छोटा', photoUrl: '', expertise: [], links: [] })).toHaveLength(5);
    expect(profileGaps({ ...author, bio: 'क'.repeat(80) })).toEqual([]);
  });
});

import { discoverChecks, isBaitHeadline } from '../../src/utils/discover';

describe('Discover checks', () => {
  it('flags clickbait and small images', () => {
    expect(isBaitHeadline('बजट 2026: किसानों के लिए नई योजना')).toBe(false);
    expect(isBaitHeadline('यह देखकर आप हैरान रह जाएंगे!!')).toBe(true);
    expect(isBaitHeadline('BREAKING खबर')).toBe(true);
    const c = discoverChecks({ title: 'ठीक शीर्षक', imageWidth: 960, profileComplete: true });
    expect(c.map((x) => x.ok)).toEqual([false, true, true]);
  });
});

import { legacyToHtml } from '../../src/components/newsroom/BodyEditor';

describe('legacy article text', () => {
  it('turns old Markdown into HTML and leaves HTML alone', () => {
    expect(legacyToHtml('## शीर्षक\n\n**ज़रूरी** बात <b>\n\n- एक\n- दो')).toBe(
      '<h2>शीर्षक</h2><p><strong>ज़रूरी</strong> बात &lt;b&gt;</p><ul><li>एक</li><li>दो</li></ul>'
    );
    expect(legacyToHtml('<p>पहले से HTML</p>')).toBe('<p>पहले से HTML</p>');
  });
});
