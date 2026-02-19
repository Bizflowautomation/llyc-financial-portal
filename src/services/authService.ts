// ============================================================
// Auth Service – Supabase Auth + Demo mode bypass
// ============================================================
import { supabase } from '@/lib/supabase';
import type { User } from '@/types';

export interface AuthResult {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}

// ── Demo credentials ──
const DEMO_EMAIL = 'client@llyc.net';
const DEMO_PASSWORD = 'Portal2026!';
const DEMO_USER: User = {
  id: 'demo-user-001',
  email: DEMO_EMAIL,
  name: 'Sarah Mitchell',
  role: 'admin',
  avatar: undefined,
  company: 'LLYC Partners',
  lastLogin: new Date().toISOString(),
};
const DEMO_TOKEN = 'demo-session-token';
const DEMO_SESSION_KEY = 'llyc_demo_session';

function isDemoSession(): boolean {
  try {
    return localStorage.getItem(DEMO_SESSION_KEY) === 'active';
  } catch {
    return false;
  }
}

function setDemoSession(active: boolean) {
  try {
    if (active) {
      localStorage.setItem(DEMO_SESSION_KEY, 'active');
    } else {
      localStorage.removeItem(DEMO_SESSION_KEY);
    }
  } catch {
    // localStorage not available
  }
}

// Map Supabase profile to our User type
function mapProfile(profile: any, email?: string): User {
  return {
    id: profile.id,
    email: profile.email || email || '',
    name: profile.full_name || '',
    role: profile.role || 'viewer',
    avatar: profile.avatar_url || undefined,
    company: profile.company || 'LLYC Partners',
    lastLogin: new Date().toISOString(),
  };
}

export const authService = {
  /** Sign in with email + password */
  async login(email: string, password: string): Promise<AuthResult> {
    // ── Demo mode bypass ──
    if (email.toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      setDemoSession(true);
      return {
        success: true,
        user: { ...DEMO_USER, lastLogin: new Date().toISOString() },
        token: DEMO_TOKEN,
      };
    }

    // ── Real Supabase auth ──
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        return { success: false, error: error.message };
      }

      if (!data.user || !data.session) {
        return { success: false, error: 'Login failed. Please try again.' };
      }

      // Fetch profile (gracefully handle missing profiles table)
      let profile: any = null;
      try {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();
        profile = profileData;
      } catch {
        // profiles table may not exist yet
      }

      const user = profile
        ? mapProfile(profile)
        : mapProfile({ id: data.user.id, email: data.user.email, full_name: data.user.email?.split('@')[0] }, data.user.email);

      return {
        success: true,
        user,
        token: data.session.access_token,
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed. Please check your credentials.' };
    }
  },

  /** Sign up with email + password */
  async signUp(email: string, password: string, fullName: string, company?: string): Promise<AuthResult> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            company: company || 'LLYC Partners',
            role: 'viewer',
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (!data.user) {
        return { success: false, error: 'Signup failed. Please try again.' };
      }

      // If email confirmation is required
      if (!data.session) {
        return { success: true, error: 'Please check your email to confirm your account.' };
      }

      const user: User = {
        id: data.user.id,
        email: data.user.email || email,
        name: fullName,
        role: 'viewer',
        company: company || 'LLYC Partners',
      };

      return {
        success: true,
        user,
        token: data.session.access_token,
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'Signup failed.' };
    }
  },

  /** Sign out */
  async logout(): Promise<void> {
    setDemoSession(false);
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore errors during signout
    }
  },

  /** Get current session/user (for restoring on page load) */
  async getSession(): Promise<{ user: User; token: string } | null> {
    // ── Check for demo session first ──
    if (isDemoSession()) {
      return {
        user: { ...DEMO_USER, lastLogin: new Date().toISOString() },
        token: DEMO_TOKEN,
      };
    }

    // ── Real Supabase session ──
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) return null;

      // Fetch profile (gracefully handle missing profiles table)
      let profile: any = null;
      try {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        profile = profileData;
      } catch {
        // profiles table may not exist yet
      }

      const user = profile
        ? mapProfile(profile)
        : mapProfile({ id: session.user.id, email: session.user.email }, session.user.email);

      return { user, token: session.access_token };
    } catch {
      return null;
    }
  },

  /** Get user profile */
  async getProfile(): Promise<User | null> {
    if (isDemoSession()) {
      return { ...DEMO_USER };
    }

    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return null;

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      return profile ? mapProfile(profile) : null;
    } catch {
      return null;
    }
  },

  /** Update user profile */
  async updateProfile(updates: { full_name?: string; company?: string; avatar_url?: string }): Promise<User | null> {
    if (isDemoSession()) {
      return { ...DEMO_USER, name: updates.full_name || DEMO_USER.name, company: updates.company || DEMO_USER.company };
    }

    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return null;

    const { data: profile, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', authUser.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return profile ? mapProfile(profile) : null;
  },

  /** Update password */
  async updatePassword(newPassword: string): Promise<{ success: boolean; error?: string }> {
    if (isDemoSession()) {
      return { success: false, error: 'Cannot change password in demo mode.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  /** Send password reset email */
  async resetPassword(email: string): Promise<{ success: boolean; error?: string }> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  /** Listen for auth state changes */
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },
};
