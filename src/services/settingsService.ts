// ============================================================
// Settings Service – Supabase integration
// ============================================================
import { supabase } from '@/lib/supabase';
import type { UserSettings } from '@/types';

function mapSettings(row: any): UserSettings {
  return {
    notifications: {
      invoiceUpdates: row.invoice_updates,
      paymentAlerts: row.payment_alerts,
      documentUploads: row.document_uploads,
      approvalRequests: row.approval_requests,
      systemUpdates: row.system_updates,
    },
    security: {
      twoFactorEnabled: row.two_factor_enabled,
    },
    aiAgent: {
      autoApproveThreshold: Number(row.auto_approve_threshold),
      autoCategorize: row.auto_categorize,
      duplicateDetection: row.duplicate_detection,
    },
  };
}

export const settingsService = {
  /** Get user settings */
  async get(): Promise<UserSettings> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error || !data) {
      // Return defaults
      return {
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
    }

    return mapSettings(data);
  },

  /** Update user settings */
  async update(settings: UserSettings): Promise<UserSettings> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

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

    if (error) throw new Error(error.message);
    return mapSettings(data);
  },
};
