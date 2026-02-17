// ============================================================
// Auth Store – Zustand
// ============================================================
import { create } from 'zustand';
import type { AuthState } from '@/types';
import { mockUser } from '@/data/mock';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    // Simulated API call
    await new Promise((r) => setTimeout(r, 1200));
    if (email === 'client@llyc.net' && password === 'Portal2026!') {
      const token = 'mock-jwt-' + Date.now();
      set({ user: mockUser, token, isAuthenticated: true, isLoading: false });
      localStorage.setItem('llyc_token', token);
    } else {
      set({ error: 'Invalid email or password. Please try again.', isLoading: false });
    }
  },

  logout: () => {
    set({ user: null, token: null, isAuthenticated: false });
    localStorage.removeItem('llyc_token');
  },

  clearError: () => set({ error: null }),
}));
