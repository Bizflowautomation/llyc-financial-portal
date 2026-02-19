// ============================================================
// Notification Service – Supabase with demo fallback
// ============================================================
import { supabase } from '@/lib/supabase';
import type { Notification } from '@/types';

function mapNotification(row: any): Notification {
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    type: row.type,
    read: row.read,
    createdAt: row.created_at || row.createdAt,
    link: row.link || undefined,
  };
}

// ── Demo Notifications ──
function getDemoNotifications(): Notification[] {
  const now = Date.now();
  return [
    { id: 'n-001', title: 'Invoice Overdue', message: 'INV-2026-005 from CloudNet Services is 50 days overdue ($18,200)', type: 'warning', read: false, createdAt: new Date(now - 1800000).toISOString(), link: '/invoices/demo-inv-005' },
    { id: 'n-002', title: 'New Invoice Received', message: 'INV-2026-006 from Acme Corp requires your review ($9,800)', type: 'info', read: false, createdAt: new Date(now - 3600000).toISOString(), link: '/invoices/demo-inv-006' },
    { id: 'n-003', title: 'Payment Processed', message: 'Payment of $8,750 sent to Global Media for INV-2026-002', type: 'success', read: false, createdAt: new Date(now - 7200000).toISOString(), link: '/invoices/demo-inv-002' },
    { id: 'n-004', title: 'Invoice Disputed', message: 'INV-2026-008 from TechVision Inc has been disputed — hours exceed scope', type: 'error', read: false, createdAt: new Date(now - 14400000).toISOString(), link: '/invoices/demo-inv-008' },
    { id: 'n-005', title: 'Document Uploaded', message: 'Board-Meeting-Minutes-Feb.pdf uploaded and is being processed by AI', type: 'info', read: true, createdAt: new Date(now - 28800000).toISOString(), link: '/documents' },
    { id: 'n-006', title: 'Approval Complete', message: 'INV-2026-003 from TechVision Inc has been fully approved ($23,400)', type: 'success', read: true, createdAt: new Date(now - 43200000).toISOString(), link: '/invoices/demo-inv-003' },
    { id: 'n-007', title: 'Report Ready', message: 'Q4 2025 Financial Report has been generated and is ready for download', type: 'info', read: true, createdAt: new Date(now - 86400000).toISOString(), link: '/reports' },
    { id: 'n-008', title: 'Payment Received', message: 'Acme Corp paid $12,500 for INV-2026-001', type: 'success', read: true, createdAt: new Date(now - 172800000).toISOString(), link: '/invoices/demo-inv-001' },
  ];
}

// In-memory state for demo read/unread tracking
let demoReadState: Record<string, boolean> = {};

export const notificationService = {
  /** Get notifications for current user */
  async list(): Promise<Notification[]> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (!error && data && data.length > 0) {
        return data.map(mapNotification);
      }
    } catch {
      // Fall through to demo
    }

    // Demo fallback with in-memory read state
    return getDemoNotifications().map(n => ({
      ...n,
      read: demoReadState[n.id] !== undefined ? demoReadState[n.id] : n.read,
    }));
  },

  /** Mark a single notification as read */
  async markRead(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id);
      if (!error) return;
    } catch {
      // Fall through
    }
    // Demo mode
    demoReadState[id] = true;
  },

  /** Mark all notifications as read */
  async markAllRead(): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('notifications')
          .update({ read: true })
          .eq('user_id', user.id)
          .eq('read', false);
        if (!error) return;
      }
    } catch {
      // Fall through
    }
    // Demo mode
    getDemoNotifications().forEach(n => {
      demoReadState[n.id] = true;
    });
  },

  /** Get unread count */
  async unreadCount(): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('read', false);
      if (!error && count !== null) return count;
    } catch {
      // Fall through
    }
    // Demo mode
    return getDemoNotifications().filter(n =>
      demoReadState[n.id] !== undefined ? !demoReadState[n.id] : !n.read
    ).length;
  },
};
