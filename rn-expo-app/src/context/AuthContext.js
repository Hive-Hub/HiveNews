import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { authRepository } from '../repositories/AuthRepository';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const isAuthInitializedRef = useRef(false);
  const authInitResolverRef = useRef(null);
  const authInitPromiseRef = useRef(
    new Promise((resolve) => {
      authInitResolverRef.current = resolve;
    })
  );

  useEffect(() => {
    const unsub = authRepository.authStateChanges((nextUser) => {
      setUser(nextUser);
      setIsAuthLoading(false);

      if (!isAuthInitializedRef.current) {
        isAuthInitializedRef.current = true;
        if (typeof authInitResolverRef.current === 'function') {
          authInitResolverRef.current();
        }
      }
    });

    return unsub;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    setIsLoginLoading(true);

    try {
      const credential = await authRepository.signInWithGoogle();
      if (!credential) {
        setAuthError('Google sign-in was cancelled.');
        return false;
      }

      if (credential?.user) {
        setUser(credential.user);
      }

      return true;
    } catch (error) {
      setAuthError(error?.message || 'Google sign-in failed');
      return false;
    } finally {
      setIsLoginLoading(false);
    }
  };

  const loginWithGoogle = signInWithGoogle;

  const signInAsGuest = async () => {
    setAuthError(null);
    setIsLoginLoading(true);

    try {
      const credential = await authRepository.signInAsGuest();
      if (!credential?.user) {
        setAuthError('Unable to continue as guest.');
        return false;
      }

      setUser(credential.user);
      return true;
    } catch (error) {
      setAuthError(error?.message || 'Guest login failed');
      return false;
    } finally {
      setIsLoginLoading(false);
    }
  };

  const waitForAuthInit = async () => {
    if (isAuthInitializedRef.current) return;
    await Promise.race([
      authInitPromiseRef.current,
      new Promise((resolve) => setTimeout(resolve, 5000))
    ]);
  };

  const logout = async () => {
    await authRepository.signOut();
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAuthLoading,
      isLoginLoading,
      authError,
      lastError: authError,
      signInWithGoogle,
      signInAsGuest,
      loginWithGoogle,
      waitForAuthInit,
      logout
    }),
    [user, isAuthLoading, isLoginLoading, authError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
