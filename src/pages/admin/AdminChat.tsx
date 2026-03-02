import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, MessageCircle, ArrowLeft, Bot } from 'lucide-react';
import { toast } from 'sonner';
import AutoReplyManager from '@/components/admin/AutoReplyManager';

type Conversation = {
  id: string;
  customer_id: string;
  updated_at: string;
  created_at: string;
  customer_name?: string;
  last_message?: string;
  unread_count?: number;
};

type Message = {
  id: string;
  message: string;
  is_admin: boolean;
  sender_id: string;
  created_at: string;
};

export default function AdminChat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvo, setSelectedConvo] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAutoReply, setShowAutoReply] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load conversations
  useEffect(() => {
    const loadConversations = async () => {
      const { data: convos } = await supabase
        .from('conversations')
        .select('*')
        .order('updated_at', { ascending: false });

      if (!convos) { setLoading(false); return; }

      // Fetch customer names and last messages
      const enriched = await Promise.all(convos.map(async (c: any) => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, phone')
          .eq('id', c.customer_id)
          .single();

        const { data: lastMsg } = await supabase
          .from('chat_messages')
          .select('message')
          .eq('conversation_id', c.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        const { count } = await supabase
          .from('chat_messages')
          .select('*', { count: 'exact', head: true })
          .eq('conversation_id', c.id)
          .eq('is_admin', false)
          .eq('read', false);

        return {
          ...c,
          customer_name: profile?.full_name || profile?.phone || 'Unknown Customer',
          last_message: lastMsg?.message || '',
          unread_count: count || 0,
        };
      }));

      setConversations(enriched);
      setLoading(false);
    };

    loadConversations();

    // Listen for new conversations
    const channel = supabase
      .channel('admin-conversations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => {
        loadConversations();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, () => {
        loadConversations();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // Load messages for selected conversation
  useEffect(() => {
    if (!selectedConvo) return;

    const loadMessages = async () => {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', selectedConvo)
        .order('created_at', { ascending: true });
      setMessages((data as Message[]) || []);

      // Mark customer messages as read
      await supabase
        .from('chat_messages')
        .update({ read: true })
        .eq('conversation_id', selectedConvo)
        .eq('is_admin', false)
        .eq('read', false);
    };

    loadMessages();

    const channel = supabase
      .channel(`admin-chat-${selectedConvo}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `conversation_id=eq.${selectedConvo}`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message]);
        // Mark as read if from customer
        if (!(payload.new as Message).is_admin) {
          supabase.from('chat_messages').update({ read: true }).eq('id', (payload.new as Message).id).then(() => {});
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedConvo]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !selectedConvo || !user) return;
    setSending(true);
    const { error } = await supabase.from('chat_messages').insert({
      conversation_id: selectedConvo,
      sender_id: user.id,
      message: input.trim(),
      is_admin: true,
    });
    if (error) toast.error('Failed to send');
    else {
      setInput('');
      await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', selectedConvo);
    }
    setSending(false);
  };

  const selectedCustomer = conversations.find(c => c.id === selectedConvo);

  if (loading) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-0 overflow-hidden rounded-lg border">
      {/* Conversations list */}
      <div className={`w-full md:w-80 border-r flex-shrink-0 flex flex-col bg-card ${selectedConvo ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <MessageCircle className="h-5 w-5" /> Chats
          </h2>
          <Button variant="outline" size="sm" onClick={() => setShowAutoReply(true)} className="gap-1.5">
            <Bot className="h-4 w-4" /> Auto Replies
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">No conversations yet</p>
          ) : (
            conversations.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedConvo(c.id)}
                className={`w-full text-left px-4 py-3 border-b transition-colors hover:bg-muted/50 ${
                  selectedConvo === c.id ? 'bg-muted' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm truncate">{c.customer_name}</p>
                  {(c.unread_count ?? 0) > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                      {c.unread_count}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{c.last_message}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {new Date(c.updated_at).toLocaleDateString()}
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className={`flex-1 flex flex-col ${selectedConvo ? 'flex' : 'hidden md:flex'}`}>
        {selectedConvo ? (
          <>
            <div className="px-4 py-3 border-b flex items-center gap-3 bg-card">
              <button onClick={() => setSelectedConvo(null)} className="md:hidden">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <p className="font-semibold text-sm">{selectedCustomer?.customer_name}</p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 p-4">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.is_admin ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                    msg.is_admin
                      ? 'bg-accent text-accent-foreground rounded-br-sm'
                      : 'bg-muted text-foreground rounded-bl-sm'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.message}</p>
                    <p className="text-[10px] opacity-50 mt-1">
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2 p-3 border-t bg-card">
              <Input value={input} onChange={e => setInput(e.target.value)} placeholder="Reply..." className="flex-1" disabled={sending} />
              <Button type="submit" size="icon" disabled={sending || !input.trim()}>
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            Select a conversation to start replying
          </div>
        )}
      </div>
      <AutoReplyManager open={showAutoReply} onClose={() => setShowAutoReply(false)} />
    </div>
  );
}
