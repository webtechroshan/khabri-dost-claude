import { describe, it, expect } from 'vitest';
import { needsSetup, setupErrors, type SetupForm } from '../../src/utils/setup';

const form = (o: Partial<SetupForm> = {}): SetupForm => ({
  siteTitleHindi: 'नया समाचार',
  siteTitleEnglish: '',
  logoUrl: '',
  faviconUrl: '',
  primaryBrandColor: '#c81e1e',
  contactEmail: '',
  ...o,
});

describe('first-run setup', () => {
  it('asks when there are no settings, or no site name was ever saved', () => {
    expect(needsSetup(null)).toBe(true);
    expect(needsSetup({ themeOptions: {} })).toBe(true);
    expect(needsSetup({ headerFooter: { siteTitleHindi: '  ' } })).toBe(true);
    expect(needsSetup({ headerFooter: { siteTitleHindi: 'नाम' } })).toBe(false);
    expect(needsSetup({ headerFooter: { siteTitleEnglish: 'Name' } })).toBe(false);
    expect(needsSetup({ headerFooter: { siteTitle: 'पुराना' } })).toBe(false);
  });
  it('needs a name; colour and email must look right when given', () => {
    expect(setupErrors(form())).toEqual({});
    expect(setupErrors(form({ siteTitleHindi: ' ', siteTitleEnglish: 'Only English' }))).toEqual({});
    expect(Object.keys(setupErrors(form({ siteTitleHindi: '', siteTitleEnglish: '' })))).toEqual(['siteTitleHindi']);
    expect(Object.keys(setupErrors(form({ primaryBrandColor: 'red' })))).toEqual(['primaryBrandColor']);
    expect(Object.keys(setupErrors(form({ contactEmail: 'not-an-email' })))).toEqual(['contactEmail']);
    expect(setupErrors(form({ contactEmail: ' desk@example.com ' }))).toEqual({});
  });
});
