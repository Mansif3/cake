import { useState, useEffect, useRef } from 'react';
import { playNotificationSound } from '@/lib/notification-sound';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Navigate } from 'react-router-dom';
import { Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type Message = {
  id: string;
  message: string;
  is_admin: boolean;
  sender_id: string;
  created_at: string;
};

export default function Chat() {
  const { user, loading: authLoading } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loadingChat, setLoadingChat] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Get or create conversation
  useEffect(() => {
    if (!user) return;

    const init = async () => {
      // Check for existing conversation
      const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .eq('customer_id', user.id)
        .limit(1)
        .maybeSingle();

      if (existing) {
        setConversationId(existing.id);
      } else {
        const { data: created, error } = await supabase
          .from('conversations')
          .insert({ customer_id: user.id })
          .select('id')
          .single();
        if (error) { toast.error('Could not start chat'); setLoadingChat(false); return; }
        setConversationId(created.id);
      }
    };

    init();
  }, [user]);

  // Load messages & subscribe to realtime
  useEffect(() => {
    if (!conversationId) return;

    const loadMessages = async () => {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      setMessages((data as Message[]) || []);
      setLoadingChat(false);

      // Mark admin messages as read
      await supabase
        .from('chat_messages')
        .update({ read: true })
        .eq('conversation_id', conversationId)
        .eq('is_admin', true)
        .eq('read', false);
    };

    loadMessages();

    const channel = supabase
      .channel(`chat-${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `conversation_id=eq.${conversationId}`,
      }, (payload) => {
        const newMsg = payload.new as Message;
        setMessages(prev => [...prev, newMsg]);
        if (newMsg.is_admin) {
          // Mark as read immediately since user is viewing
          supabase.from('chat_messages').update({ read: true }).eq('id', newMsg.id).then(() => {});
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [conversationId]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (authLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  if (!user) return <Navigate to="/auth" replace />;

  const handleSend = async () => {
    if (!input.trim() || !conversationId) return;
    const msgText = input.trim();
    setSending(true);
    const { error } = await supabase.from('chat_messages').insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message: msgText,
      is_admin: false,
    });
    if (error) toast.error('Failed to send message');
    else {
      setInput('');
      // Update conversation timestamp
      await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', conversationId);

      // Check for auto-replies
      try {
        const { data: autoReplies } = await supabase
          .from('auto_replies')
          .select('*')
          .eq('active', true)
          .order('sort_order', { ascending: true });

        if (autoReplies && autoReplies.length > 0) {
          const lowerMsg = msgText.toLowerCase();
          const matched = autoReplies.find((ar: any) => {
            const kw = ar.keyword.toLowerCase();
            if (ar.match_type === 'exact') return lowerMsg === kw;
            if (ar.match_type === 'starts_with') return lowerMsg.startsWith(kw);
            return lowerMsg.includes(kw);
          });

          if (matched) {
            // Send auto-reply after a short delay to feel natural
            setTimeout(async () => {
              await supabase.from('chat_messages').insert({
                conversation_id: conversationId,
                sender_id: user.id, // Will appear as admin message
                message: (matched as any).response,
                is_admin: true,
              });
            }, 1000);
          }
        }
      } catch (e) {
        // Silent fail for auto-reply
      }
    }
    setSending(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto pt-20 px-3 pb-20">
      <div className="text-center mb-3">
        <h2 className="font-display text-lg font-bold">Live Chat</h2>
        <p className="text-xs text-muted-foreground">Chat with our support team</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 rounded-lg border bg-card p-4">
        {loadingChat ? (
          <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : messages.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-10">Send a message to start the conversation!</p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.is_admin ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                msg.is_admin
                  ? 'bg-muted text-foreground rounded-bl-sm'
                  : 'bg-accent text-accent-foreground rounded-br-sm'
              }`}>
                {msg.is_admin && <p className="text-[10px] font-semibold mb-0.5 opacity-70">Support</p>}
                <p className="whitespace-pre-wrap">{msg.message}</p>
                <p className="text-[10px] opacity-50 mt-1">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2 mt-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1"
          disabled={sending}
        />
        <Button type="submit" size="icon" disabled={sending || !input.trim()}>
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </div>
  );
}
