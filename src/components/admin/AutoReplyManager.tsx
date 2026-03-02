import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Loader2, Bot, X, Pencil, Save } from 'lucide-react';
import { toast } from 'sonner';

type AutoReply = {
  id: string;
  keyword: string;
  response: string;
  match_type: string;
  active: boolean;
  sort_order: number;
};

export default function AutoReplyManager({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [replies, setReplies] = useState<AutoReply[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // New reply form
  const [keyword, setKeyword] = useState('');
  const [response, setResponse] = useState('');
  const [matchType, setMatchType] = useState('contains');
  const [showForm, setShowForm] = useState(false);

  const fetchReplies = async () => {
    const { data } = await supabase
      .from('auto_replies')
      .select('*')
      .order('sort_order', { ascending: true });
    setReplies((data as AutoReply[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    if (open) fetchReplies();
  }, [open]);

  const handleAdd = async () => {
    if (!keyword.trim() || !response.trim()) {
      toast.error('Keyword and response are required');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('auto_replies').insert({
      keyword: keyword.trim().toLowerCase(),
      response: response.trim(),
      match_type: matchType,
    });
    if (error) toast.error('Failed to add');
    else {
      toast.success('Auto-reply added');
      setKeyword('');
      setResponse('');
      setMatchType('contains');
      setShowForm(false);
      fetchReplies();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('auto_replies').delete().eq('id', id);
    toast.success('Deleted');
    fetchReplies();
  };

  const handleToggle = async (id: string, active: boolean) => {
    await supabase.from('auto_replies').update({ active }).eq('id', id);
    setReplies(prev => prev.map(r => r.id === id ? { ...r, active } : r));
  };

  const handleEditSave = async (reply: AutoReply) => {
    const { error } = await supabase.from('auto_replies').update({
      keyword: reply.keyword,
      response: reply.response,
      match_type: reply.match_type,
    }).eq('id', reply.id);
    if (error) toast.error('Failed to update');
    else {
      toast.success('Updated');
      setEditingId(null);
      fetchReplies();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl border bg-background shadow-2xl flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-accent" />
            <h3 className="font-display text-base font-bold">Auto Replies</h3>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : replies.length === 0 && !showForm ? (
            <p className="text-center text-sm text-muted-foreground py-8">No auto-replies yet. Add one to get started!</p>
          ) : (
            replies.map(reply => (
              <div key={reply.id} className="rounded-lg border p-3 space-y-2">
                {editingId === reply.id ? (
                  <EditReplyForm
                    reply={reply}
                    onSave={handleEditSave}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary" className="text-[10px]">
                            {reply.match_type === 'contains' ? 'Contains' : reply.match_type === 'exact' ? 'Exact' : 'Starts with'}
                          </Badge>
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{reply.keyword}</code>
                        </div>
                        <p className="text-sm mt-1.5 text-muted-foreground whitespace-pre-wrap">{reply.response}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Switch checked={reply.active} onCheckedChange={(v) => handleToggle(reply.id, v)} />
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingId(reply.id)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(reply.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))
          )}

          {/* Add form */}
          {showForm && (
            <div className="rounded-lg border border-accent/30 p-3 space-y-3 bg-accent/5">
              <div className="flex gap-2">
                <Input
                  placeholder="Keyword (e.g. hello, price)"
                  value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                  className="flex-1 text-sm"
                />
                <Select value={matchType} onValueChange={setMatchType}>
                  <SelectTrigger className="w-[120px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contains">Contains</SelectItem>
                    <SelectItem value="exact">Exact</SelectItem>
                    <SelectItem value="starts_with">Starts with</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Textarea
                placeholder="Auto-reply message..."
                value={response}
                onChange={e => setResponse(e.target.value)}
                className="text-sm min-h-[80px]"
              />
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" size="sm" onClick={() => { setShowForm(false); setKeyword(''); setResponse(''); }}>Cancel</Button>
                <Button size="sm" onClick={handleAdd} disabled={saving}>
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                  Save
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t">
          {!showForm && (
            <Button className="w-full" variant="outline" onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" /> Add Auto Reply
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function EditReplyForm({ reply, onSave, onCancel }: { reply: AutoReply; onSave: (r: AutoReply) => void; onCancel: () => void }) {
  const [kw, setKw] = useState(reply.keyword);
  const [res, setRes] = useState(reply.response);
  const [mt, setMt] = useState(reply.match_type);

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input value={kw} onChange={e => setKw(e.target.value)} className="flex-1 text-sm" />
        <Select value={mt} onValueChange={setMt}>
          <SelectTrigger className="w-[120px] text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="contains">Contains</SelectItem>
            <SelectItem value="exact">Exact</SelectItem>
            <SelectItem value="starts_with">Starts with</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Textarea value={res} onChange={e => setRes(e.target.value)} className="text-sm min-h-[70px]" />
      <div className="flex gap-2 justify-end">
        <Button variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
        <Button size="sm" onClick={() => onSave({ ...reply, keyword: kw, response: res, match_type: mt })}>
          <Save className="h-3.5 w-3.5 mr-1" /> Save
        </Button>
      </div>
    </div>
  );
}
