/**
 * Firebase Web SDK (v10 Modular) Configuration & Initialization
 *
 * Replace the placeholder values below with your Firebase project config from:
 * Firebase Console -> Project Settings -> Your Apps -> Web App.
 *
 * Note: Firebase Web API keys identify your Firebase project for Auth/Firestore client SDKs;
 * they are NOT AI secrets. Never place GEMINI_API_KEY or server secrets here.
 */

const runtimeConfig = typeof globalThis !== 'undefined' ? globalThis.__MELVO_FIREBASE_CONFIG__ : null;

export const firebaseConfig = {
  apiKey: runtimeConfig?.apiKey || 'YOUR_FIREBASE_API_KEY',
  authDomain: runtimeConfig?.authDomain || 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: runtimeConfig?.projectId || 'YOUR_PROJECT_ID',
  storageBucket: runtimeConfig?.storageBucket || 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: runtimeConfig?.messagingSenderId || 'YOUR_MESSAGING_SENDER_ID',
  appId: runtimeConfig?.appId || 'YOUR_APP_ID'
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith('YOUR_') &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.startsWith('YOUR_')
  );
}

let cachedServices = null;

/**
 * Lazily loads Firebase Auth, Firestore, and Storage only when Firebase is configured.
 * Returns null when running in unconfigured local/demo mode.
 */
export async function getFirebaseServices() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (cachedServices) {
    return cachedServices;
  }

  const [
    { initializeApp, getApps },
    { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile },
    { getFirestore, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, collection, query, where, orderBy, limit, getDocs, serverTimestamp },
    { getStorage, ref, getDownloadURL }
  ] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js'),
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js')
  ]);

  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app);

  cachedServices = {
    app,
    auth,
    db,
    storage,
    authApi: {
      onAuthStateChanged,
      signInWithEmailAndPassword,
      createUserWithEmailAndPassword,
      signOut,
      updateProfile
    },
    firestoreApi: {
      doc,
      getDoc,
      setDoc,
      addDoc,
      updateDoc,
      deleteDoc,
      collection,
      query,
      where,
      orderBy,
      limit,
      getDocs,
      serverTimestamp
    },
    storageApi: {
      ref,
      getDownloadURL
    }
  };

  return cachedServices;
}
