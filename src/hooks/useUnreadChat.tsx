import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { playNotificationSound } from '@/lib/notification-sound';
import { toast } from 'sonner';

/**
 * Hook to track unread chat messages with realtime updates.
 * - For customers: counts unread admin messages in their conversation
 * - For admins/editors: counts total unread customer messages across all conversations
 */
export function useUnreadChat() {
  const { user, isAdmin, isEditor } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const isStaff = isAdmin || isEditor;

    const fetchUnread = async () => {
      if (isStaff) {
        // Admin: count unread customer messages across all conversations
        const { count } = await supabase
          .from('chat_messages')
          .select('*', { count: 'exact', head: true })
          .eq('is_admin', false)
          .eq('read', false);
        setUnreadCount(count || 0);
      } else {
        // Customer: get their conversation, count unread admin messages
        const { data: convo } = await supabase
          .from('conversations')
          .select('id')
          .eq('customer_id', user.id)
          .limit(1)
          .maybeSingle();

        if (convo) {
          const { count } = await supabase
            .from('chat_messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', convo.id)
            .eq('is_admin', true)
            .eq('read', false);
          setUnreadCount(count || 0);
        }
      }
    };

    fetchUnread();

    // Listen for new messages in realtime
    const channel = supabase
      .channel('unread-chat-listener')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
      }, (payload) => {
        const msg = payload.new as { is_admin: boolean; sender_id: string; message: string };
        if (isStaff && !msg.is_admin) {
          setUnreadCount(prev => prev + 1);
          playNotificationSound();
          toast.info('💬 New customer message', {
            description: msg.message.length > 60 ? msg.message.slice(0, 60) + '…' : msg.message,
          });
        } else if (!isStaff && msg.is_admin) {
          setUnreadCount(prev => prev + 1);
          playNotificationSound();
          toast.info('💬 New message from Support', {
            description: msg.message.length > 60 ? msg.message.slice(0, 60) + '…' : msg.message,
          });
        }
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'chat_messages',
      }, () => {
        // Re-fetch on updates (e.g. messages marked as read)
        fetchUnread();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, isAdmin, isEditor]);

  return unreadCount;
}
