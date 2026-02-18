// ============================================================
// Real-time Hook – Supabase Realtime subscriptions
// ============================================================
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

/**
 * Subscribe to real-time changes on key tables.
 * Automatically invalidates relevant TanStack Query caches.
 */
export function useRealtimeSubscriptions() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channels: RealtimeChannel[] = [];

    // ── Invoice changes ──
    const invoiceChan = supabase
      .channel('invoices-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'invoices' },
        (payload) => {
          console.log('[Realtime] Invoice change:', payload.eventType);
          queryClient.invalidateQueries({ queryKey: ['invoices'] });
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        }
      )
      .subscribe();
    channels.push(invoiceChan);

    // ── Document changes ──
    const docChan = supabase
      .channel('documents-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'documents' },
        (payload) => {
          console.log('[Realtime] Document change:', payload.eventType);
          queryClient.invalidateQueries({ queryKey: ['documents'] });
        }
      )
      .subscribe();
    channels.push(docChan);

    // ── Notification changes ──
    const notifChan = supabase
      .channel('notifications-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          console.log('[Realtime] New notification:', payload.new);
          queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
      )
      .subscribe();
    channels.push(notifChan);

    // ── Activity log changes ──
    const actChan = supabase
      .channel('activity-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'activity_log' },
        (payload) => {
          console.log('[Realtime] New activity:', payload.new);
          queryClient.invalidateQueries({ queryKey: ['dashboard', 'activity'] });
        }
      )
      .subscribe();
    channels.push(actChan);

    // Cleanup on unmount
    return () => {
      channels.forEach((ch) => supabase.removeChannel(ch));
    };
  }, [queryClient]);
}
