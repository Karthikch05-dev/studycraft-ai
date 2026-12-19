import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyA-6wm65YIu-EtRC5z1YJ65HT9D418j9lc',
  authDomain: 'studycraft-ai-3257a.firebaseapp.com',
  projectId: 'studycraft-ai-3257a',
  storageBucket: 'studycraft-ai-3257a.firebasestorage.app',
  messagingSenderId: '549698898950',
  appId: '1:549698898950:web:3d1699af5bbcd6e40b0787',
  measurementId: 'G-180LBNQQGL',
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

function ensureAuth(): Auth | null {
  if (auth) return auth;
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    return auth;
  } catch {
    return null;
  }
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  const instance = ensureAuth();
  if (!instance) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(instance, cb);
}

export async function signInGoogle(): Promise<User | null> {
  const instance = ensureAuth();
  if (!instance) throw new Error('Authentication unavailable.');
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(instance, provider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  const instance = ensureAuth();
  if (!instance) return;
  await signOut(instance);
}

export async function getIdTokenOrNull(user: User | null): Promise<string | null> {
  if (!user) return null;
  try {
    return await user.getIdToken();
  } catch {
    return null;
  }
}
