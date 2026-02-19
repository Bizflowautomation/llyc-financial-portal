// ============================================================
// Settings Service – Supabase with demo fallback
// ============================================================
import { supabase } from '@/lib/supabase';
import type { UserSettings } from '@/types';

const DEFAULT_SETTINGS: UserSettings = {
  notifications: {
    invoiceUpdates: true,
    paymentAlerts: true,
    documentUploads: true,
    approvalRequests: true,
    systemUpdates: false,
  },
  security: { twoFactorEnabled: false },
  aiAgent: {
    autoApproveThreshold: 5000,
    autoCategorize: true,
    duplicateDetection: true,
  },
};

function mapSettings(row: any): UserSettings {
  return {
    notifications: {
      invoiceUpdates: row.invoice_updates ?? true,
      paymentAlerts: row.payment_alerts ?? true,
      documentUploads: row.document_uploads ?? true,
      approvalRequests: row.approval_requests ?? true,
      systemUpdates: row.system_updates ?? false,
    },
    security: {
      twoFactorEnabled: row.two_factor_enabled ?? false,
    },
    aiAgent: {
      autoApproveThreshold: Number(row.auto_approve_threshold) || 5000,
      autoCategorize: row.auto_categorize ?? true,
      duplicateDetection: row.duplicate_detection ?? true,
    },
  };
}

// In-memory settings for demo mode
let demoSettings: UserSettings | null = null;

export const settingsService = {
  /** Get user settings */
  async get(): Promise<UserSettings> {
    // Try Supabase first
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (!error && data) {
          return mapSettings(data);
        }
      }
    } catch {
      // Fall through to demo
    }

    // Demo fallback
    return demoSettings || { ...DEFAULT_SETTINGS };
  },

  /** Update user settings */
  async update(settings: UserSettings): Promise<UserSettings> {
    // Try Supabase first
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const row = {
          invoice_updates: settings.notifications.invoiceUpdates,
          payment_alerts: settings.notifications.paymentAlerts,
          document_uploads: settings.notifications.documentUploads,
          approval_requests: settings.notifications.approvalRequests,
          system_updates: settings.notifications.systemUpdates,
          two_factor_enabled: settings.security.twoFactorEnabled,
          auto_approve_threshold: settings.aiAgent.autoApproveThreshold,
          auto_categorize: settings.aiAgent.autoCategorize,
          duplicate_detection: settings.aiAgent.duplicateDetection,
        };

        const { data, error } = await supabase
          .from('user_settings')
          .upsert({ user_id: user.id, ...row })
          .select()
          .single();

        if (!error && data) {
          return mapSettings(data);
        }
      }
    } catch {
      // Fall through to demo
    }

    // Demo mode: save in memory
    demoSettings = { ...settings };
    return demoSettings;
  },
};
