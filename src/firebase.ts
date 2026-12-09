import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, connectAuthEmulator, signInWithCredential } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, connectFirestoreEmulator } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Sign-in pages come through this site (server/authProxy.ts), so Google's popup shows this site's address.
// Local hosts keep the firebaseapp.com domain (no OAuth redirect URI is registered for them).
const host = typeof window !== 'undefined' ? window.location.host : '';
const ownAuthDomain = host && !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
const app = initializeApp(ownAuthDomain ? { ...firebaseConfig, authDomain: host } : firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); /* CRITICAL: The app will break without this line */
export const auth = getAuth(app);

/**
 * Local testing: VITE_FIRESTORE_EMULATOR=127.0.0.1:8085 points the app at the Firestore emulator,
 * so development and browser tests never read or write production data.
 */
const emulator = (import.meta as any).env?.VITE_FIRESTORE_EMULATOR as string | undefined;
if (emulator) {
  const [host, port] = emulator.split(':');
  connectFirestoreEmulator(db, host, Number(port) || 8085);
}

/**
 * App Check: Firestore then accepts writes (newsletter, contact, tips, view counts) only from this website.
 * Turns on when the owner adds a reCAPTCHA v3 site key as `recaptchaSiteKey` in firebase-applet-config.json;
 * enforcement is switched on in the Firebase console (App Check -> Firestore). Never in emulator runs.
 */
if (firebaseConfig.recaptchaSiteKey && !emulator) {
  initializeAppCheck(app, { provider: new ReCaptchaV3Provider(firebaseConfig.recaptchaSiteKey), isTokenAutoRefreshEnabled: true });
}

/**
 * Local testing only: VITE_AUTH_EMULATOR=127.0.0.1:9099 uses the Auth emulator; AuthContext then
 * exposes window.__kdTestSignIn(email), which calls testSignIn, so browser tests can sign in as a
 * newsroom member without Google. Never set in production builds.
 */
const authEmulator = (import.meta as any).env?.VITE_AUTH_EMULATOR as string | undefined;
if (authEmulator && typeof window !== 'undefined') connectAuthEmulator(auth, `http://${authEmulator}`, { disableWarnings: true });
export async function testSignIn(email: string, name = 'Test User') {
  if (!authEmulator) throw new Error('Test sign-in works only with the Auth emulator.');
  const cred = GoogleAuthProvider.credential(JSON.stringify({ sub: `test-${email}`, email, email_verified: true, name }));
  return signInWithCredential(auth, cred);
}
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/** Kept for compatibility; no longer reads a document on every visit (it cost one read per page view). */
export async function testConnection() {}
