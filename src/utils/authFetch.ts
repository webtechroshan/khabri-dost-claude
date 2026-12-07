/**
 * Set while someone is signed in on this browser, so readers who never signed in skip the Firebase
 * download (AuthContext starts Firebase Auth only when this is set or someone presses sign-in).
 */
const SIGNED_IN_KEY = 'kd_signed_in';
export const hasSignedIn = () => {
  try {
    return localStorage.getItem(SIGNED_IN_KEY) === '1';
  } catch {
    return false;
  }
};
export const markSignedIn = (on: boolean) => {
  try {
    if (on) localStorage.setItem(SIGNED_IN_KEY, '1');
    else localStorage.removeItem(SIGNED_IN_KEY);
  } catch {}
};

/**
 * `fetch` for newsroom API routes: adds the signed-in user's Firebase ID token so the server
 * can check their role. Without a signed-in user the request is sent without a token (and the
 * server answers 401).
 */
export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const user = hasSignedIn() ? (await import('../firebase')).auth.currentUser : null;
  if (user) headers.set('Authorization', `Bearer ${await user.getIdToken()}`);
  return fetch(input, { ...init, headers });
}
