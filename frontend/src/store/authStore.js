import { create } from 'zustand';
import { setTokens, clearTokens, getAccessToken } from '../lib/auth';

/**
 * Auth store - Zustand.
 * Token disimpan di memory (lib/auth.js), bukan di store state,
 * untuk menghindari persistence ke devtools/localStorage.
 */
const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: true, isLoading: false }),

  login: (user, accessToken, refreshToken, rememberMe = false) => {
    setTokens(accessToken, refreshToken, rememberMe);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  logout: () => {
    clearTokens();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  setLoading: (isLoading) => set({ isLoading }),

  // Cek apakah sudah ada token di memory
  hasSession: () => !!getAccessToken(),
}));

export default useAuthStore;
