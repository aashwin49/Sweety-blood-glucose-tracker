import { useEffect, useState } from 'react';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAuthFailureHandler,
  setTokens,
} from '../api/client';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../api/authApi';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAuthFailureHandler(() => {
      setUser(null);
    });
    return () => setAuthFailureHandler(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function verifySession() {
      const hasToken = Boolean(getAccessToken() || getRefreshToken());
      if (!hasToken) {
        if (!cancelled) setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser();
        if (!cancelled) {
          setUser(data.user);
        }
      } catch {
        clearTokens();
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    verifySession();

    return () => {
      cancelled = true;
    };
  }, []);

  async function login(credentials) {
    const data = await loginUser(credentials);
    setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    return registerUser(payload);
  }

  async function logout() {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await logoutUser(refreshToken);
      }
    } catch {
      // Clear local session even if the server token already expired
    } finally {
      clearTokens();
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}