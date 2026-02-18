// ============================================================
// Notification Service – Supabase integration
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
    createdAt: row.created_at,
    link: row.link || undefined,
  };
}

export const notificationService = {
  /** Get notifications for current user */
  async list(): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw new Error(error.message);
    return (data || []).map(mapNotification);
  },

  /** Mark a single notification as read */
  async markRead(id: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id);

    if (error) throw new Error(error.message);
  },

  /** Mark all notifications as read */
  async markAllRead(): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', user.id)
      .eq('read', false);

    if (error) throw new Error(error.message);
  },

  /** Get unread count */
  async unreadCount(): Promise<number> {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('read', false);

    if (error) return 0;
    return count || 0;
  },
};
