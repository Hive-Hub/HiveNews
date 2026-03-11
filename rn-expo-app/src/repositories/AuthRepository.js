import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { GOOGLE_AUTH_CONFIG } from '../config/googleAuthConfig';

class AuthRepository {
  constructor() {
    this.googleSignin = null;
    this.localGoogleUser = null;

    try {
      // Keep native Google Sign-In for development builds while allowing Expo Go fallback.
      const nativeGoogleSignin = require('@react-native-google-signin/google-signin');
      this.googleSignin = nativeGoogleSignin?.GoogleSignin || null;
      this.googleSignin?.configure?.({
        webClientId: GOOGLE_AUTH_CONFIG.webClientId,
        offlineAccess: true,
        forceCodeForRefreshToken: false
      });
    } catch (_) {
      this.googleSignin = null;
    }
  }

  authStateChanges(callback) {
    if (!auth) {
      if (typeof callback === 'function') callback(this.localGoogleUser);
      return () => {};
    }
    return onAuthStateChanged(auth, callback);
  }

  get currentUser() {
    if (!auth) return this.localGoogleUser;
    return auth.currentUser;
  }

  buildLocalGoogleUser(userInfo = {}) {
    const profile = userInfo?.user || userInfo?.data?.user || {};
    return {
      uid: profile?.id || `google-${Date.now()}`,
      displayName: profile?.name || profile?.givenName || 'Google User',
      email: profile?.email || 'unknown@google.user',
      photoURL: profile?.photo || null,
      isGuest: false,
      isLocalGoogleSession: true
    };
  }

  async signInWithGoogle() {
    if (!this.googleSignin) {
      throw new Error('Google Sign-In module unavailable. Reinstall app from latest APK build.');
    }

    try {
      await this.googleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const userInfo = await this.googleSignin.signIn();
      const idToken = userInfo?.idToken || userInfo?.data?.idToken;

      if (!idToken) return null;

      // Try Firebase credential sign-in first when Firebase auth is available.
      if (auth) {
        try {
          const tokens = await this.googleSignin.getTokens();
          const credential = GoogleAuthProvider.credential(idToken, tokens?.accessToken || null);
          const result = await signInWithCredential(auth, credential);
          this.localGoogleUser = null;
          return result;
        } catch (firebaseAuthError) {
          // Fall back to a local Google user session so login still works.
          const localUser = this.buildLocalGoogleUser(userInfo);
          this.localGoogleUser = localUser;
          return { user: localUser, authFallbackError: firebaseAuthError?.message || null };
        }
      }

      const localUser = this.buildLocalGoogleUser(userInfo);
      this.localGoogleUser = localUser;
      return { user: localUser };
    } catch (error) {
      let errorDetails = error?.message || String(error);
      if (errorDetails.includes('DEVELOPER_ERROR')) {
        errorDetails =
          'DEVELOPER_ERROR: Your local SHA-1 does not match the one registered in Firebase.';
      }
      throw new Error(errorDetails);
    }
  }

  async signInAsGuest() {
    return {
      user: {
        uid: `guest-${Date.now()}`,
        displayName: 'Guest User',
        email: 'guest@hivenews.local',
        photoURL: null,
        isGuest: true
      }
    };
  }

  async signOut() {
    if (this.googleSignin?.signOut) {
      await this.googleSignin.signOut();
    }
    this.localGoogleUser = null;
    if (auth) {
      await firebaseSignOut(auth);
    }
  }
}

export const authRepository = new AuthRepository();
