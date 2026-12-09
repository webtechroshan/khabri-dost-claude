import { describe, expect, it } from 'vitest';
import { authProxyTarget } from '../../server/authProxy';

describe('authProxyTarget', () => {
  it('forwards only Firebase sign-in helper paths to the project domain', () => {
    expect(authProxyTarget('/__/auth/handler', 'p1')).toBe('https://p1.firebaseapp.com/__/auth/handler');
    expect(authProxyTarget('/__/auth/iframe.js', 'p1')).toBe('https://p1.firebaseapp.com/__/auth/iframe.js');
    expect(authProxyTarget('/__/firebase/init.json', 'p1')).toBe('https://p1.firebaseapp.com/__/firebase/init.json');
  });
  it('refuses anything else, and works only with a project id', () => {
    for (const p of ['/__/auth/../../etc', '/__/other', '/__/auth/handler/x', '/__/firebase/init.js']) expect(authProxyTarget(p, 'p1')).toBeNull();
    expect(authProxyTarget('/__/auth/handler', '')).toBeNull();
  });
});
