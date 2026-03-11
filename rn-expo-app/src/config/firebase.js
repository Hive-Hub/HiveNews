import { Platform } from 'react-native';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { inMemoryPersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBDUTX5XtAj3y0ttExcdlmITpKEaRwROZc',
  authDomain: 'admin-3381b.firebaseapp.com',
  projectId: 'admin-3381b',
  storageBucket: 'admin-3381b.firebasestorage.app',
  messagingSenderId: '702093307116',
  appId: '1:702093307116:android:b0b4133145fcdd1cda89c9'
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

let auth;
if (Platform.OS === 'web') {
  auth = null;
} else {
  try {
    auth = initializeAuth(app, {
      // Installed firebase package does not export auth/react-native entrypoint.
      // Use in-memory persistence so auth is registered correctly in Expo Go.
      persistence: inMemoryPersistence
    });
  } catch (_) {
    // If native auth registration fails, keep app running in guest/local mode.
    auth = null;
  }
}

export { app, auth, db };
