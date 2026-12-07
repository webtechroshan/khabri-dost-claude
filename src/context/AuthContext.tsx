import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { hasSignedIn, markSignedIn } from '../utils/authFetch';
import { UserProfile, EditorialUser, StaffRole } from '../types/news';
import { OWNER_EMAILS, ROLE_LABELS, isOwnerEmail, roleAllows, staffDocId } from '../utils/roles';

export { ROLE_LABELS };

/** First owner address, shown in help text. */
export const ADMIN_EMAIL = OWNER_EMAILS[0];

export const isPlatformAdminEmail = isOwnerEmail;

/**
 * The signed-in newsroom member. It is always derived from a verified Google account plus the
 * `staff/{email}` record an administrator created; nothing is trusted from localStorage.
 */
export interface StaffAuthSession {
  email: string;
  name: string;
  role: StaffRole;
  photoURL?: string;
  loginMethod: 'google';
  loggedAt: string;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  staffSession: StaffAuthSession | null;
  /** Any newsroom role (reporter and above). */
  isStaff: boolean;
  /** Editors and administrators: may edit any article and publish. */
  isEditor: boolean;
  /** Administrators: users, ads, settings. */
  isAdmin: boolean;
  /** Kept for older components: same as isStaff. */
  isReporter: boolean;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  loginAsStaffWithGoogle: () => Promise<{ success: boolean; error?: string; staff?: StaffAuthSession }>;
  logoutStaff: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  staffSession: null,
  isStaff: false,
  isEditor: false,
  isAdmin: false,
  isReporter: false,
  loading: true,
  signInWithGoogle: async () => {},
  loginAsStaffWithGoogle: async () => ({ success: false }),
  logoutStaff: async () => {},
  logout: async () => {},
});

const STAFF_COLLECTION = 'staff';

/**
 * Firebase Auth and Firestore, loaded only for people who sign in (readers never download them).
 * shortcut: a member signed in before this change has no sign-in mark and signs in once more.
 */
let kitPromise: Promise<{
  fa: typeof import('firebase/auth');
  fs: typeof import('firebase/firestore');
  fb: typeof import('../firebase');
}> | null = null;
const loadKit = () =>
  (kitPromise ||= Promise.all([import('firebase/auth'), import('firebase/firestore'), import('../firebase')]).then(([fa, fs, fb]) => ({
    fa,
    fs,
    fb,
  })));
const START_EVENT = 'kd-auth-start';
/** Load the sign-in code ahead of a click (the login dialog calls this when it opens). */
export const prepareSignIn = () => {
  loadKit().catch(() => {});
};

// Browser tests (Auth emulator only): sign in as a seeded member without Google.
if ((import.meta as any).env?.VITE_AUTH_EMULATOR && typeof window !== 'undefined') {
  (window as any).__kdTestSignIn = async (email: string, name?: string) => {
    const { fb } = await loadKit();
    const cred = await fb.testSignIn(email, name);
    markSignedIn(true);
    window.dispatchEvent(new Event(START_EVENT));
    return cred;
  };
}

function sessionFor(user: User, record: EditorialUser | null): StaffAuthSession | null {
  if (!user.email || !user.emailVerified) return null;
  if (isOwnerEmail(user.email)) {
    return {
      email: user.email,
      name: user.displayName || record?.name || 'Administrator',
      role: 'super_admin',
      photoURL: user.photoURL || undefined,
      loginMethod: 'google',
      loggedAt: new Date().toISOString(),
    };
  }
  if (!record || record.status !== 'active' || !roleAllows(record.role, 'staff')) return null;
  return {
    email: user.email,
    name: record.name || user.displayName || user.email,
    role: record.role,
    photoURL: user.photoURL || record.photoURL || undefined,
    loginMethod: 'google',
    loggedAt: new Date().toISOString(),
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [staffRecord, setStaffRecord] = useState<EditorialUser | null>(null);
  /** Email whose staff record has been loaded (prevents a stale 'loaded' flag right after sign-in). */
  const [staffLoadedFor, setStaffLoadedFor] = useState<string | null>(null);
  /** Firebase Auth runs only after a sign-in on this browser (or once someone presses sign-in). */
  const [started, setStarted] = useState(hasSignedIn);
  const [authLoaded, setAuthLoaded] = useState(false);

  useEffect(() => {
    const start = () => setStarted(true);
    window.addEventListener(START_EVENT, start);
    return () => window.removeEventListener(START_EVENT, start);
  }, []);

  useEffect(() => {
    // Older versions kept staff sessions and lists in the browser. They are no longer trusted.
    try {
      localStorage.removeItem('kd_staff_session');
      localStorage.removeItem('kd_editorial_users');
    } catch {}
  }, []);

  useEffect(() => {
    if (!started) return;
    let stop = () => {};
    let dead = false;
    loadKit().then(({ fa, fs, fb }) => {
      if (dead) return;
      const { doc, getDoc, setDoc } = fs;
      stop = fa.onAuthStateChanged(fb.auth, async (currentUser) => {
        setUser(currentUser);
        setAuthLoaded(true);
        if (!currentUser) {
          markSignedIn(false);
          setUserProfile(null);
          return;
        }
        // Reader profile (role is never set from the browser).
        try {
          const ref = doc(fb.db, 'users', currentUser.uid);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            setUserProfile(snap.data() as UserProfile);
          } else {
            const profile: UserProfile = {
              uid: currentUser.uid,
              name: currentUser.displayName || 'पाठक',
              email: currentUser.email || '',
              photoURL: currentUser.photoURL || '',
              role: 'reader',
              createdAt: new Date().toISOString(),
            };
            await setDoc(ref, profile);
            setUserProfile(profile);
          }
        } catch {
          setUserProfile(null);
        }
      });
    });
    return () => {
      dead = true;
      stop();
    };
  }, [started]);

  // Live staff record: role changes and suspensions take effect immediately.
  useEffect(() => {
    if (!user?.email) {
      setStaffRecord(null);
      setStaffLoadedFor(null);
      return;
    }
    const email = user.email;
    let stop = () => {};
    let dead = false;
    loadKit().then(({ fs, fb }) => {
      if (dead) return;
      stop = fs.onSnapshot(
        fs.doc(fb.db, STAFF_COLLECTION, staffDocId(email)),
        (snap) => {
          setStaffRecord(snap.exists() ? ({ ...(snap.data() as EditorialUser), id: snap.id }) : null);
          setStaffLoadedFor(email);
        },
        () => {
          setStaffRecord(null);
          setStaffLoadedFor(email);
        }
      );
    });
    return () => {
      dead = true;
      stop();
    };
  }, [user?.email]);

  /** Load Firebase, start listening and open the Google popup. */
  const popup = async () => {
    const kit = await loadKit();
    setStarted(true);
    const result = await kit.fa.signInWithPopup(kit.fb.auth, kit.fb.googleProvider);
    markSignedIn(true);
    return { kit, result };
  };

  const staffSession = user && staffLoadedFor === user.email ? sessionFor(user, staffRecord) : null;
  const role = staffSession?.role;
  const isStaff = !!staffSession;
  const isEditor = isStaff && roleAllows(role, 'editor');
  const isAdmin = isStaff && roleAllows(role, 'admin');

  const signInWithGoogle = async () => {
    try {
      await popup();
    } catch (error: any) {
      if (error?.code !== 'auth/popup-closed-by-user') {
        console.warn('Google sign-in failed:', error?.code || error);
      }
    }
  };

  const loginAsStaffWithGoogle = async (): Promise<{ success: boolean; error?: string; staff?: StaffAuthSession }> => {
    try {
      const { kit, result } = await popup();
      const { doc, getDoc } = kit.fs;
      const db = kit.fb.db;
      const signOut = async () => {
        markSignedIn(false);
        await kit.fa.signOut(kit.fb.auth);
      };
      const email = result.user.email;
      if (!email) {
        await signOut();
        return { success: false, error: 'This Google account has no email address.' };
      }
      let record: EditorialUser | null = null;
      if (!isOwnerEmail(email)) {
        try {
          const snap = await getDoc(doc(db, STAFF_COLLECTION, staffDocId(email)));
          record = snap.exists() ? (snap.data() as EditorialUser) : null;
        } catch {
          record = null;
        }
      }
      const session = sessionFor(result.user, record);
      if (!session) {
        await signOut();
        return {
          success: false,
          error: `${email} is not an active newsroom member. Ask an administrator to invite this address in Users & roles.`,
        };
      }
      return { success: true, staff: session };
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') return { success: false, error: 'The sign-in window was closed.' };
      return { success: false, error: 'Google sign-in failed. Please try again.' };
    }
  };

  const logout = async () => {
    markSignedIn(false);
    try {
      if (kitPromise) {
        const { fa, fb } = await kitPromise;
        await fa.signOut(fb.auth);
      }
    } catch (error) {
      console.warn('Sign-out failed:', error);
    }
    setUser(null);
    setUserProfile(null);
    setStaffRecord(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        staffSession,
        isStaff,
        isEditor,
        isAdmin,
        isReporter: isStaff,
        loading: (started && !authLoaded) || (!!user && staffLoadedFor !== user.email),
        signInWithGoogle,
        loginAsStaffWithGoogle,
        logoutStaff: logout,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
