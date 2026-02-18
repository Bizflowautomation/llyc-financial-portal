// ============================================================
// Auth Service – Supabase Auth integration
// ============================================================
import { supabase } from '@/lib/supabase';
import type { User } from '@/types';

export interface AuthResult {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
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
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data.user || !data.session) {
      return { success: false, error: 'Login failed. Please try again.' };
    }

    // Fetch profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    const user = profile
      ? mapProfile(profile)
      : mapProfile({ id: data.user.id, email: data.user.email, full_name: data.user.email?.split('@')[0] }, data.user.email);

    return {
      success: true,
      user,
      token: data.session.access_token,
    };
  },

  /** Sign up with email + password */
  async signUp(email: string, password: string, fullName: string, company?: string): Promise<AuthResult> {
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
  },

  /** Sign out */
  async logout(): Promise<void> {
    await supabase.auth.signOut();
  },

  /** Get current session/user (for restoring on page load) */
  async getSession(): Promise<{ user: User; token: string } | null> {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session?.user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    const user = profile
      ? mapProfile(profile)
      : mapProfile({ id: session.user.id, email: session.user.email }, session.user.email);

    return { user, token: session.access_token };
  },

  /** Get user profile */
  async getProfile(): Promise<User | null> {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();

    return profile ? mapProfile(profile) : null;
  },

  /** Update user profile */
  async updateProfile(updates: { full_name?: string; company?: string; avatar_url?: string }): Promise<User | null> {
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
