import { create } from 'zustand';
import type { Profile, Notification } from '@/types';
import { authService } from '@/services/authService';

interface AuthState {
  user: Profile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: () => {
    const session = authService.getSession();
    if (session) {
      set({ user: session.user, token: session.token, isAuthenticated: true, isLoading: false });
    } else {
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    const res = await authService.login(email, password);
    if (res.success && res.user && res.token) {
      authService.saveSession(res.token, res.user);
      set({ user: res.user as Profile, token: res.token, isAuthenticated: true });
      return true;
    }
    return false;
  },

  logout: () => {
    authService.clearSession();
    set({ user: null, token: null, isAuthenticated: false });
  },
}));

// ── UI Store ──

interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  notifications: Notification[];
  notifOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebarCollapsed: () => void;
  setNotifications: (n: Notification[]) => void;
  toggleNotifPanel: () => void;
  closeNotifPanel: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  sidebarCollapsed: false,
  notifications: [],
  notifOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebarCollapsed: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setNotifications: (notifications) => set({ notifications }),
  toggleNotifPanel: () => set((s) => ({ notifOpen: !s.notifOpen })),
  closeNotifPanel: () => set({ notifOpen: false }),
}));
