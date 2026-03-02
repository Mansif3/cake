import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, X, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

type Message = {
  id: string;
  message: string;
  is_admin: boolean;
  sender_id: string;
  created_at: string;
};

export default function ChatWidget() {
  const { user, isAdmin, isEditor } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loadingChat, setLoadingChat] = useState(true);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const shouldShow = !!user && !isAdmin && !isEditor;

  // Get or create conversation
  useEffect(() => {
    if (!shouldShow) return;

    const init = async () => {
      const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .eq('customer_id', user!.id)
        .limit(1)
        .maybeSingle();

      if (existing) {
        setConversationId(existing.id);
      } else {
        const { data: created, error } = await supabase
          .from('conversations')
          .insert({ customer_id: user!.id })
          .select('id')
          .single();
        if (error) { setLoadingChat(false); return; }
        setConversationId(created.id);
      }
    };

    init();
  }, [shouldShow, user]);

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
    };

    loadMessages();

    const channel = supabase
      .channel(`chat-widget-${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `conversation_id=eq.${conversationId}`,
      }, (payload) => {
        const newMsg = payload.new as Message;
        setMessages(prev => [...prev, newMsg]);
        if (newMsg.is_admin) {
          setOpen(true);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [conversationId]);

  // Reset unread when opened
  useEffect(() => {
    if (open) setUnread(0);
  }, [open]);

  // Auto-scroll
  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  if (!shouldShow) return null;

  const handleSend = async () => {
    if (!input.trim() || !conversationId) return;
    setSending(true);
    const { error } = await supabase.from('chat_messages').insert({
      conversation_id: conversationId,
      sender_id: user!.id,
      message: input.trim(),
      is_admin: false,
    });
    if (error) toast.error('Failed to send message');
    else {
      setInput('');
      await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', conversationId);
    }
    setSending(false);
  };

  const toggleChat = () => {
    setOpen(prev => !prev);
    if (!open) setUnread(0);
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-16 right-3 z-[60] w-[340px] max-w-[calc(100vw-24px)] rounded-xl border bg-background shadow-2xl flex flex-col" style={{ height: '420px' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b rounded-t-xl" style={{ backgroundColor: 'hsl(var(--navbar))', color: 'hsl(var(--navbar-foreground))' }}>
            <div>
              <p className="text-sm font-bold">Live Chat</p>
              <p className="text-[10px] opacity-70">We typically reply instantly</p>
            </div>
            <Button size="icon" variant="ghost" className="h-7 w-7 text-inherit hover:bg-white/10" onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 p-3">
            {loadingChat ? (
              <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
            ) : messages.length === 0 ? (
              <p className="text-center text-xs text-muted-foreground py-10">Send a message to start the conversation!</p>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.is_admin ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs ${
                    msg.is_admin
                      ? 'bg-muted text-foreground rounded-bl-sm'
                      : 'bg-accent text-accent-foreground rounded-br-sm'
                  }`}>
                    {msg.is_admin && <p className="text-[9px] font-semibold mb-0.5 opacity-70">Support</p>}
                    <p className="whitespace-pre-wrap">{msg.message}</p>
                    <p className="text-[9px] opacity-50 mt-0.5">
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2 p-3 border-t">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 h-9 text-xs"
              disabled={sending}
            />
            <Button type="submit" size="icon" className="h-9 w-9" disabled={sending || !input.trim()}>
              {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            </Button>
          </form>
        </div>
      )}

      {!open && (
        <button
          onClick={toggleChat}
          className="fixed bottom-20 right-3 z-[60] flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105"
          style={{ backgroundColor: 'hsl(var(--navbar))', color: 'hsl(var(--navbar-foreground))' }}
        >
          <MessageCircle className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
              {unread}
            </span>
          )}
        </button>
      )}
    </>
  );
}
