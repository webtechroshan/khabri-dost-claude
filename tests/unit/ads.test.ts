import { describe, expect, it } from 'vitest';
import { adKind } from '../../src/components/site/AdPlacement';

describe('ad slots render only real, configured ads', () => {
  it('needs the slot on and a real creative or AdSense ids', () => {
    expect(adKind(undefined)).toBe(null);
    expect(adKind({ enabled: false, adType: 'private', bannerUrl: 'https://a.test/x.png' })).toBe(null);
    expect(adKind({ enabled: true, adType: 'private', bannerUrl: 'https://a.test/x.png' })).toBe('direct');
    expect(adKind({ enabled: true, adType: 'private', bannerUrl: 'javascript:alert(1)' })).toBe(null);
    expect(adKind({ enabled: true, adType: 'adsense', adSlotId: '1234567890' }, 'ca-pub-1234567890123456')).toBe('adsense');
    expect(adKind({ enabled: true, adType: 'adsense', adSlotId: '1234567890' }, 'ca-pub-XXXX')).toBe(null);
    expect(adKind({ enabled: true, adType: 'adsense', adSlotId: '' }, 'ca-pub-1234567890123456')).toBe(null);
  });
});
