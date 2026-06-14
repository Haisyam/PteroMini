import { useCallback, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import * as authService from '../services/authService';
import { getRefreshToken } from '../lib/auth';

/**
 * Hook auth - login, logout, check session.
 */
export function useAuth() {
  const { user, isAuthenticated, isLoading, login, logout, setUser, setLoading } = useAuthStore();

  // Cek session saat app pertama load
  const checkSession = useCallback(async () => {
    try {
      setLoading(true);
      const res = await authService.getMe();
      if (res.success) {
        setUser(res.data);
      } else {
        logout();
      }
    } catch {
      logout();
    }
  }, [setUser, logout, setLoading]);

  const handleLogin = useCallback(async (email, password, rememberMe) => {
    const res = await authService.login(email, password);
    if (res.success) {
      login(res.data.user, res.data.accessToken, res.data.refreshToken, rememberMe);
    }
    return res;
  }, [login]);

  const handleLogout = useCallback(async () => {
    try {
      const refresh = getRefreshToken();
      await authService.logout(refresh);
    } catch {
      // Ignore errors during logout
    } finally {
      logout();
    }
  }, [logout]);

  return {
    user,
    isAuthenticated,
    isLoading,
    login: handleLogin,
    logout: handleLogout,
    checkSession,
  };
}
