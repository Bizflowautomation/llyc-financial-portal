import { mockUser, mockSettings } from '@/data/mock';
import type { User, UserSettings } from '@/types';

export const authService = {
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    await new Promise((r) => setTimeout(r, 1000));
    if (email === 'client@llyc.net' && password === 'Portal2026!') {
      return { user: mockUser, token: 'mock-jwt-' + Date.now() };
    }
    throw new Error('Invalid credentials');
  },

  async getProfile(): Promise<User> {
    await new Promise((r) => setTimeout(r, 200));
    return mockUser;
  },

  async getSettings(): Promise<UserSettings> {
    await new Promise((r) => setTimeout(r, 200));
    return { ...mockSettings };
  },

  async updateSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    await new Promise((r) => setTimeout(r, 400));
    Object.assign(mockSettings, settings);
    return { ...mockSettings };
  },
};
