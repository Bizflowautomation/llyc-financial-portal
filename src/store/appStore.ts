// ============================================================
// App Store – sidebar state, notifications, etc.
// ============================================================
import { create } from 'zustand';
import type { Notification } from '@/types';
import { mockNotifications } from '@/data/mock';

interface AppState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  notifications: Notification[];
  toggleSidebar: () => void;
  toggleSidebarCollapse: () => void;
  setSidebarOpen: (v: boolean) => void;
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: false,
  sidebarCollapsed: false,
  notifications: mockNotifications,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleSidebarCollapse: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarOpen: (v) => set({ sidebarOpen: v }),

  markNotificationRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),

  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),
}));
