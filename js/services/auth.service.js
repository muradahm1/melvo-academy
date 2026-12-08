import { APP_CONFIG } from '../config/app-config.js';
import { getFirebaseServices, isFirebaseConfigured } from '../config/firebase.js';
import { readJson, writeJson, removeKey } from '../utils/storage.js';
import { getLanguage } from '../utils/i18n.js';

const DEMO_USER = {
  uid: 'demo-student-a1',
  displayName: 'Bona (Demo)',
  email: 'demo@melvo.academy',
  level: APP_CONFIG.defaultLevel,
  nativeLanguage: 'om',
  isDemo: true
};

/**
 * Returns the active user session (Firebase Auth user OR Demo Mode user), or null.
 */
export async function getCurrentUser() {
  const demo = readJson(APP_CONFIG.storageKeys.demoSession, null);
  if (demo && demo.isDemo) {
    return demo;
  }

  const fb = await getFirebaseServices();
  if (!fb) {
    return null;
  }

  const user = await new Promise((resolve) => {
    const unsub = fb.authApi.onAuthStateChanged(fb.auth, (firebaseUser) => {
      unsub();
      resolve(firebaseUser);
    });
  });

  if (!user) return null;

  return {
    uid: user.uid,
    displayName: user.displayName || user.email?.split('@')[0] || 'Student',
    email: user.email,
    level: APP_CONFIG.defaultLevel,
    nativeLanguage: 'om',
    isDemo: false
  };
}

/**
 * Protects student-only pages. Redirects to login.html if no active session exists.
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user && typeof window !== 'undefined') {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.replace(`login.html?next=${next}`);
    return null;
  }
  return user;
}

export function enterDemoMode(customName = '') {
  const session = {
    ...DEMO_USER,
    displayName: customName.trim() || DEMO_USER.displayName,
    startedAt: new Date().toISOString()
  };
  writeJson(APP_CONFIG.storageKeys.demoSession, session);
  return session;
}

export async function loginWithEmail(email, password) {
  const lang = getLanguage();
  if (!email || !password) {
    throw new Error(lang === 'om' ? 'Maaloo imeelii fi jecha iccitii galchi.' : 'Please enter both email and password.');
  }

  const fb = await getFirebaseServices();
  if (!fb) {
    throw new Error(
      lang === 'om'
        ? 'Firebase ammayyuu hin qindoofne. Taphachuuf "Demo Mode" fayyadami yookaan js/config/firebase.js qindeessi.'
        : 'Firebase is not configured yet. Use Demo Mode to explore, or add your Firebase config in js/config/firebase.js.'
    );
  }

  try {
    const cred = await fb.authApi.signInWithEmailAndPassword(fb.auth, email.trim(), password);
    removeKey(APP_CONFIG.storageKeys.demoSession);
    return {
      uid: cred.user.uid,
      displayName: cred.user.displayName || cred.user.email.split('@')[0],
      email: cred.user.email,
      level: APP_CONFIG.defaultLevel,
      isDemo: false
    };
  } catch (err) {
    throw new Error(mapAuthError(err.code, lang));
  }
}

export async function registerWithEmail({ fullName, email, password }) {
  const lang = getLanguage();
  if (!fullName || fullName.trim().length < 2) {
    throw new Error(lang === 'om' ? 'Maaloo maqaa guutuu kee galchi.' : 'Please enter your full name.');
  }
  if (!email || !email.includes('@')) {
    throw new Error(lang === 'om' ? 'Maaloo imeelii sirrii galchi.' : 'Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error(lang === 'om' ? 'Jechi iccitii yoo xiqqaate qubee 6 qabaachuu qaba.' : 'Password must be at least 6 characters.');
  }

  const fb = await getFirebaseServices();
  if (!fb) {
    throw new Error(
      lang === 'om'
        ? 'Firebase ammayyuu hin qindoofne. Battalumatti yaaluuf Demo Mode fayyadami.'
        : 'Firebase is not configured yet. Please use Demo Mode to try the platform immediately.'
    );
  }

  try {
    const cred = await fb.authApi.createUserWithEmailAndPassword(fb.auth, email.trim(), password);
    await fb.authApi.updateProfile(cred.user, { displayName: fullName.trim() });

    const { doc, setDoc, serverTimestamp } = fb.firestoreApi;
    await setDoc(doc(fb.db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      displayName: fullName.trim(),
      email: email.trim().toLowerCase(),
      nativeLanguage: 'om',
      targetLanguage: 'en',
      level: APP_CONFIG.defaultLevel,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    removeKey(APP_CONFIG.storageKeys.demoSession);
    return {
      uid: cred.user.uid,
      displayName: fullName.trim(),
      email: cred.user.email,
      level: APP_CONFIG.defaultLevel,
      isDemo: false
    };
  } catch (err) {
    throw new Error(mapAuthError(err.code, lang));
  }
}

export async function logoutUser() {
  removeKey(APP_CONFIG.storageKeys.demoSession);
  const fb = await getFirebaseServices();
  if (fb && fb.auth.currentUser) {
    await fb.authApi.signOut(fb.auth);
  }
}

export async function getFirebaseIdToken() {
  const fb = await getFirebaseServices();
  if (!fb || !fb.auth.currentUser) return null;
  try {
    return await fb.auth.currentUser.getIdToken();
  } catch {
    return null;
  }
}

export function isFirebaseReady() {
  return isFirebaseConfigured();
}

function mapAuthError(code, lang) {
  const omMap = {
    'auth/email-already-in-use': 'Imeeliin kun duraan galmaa\'eera.',
    'auth/invalid-email': 'Imeeliin sirrii miti.',
    'auth/weak-password': 'Jechi iccitii laafaadha (qubee 6 fi isaa ol).',
    'auth/invalid-credential': 'Imeeliin yookaan jechi iccitii sirrii miti.',
    'auth/user-not-found': 'Akkaawuntiin imeelii kanaan hin argamne.',
    'auth/wrong-password': 'Jechi iccitii sirrii miti.',
    'auth/too-many-requests': 'Yaalii baay\'ee gooteerta. Turtii xiqqoo booda irra deebi\'i.'
  };
  const enMap = {
    'auth/email-already-in-use': 'This email is already registered.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Password should be at least 6 characters.',
    'auth/invalid-credential': 'Incorrect email or password.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.'
  };
  const table = lang === 'om' ? omMap : enMap;
  return table[code] || (lang === 'om' ? 'Dogoggorri uumameera. Irra deebi\'ii yaali.' : 'Authentication failed. Please try again.');
}
