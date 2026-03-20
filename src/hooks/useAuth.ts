import { useState, useCallback } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import {
  signInWithEmail,
  signInWithGoogle,
  registerWithEmail,
  signOut,
} from '../services/firebase/auth';

export function useAuth() {
  const { user, isLoading, isInitialized, setUser, setLoading } =
    useAuthStore();
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        setError(null);
        setLoading(true);
        const authUser = await signInWithEmail(email, password);
        setUser(authUser);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Login failed';
        setError(message);
        setLoading(false);
        throw err;
      }
    },
    [setUser, setLoading],
  );

  const loginWithGoogle = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const authUser = await signInWithGoogle();
      setUser(authUser);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Google login failed';
      setError(message);
      setLoading(false);
      throw err;
    }
  }, [setUser, setLoading]);

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      try {
        setError(null);
        setLoading(true);
        const authUser = await registerWithEmail(email, password, name);
        setUser(authUser);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Registration failed';
        setError(message);
        setLoading(false);
        throw err;
      }
    },
    [setUser, setLoading],
  );

  const logout = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      await signOut();
      setUser(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Logout failed';
      setError(message);
      setLoading(false);
      throw err;
    }
  }, [setUser, setLoading]);

  return {
    user,
    isLoading,
    isInitialized,
    login,
    loginWithGoogle,
    register,
    logout,
    error,
  };
}
