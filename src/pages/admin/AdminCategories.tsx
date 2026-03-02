import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Plus, Trash2, Upload, Loader2, GripVertical, Pencil, X, Check } from 'lucide-react';

type Category = {
  id: string;
  name: string;
  image_url: string | null;
  sort_order: number;
};

export default function AdminCategories() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [newName, setNewName] = useState('');
  const [uploading, setUploading] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });
      return (data as Category[]) || [];
    },
  });

  const addMutation = useMutation({
    mutationFn: async (name: string) => {
      const maxOrder = categories.length > 0 ? Math.max(...categories.map(c => c.sort_order)) + 1 : 0;
      const { error } = await supabase.from('categories').insert({ name, sort_order: maxOrder });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      setNewName('');
      toast.success('Category added');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category deleted');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const updateNameMutation = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase.from('categories').update({ name }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      setEditingId(null);
      toast.success('Category updated');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const handleImageUpload = async (categoryId: string, file: File) => {
    setUploading(categoryId);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `category-${categoryId}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);
      const { error } = await supabase.from('categories').update({ image_url: urlData.publicUrl }).eq('id', categoryId);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Image uploaded');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(null);
    }
  };

  const moveCategory = async (id: string, direction: 'up' | 'down') => {
    const idx = categories.findIndex(c => c.id === id);
    if ((direction === 'up' && idx === 0) || (direction === 'down' && idx === categories.length - 1)) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    const a = categories[idx];
    const b = categories[swapIdx];
    await supabase.from('categories').update({ sort_order: b.sort_order }).eq('id', a.id);
    await supabase.from('categories').update({ sort_order: a.sort_order }).eq('id', b.id);
    qc.invalidateQueries({ queryKey: ['categories'] });
  };

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="max-w-lg">
      <h1 className="mb-6 font-display text-2xl font-bold">Categories</h1>

      {/* Add new */}
      <form onSubmit={(e) => { e.preventDefault(); if (newName.trim()) addMutation.mutate(newName.trim()); }} className="flex gap-2 mb-6">
        <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="New category name..." className="flex-1" />
        <Button type="submit" disabled={!newName.trim() || addMutation.isPending} size="sm" className="gap-1">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </form>

      {/* Category list */}
      <div className="space-y-3">
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No categories yet. Add one above.</p>
        ) : (
          categories.map((cat, idx) => (
            <div key={cat.id} className="flex items-center gap-3 rounded-lg border p-3 bg-card">
              {/* Image */}
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-border bg-muted">
                {cat.image_url ? (
                  <img src={cat.image_url} alt={cat.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground text-[9px]">No img</div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e: any) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(cat.id, file);
                    };
                    input.click();
                  }}
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 hover:opacity-100 transition-opacity"
                >
                  {uploading === cat.id ? <Loader2 className="h-4 w-4 text-white animate-spin" /> : <Upload className="h-4 w-4 text-white" />}
                </button>
              </div>

              {/* Name */}
              <div className="flex-1 min-w-0">
                {editingId === cat.id ? (
                  <div className="flex items-center gap-1">
                    <Input value={editName} onChange={e => setEditName(e.target.value)} className="h-8 text-sm" autoFocus />
                    <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={() => { if (editName.trim()) updateNameMutation.mutate({ id: cat.id, name: editName.trim() }); }}>
                      <Check className="h-4 w-4 text-green-600" />
                    </Button>
                    <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditingId(null)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <p className="font-medium text-sm truncate">{cat.name}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setEditingId(cat.id); setEditName(cat.name); }}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={() => moveCategory(cat.id, 'up')} disabled={idx === 0}>
                  <span className="text-xs">↑</span>
                </Button>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={() => moveCategory(cat.id, 'down')} disabled={idx === categories.length - 1}>
                  <span className="text-xs">↓</span>
                </Button>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteMutation.mutate(cat.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
