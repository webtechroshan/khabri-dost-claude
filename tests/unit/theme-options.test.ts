import { describe, expect, it } from 'vitest';
import { THEME_FIELDS, themeOf, themeRootAttrs, readingMinutes, clipWords, HOME_BLOCKS } from '../../src/utils/themeOptions';

describe('themeOf', () => {
  it('gives every field its default when nothing is saved', () => {
    const th = themeOf({});
    for (const f of THEME_FIELDS) expect(th[f.key]).toBe(f.def);
    expect(th.homeOrder).toEqual(HOME_BLOCKS.map((b) => b.id));
    expect(Object.values(th.homeOn).every(Boolean)).toBe(true);
    expect(th.homeTitle.videos).toBe('वीडियो');
  });

  it('clamps numbers, rejects unknown choices and wrong types', () => {
    const th = themeOf({ themeOptions: { sliderCount: 99, briefCount: '7', relatedCount: -3, tickerSpeed: 'warp', showDate: 'no', sideLatestTitle: '   ', pageWidth: '1360' } });
    expect(th.sliderCount).toBe(8);
    expect(th.briefCount).toBe(7);
    expect(th.relatedCount).toBe(0);
    expect(th.tickerSpeed).toBe('normal');
    expect(th.showDate).toBe(true);
    expect(th.sideLatestTitle).toBe('ताज़ा ख़बरें');
    expect(th.pageWidth).toBe('1360');
  });

  it('keeps the saved section order, drops unknown ids and appends missing ones', () => {
    const th = themeOf({ themeOptions: { homeOrder: ['photos', 'bogus', 'feed', 'photos'], homeOn: { shorts: false }, homeTitle: { photos: ' तस्वीरें ' } } });
    expect(th.homeOrder).toEqual(['photos', 'feed', 'states', 'categories', 'videos', 'shorts']);
    expect(th.homeOn.shorts).toBe(false);
    expect(th.homeOn.videos).toBe(true);
    expect(th.homeTitle.photos).toBe('तस्वीरें');
  });

  it('turns styling options into root attributes and CSS variables', () => {
    const { data, vars } = themeRootAttrs(themeOf({ themeOptions: { stickyNav: true, smartSticky: true, cardRatio: '4/3', bodySize: '20' } }));
    expect(data.kdSticky).toBe('smart');
    expect(vars['--kd-card-ratio']).toBe('4 / 3');
    expect(vars['--kd-fs-prose']).toBe('20px');
  });
});

describe('notices', () => {
  it('are all off by default and keep their values in range', () => {
    const th = themeOf({ themeOptions: { annText: '  लाइव  ', annColor: 'pink', popupScroll: 500, cookiePos: 'left' } });
    expect([th.annOn, th.cookieOn, th.maintOn]).toEqual([false, false, false]);
    expect(th.annText).toBe('लाइव');
    expect(th.annColor).toBe('brand');
    expect(th.popupScroll).toBe(90);
    expect(th.cookiePos).toBe('left');
  });
});

describe('text helpers', () => {
  it('reading time is at least a minute', () => {
    expect(readingMinutes('<p>एक दो</p>')).toBe(1);
    expect(readingMinutes('<p>' + 'शब्द '.repeat(1000) + '</p>')).toBe(5);
  });
  it('clipWords cuts long text only', () => {
    expect(clipWords('a b c', 5)).toBe('a b c');
    expect(clipWords('a b c d', 2)).toBe('a b…');
  });
});

describe('site extras (settings PR 2c)', () => {
  it('defaults keep today’s behaviour', () => {
    const th = themeOf({});
    expect([th.imgQuality, th.imgMaxWidth, th.wmOn, th.adLabel, th.adPara, th.adHideStaff, th.submitOn, th.contactForm]).toEqual(['0.82', '1600', false, 'विज्ञापन', 3, false, true, true]);
    expect(themeRootAttrs(th).data.kdSubmit).toBe('on');
  });
  it('clamps and falls back', () => {
    const th = themeOf({ themeOptions: { imgMaxWidth: '9999', adPara: 12, wmSize: 1, adLabel: '  ', submitOn: false } } as any);
    expect([th.imgMaxWidth, th.adPara, th.wmSize, th.adLabel]).toEqual(['1600', 6, 8, 'विज्ञापन']);
    expect(themeRootAttrs(th).data.kdSubmit).toBe('off');
  });
});

describe('article extras (settings PR 2d)', () => {
  it('defaults keep today’s behaviour', () => {
    const th = themeOf({});
    expect([th.searchSuggest, th.linkUnderline, th.galleryZoom, th.videoAutoplay, th.videoFloat, th.shareFloat, th.sponsoredLabel]).toEqual([false, true, true, false, false, false, 'प्रायोजित']);
    expect(themeRootAttrs(th).data).toMatchObject({ kdLinks: 'on', kdSharefloat: 'off' });
  });
  it('root attributes follow the switches', () => {
    const th = themeOf({ themeOptions: { linkUnderline: false, shareFloat: true } } as any);
    expect(themeRootAttrs(th).data).toMatchObject({ kdLinks: 'off', kdSharefloat: 'on' });
  });
});

describe('typography options', () => {
  it('sets only the chosen sizes and fonts', () => {
    const { data, vars } = themeRootAttrs(themeOf({ themeOptions: { fsTitle: '36', fsCard: '99', fontHead: 'mukta' } }));
    expect(data.kdFs).toBe('fsTitle');
    expect(vars['--kd-fstitle']).toBe('36px');
    expect(vars['--kd-fscard']).toBe(''); // 99 is not offered: theme default
    expect(vars['--kd-font-head']).toContain('"Mukta"');
    expect(vars['--kd-font']).toBe('');
  });
});
