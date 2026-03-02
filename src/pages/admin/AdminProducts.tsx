import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { useState } from 'react';
import { Plus, Pencil, Trash2, X, Search, RotateCcw, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSiteSettings } from '@/hooks/useSiteSettings';

interface ProductForm {
  name: string; description: string; price: string; previous_price: string; sku: string; category: string; sizes: string; colors: string; gender: string; image: File | null;
  colorImageFiles: Record<string, File>;
  existingColorImages: Record<string, string>;
}

const emptyForm: ProductForm = { name: '', description: '', price: '', previous_price: '', sku: '', category: 'General', sizes: '', colors: '', gender: '', image: null, colorImageFiles: {}, existingColorImages: {} };

export default function AdminProducts() {
  const qc = useQueryClient();
  const { isAdmin, isEditor, user } = useAuth();
  const settings = useSiteSettings();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [search, setSearch] = useState('');
  const [showDeleteRequests, setShowDeleteRequests] = useState(false);

  const { data: dbCategories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').order('sort_order', { ascending: true });
      return data ?? [];
    },
  });

  const { data: products } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*').is('deleted_at', null).order('created_at', { ascending: false });
      return data ?? [];
    },
  });

  const { data: deleteRequests } = useQuery({
    queryKey: ['admin-delete-requests'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*').not('deleted_at', 'is', null).order('deleted_at', { ascending: false });
      return data ?? [];
    },
    enabled: isAdmin,
  });

  const { data: profiles } = useQuery({
    queryKey: ['profiles-for-delete-requests'],
    queryFn: async () => {
      const ids = deleteRequests?.map(r => r.deleted_by).filter(Boolean) ?? [];
      if (ids.length === 0) return {};
      const { data } = await supabase.from('profiles').select('id, full_name').in('id', ids as string[]);
      const map: Record<string, string> = {};
      data?.forEach(p => { map[p.id] = p.full_name ?? 'Unknown'; });
      return map;
    },
    enabled: isAdmin && (deleteRequests?.length ?? 0) > 0,
  });

  // Check SKU uniqueness
  const checkSkuUnique = async (sku: string, currentId?: string | null): Promise<boolean> => {
    if (!sku.trim()) return true;
    const query = supabase.from('products').select('id').eq('sku', sku.trim());
    if (currentId) query.neq('id', currentId);
    const { data } = await query;
    return !data || data.length === 0;
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      // Check SKU uniqueness
      if (form.sku.trim()) {
        const unique = await checkSkuUnique(form.sku.trim(), editId);
        if (!unique) throw new Error('This SKU/Product Code is already in use. Please use a unique code.');
      }

      let imageUrl: string | undefined;
      if (form.image) {
        const ext = form.image.name.split('.').pop();
        const path = `${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('product-images').upload(path, form.image);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(path);
        imageUrl = urlData.publicUrl;
      }

      const colorImages: Record<string, string> = { ...form.existingColorImages };
      for (const [color, file] of Object.entries(form.colorImageFiles)) {
        const ext = file.name.split('.').pop();
        const path = `color-${Date.now()}-${color}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('product-images').upload(path, file);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(path);
        colorImages[color] = urlData.publicUrl;
      }

      const payload = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price) || 0,
        previous_price: form.previous_price ? parseFloat(form.previous_price) || null : null,
        sku: form.sku.trim() || null,
        category: form.category,
        gender: form.gender || null,
        sizes: form.sizes.split(',').map(s => s.trim()).filter(Boolean),
        colors: form.colors.split(',').map(s => s.trim()).filter(Boolean),
        color_images: colorImages,
        ...(imageUrl ? { image_url: imageUrl } : {}),
      };

      if (editId) {
        const { error } = await supabase.from('products').update(payload).eq('id', editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success(editId ? 'Product updated' : 'Product added');
      setOpen(false);
      setForm(emptyForm);
      setEditId(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  // Soft delete (editor) or permanent delete (admin)
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (isEditor && !isAdmin) {
        // Soft delete - mark as pending deletion
        const { error } = await supabase.from('products').update({ deleted_at: new Date().toISOString(), deleted_by: user?.id }).eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['admin-delete-requests'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success(isEditor && !isAdmin ? 'Delete request sent to admin' : 'Product deleted');
    },
  });

  // Admin: confirm permanent delete
  const confirmDeleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-delete-requests'] });
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product permanently deleted');
    },
  });

  // Admin: restore product
  const restoreMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('products').update({ deleted_at: null, deleted_by: null }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-delete-requests'] });
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product restored');
    },
  });

  const openEdit = (p: any) => {
    setEditId(p.id);
    setForm({
      name: p.name, description: p.description ?? '', price: String(p.price),
      previous_price: p.previous_price ? String(p.previous_price) : '',
      sku: p.sku ?? '',
      category: p.category ?? 'General', gender: p.gender ?? '', sizes: (p.sizes ?? []).join(', '), colors: (p.colors ?? []).join(', '), image: null,
      colorImageFiles: {}, existingColorImages: (p.color_images as Record<string, string>) ?? {},
    });
    setOpen(true);
  };

  const deleteRequestCount = deleteRequests?.length ?? 0;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-bold">Products</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 w-48" />
          </div>
          {isAdmin && (
            <Button
              variant={showDeleteRequests ? 'default' : 'outline'}
              onClick={() => setShowDeleteRequests(!showDeleteRequests)}
              className="gap-2 relative"
            >
              <Trash2 className="h-4 w-4" /> Delete Requests
              {deleteRequestCount > 0 && (
                <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                  {deleteRequestCount}
                </span>
              )}
            </Button>
          )}
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setEditId(null); setForm(emptyForm); } }}>
            <DialogTrigger asChild>
              <Button className="bg-accent text-accent-foreground hover:bg-gold-dark gap-2"><Plus className="h-4 w-4" /> Add Product</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editId ? 'Edit Product' : 'Add Product'}</DialogTitle></DialogHeader>
              <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-4">
                <div><Label>Name</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div><Label>Product Code / SKU</Label><Input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} placeholder="e.g. PRD-001 (optional, must be unique)" /></div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Sale Price (৳) *</Label><Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required placeholder="Current selling price" /></div>
                  <div><Label>Regular Price (৳)</Label><Input type="number" value={form.previous_price} onChange={e => setForm({ ...form, previous_price: e.target.value })} placeholder="Original price (optional)" /></div>
                </div>
                <div>
                  <Label>Category</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {dbCategories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setForm({ ...form, category: cat.name })}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                          form.category === cat.name
                            ? 'bg-accent text-accent-foreground'
                            : 'bg-muted text-muted-foreground hover:bg-accent/20'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
                {settings?.show_gender_filter !== false && (
                <div>
                  <Label>Gender</Label>
                  <div className="flex gap-2 mt-1">
                    {['Women', 'Men'].map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setForm({ ...form, gender: form.gender === g ? '' : g })}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                          form.gender === g
                            ? 'bg-accent text-accent-foreground'
                            : 'bg-muted text-muted-foreground hover:bg-accent/20'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                )}
                <div>
                  <Label>Sizes</Label>
                  <div className="flex flex-wrap gap-2 mt-1 mb-2">
                    {form.sizes.split(',').map(s => s.trim()).filter(Boolean).map(size => (
                      <span key={size} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm font-medium">
                        {size}
                        <button type="button" onClick={() => {
                          const updated = form.sizes.split(',').map(s => s.trim()).filter(s => s && s !== size).join(', ');
                          setForm({ ...form, sizes: updated });
                        }} className="ml-1 rounded-full hover:bg-destructive/20 p-0.5"><X className="h-3 w-3" /></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      id="new-size-input"
                      placeholder="Enter size (e.g. S, M, L)"
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const val = (e.target as HTMLInputElement).value.trim();
                          if (val) {
                            const existing = form.sizes.split(',').map(s => s.trim()).filter(Boolean);
                            if (!existing.includes(val)) {
                              setForm({ ...form, sizes: [...existing, val].join(', ') });
                            }
                            (e.target as HTMLInputElement).value = '';
                          }
                        }
                      }}
                    />
                    <Button type="button" variant="outline" size="sm" onClick={() => {
                      const input = document.getElementById('new-size-input') as HTMLInputElement;
                      const val = input?.value.trim();
                      if (val) {
                        const existing = form.sizes.split(',').map(s => s.trim()).filter(Boolean);
                        if (!existing.includes(val)) {
                          setForm({ ...form, sizes: [...existing, val].join(', ') });
                        }
                        input.value = '';
                      }
                    }}><Plus className="h-4 w-4" /></Button>
                  </div>
                </div>
                <div>
                  <Label>Colors</Label>
                  <div className="flex flex-wrap gap-2 mt-1 mb-2">
                    {form.colors.split(',').map(c => c.trim()).filter(Boolean).map(color => (
                      <span key={color} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm font-medium">
                        {color}
                        <button type="button" onClick={() => {
                          const updated = form.colors.split(',').map(c => c.trim()).filter(c => c && c !== color).join(', ');
                          setForm({ ...form, colors: updated });
                        }} className="ml-1 rounded-full hover:bg-destructive/20 p-0.5"><X className="h-3 w-3" /></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      id="new-color-input"
                      placeholder="Enter color name"
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const val = (e.target as HTMLInputElement).value.trim();
                          if (val) {
                            const existing = form.colors.split(',').map(c => c.trim()).filter(Boolean);
                            if (!existing.includes(val)) {
                              setForm({ ...form, colors: [...existing, val].join(', ') });
                            }
                            (e.target as HTMLInputElement).value = '';
                          }
                        }
                      }}
                    />
                    <Button type="button" variant="outline" size="sm" onClick={() => {
                      const input = document.getElementById('new-color-input') as HTMLInputElement;
                      const val = input?.value.trim();
                      if (val) {
                        const existing = form.colors.split(',').map(c => c.trim()).filter(Boolean);
                        if (!existing.includes(val)) {
                          setForm({ ...form, colors: [...existing, val].join(', ') });
                        }
                        input.value = '';
                      }
                    }}><Plus className="h-4 w-4" /></Button>
                  </div>
                </div>
                <div><Label>Product Image (default)</Label><Input type="file" accept="image/*" onChange={e => setForm({ ...form, image: e.target.files?.[0] ?? null })} /></div>
                {form.colors && form.colors.split(',').map(c => c.trim()).filter(Boolean).length > 0 && (
                  <div className="space-y-2">
                    <Label>Per-Color Images</Label>
                    {form.colors.split(',').map(c => c.trim()).filter(Boolean).map(color => (
                      <div key={color} className="flex items-center gap-3">
                        <span className="min-w-[60px] text-sm font-medium">{color}</span>
                        <Input type="file" accept="image/*" onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) setForm(prev => ({ ...prev, colorImageFiles: { ...prev.colorImageFiles, [color]: file } }));
                        }} />
                        {(form.existingColorImages[color] || form.colorImageFiles[color]) && (
                          <span className="text-xs text-green-600">✓</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-gold-dark" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Saving...' : 'Save Product'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Delete Requests Section (Admin only) */}
      {isAdmin && showDeleteRequests && (
        <div className="mb-8 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <AlertTriangle className="h-5 w-5 text-destructive" /> Product Delete Requests ({deleteRequestCount})
          </h2>
          {deleteRequestCount === 0 ? (
            <p className="text-sm text-muted-foreground">No pending delete requests.</p>
          ) : (
            <div className="space-y-3">
              {deleteRequests?.map(p => (
                <div key={p.id} className="flex items-center gap-4 rounded-md border bg-card p-3">
                  <div className="h-12 w-10 rounded bg-muted overflow-hidden flex-shrink-0">
                    {p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{p.name}</p>
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      {(p as any).sku && <span>SKU: {(p as any).sku}</span>}
                      <span>৳{Number(p.price).toLocaleString()}</span>
                      {p.deleted_by && profiles && <span>By: {profiles[p.deleted_by] ?? 'Unknown'}</span>}
                      {p.deleted_at && <span>{new Date(p.deleted_at).toLocaleDateString()}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button size="sm" variant="outline" onClick={() => restoreMutation.mutate(p.id)} className="gap-1">
                      <RotateCcw className="h-3 w-3" /> Restore
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive" className="gap-1">
                          <Trash2 className="h-3 w-3" /> Delete Forever
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Permanently delete "{p.name}"?</AlertDialogTitle>
                          <AlertDialogDescription>This action cannot be undone. The product will be permanently removed.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => confirmDeleteMutation.mutate(p.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete Forever</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="p-3 text-left">Image</th>
            <th className="p-3 text-left">SKU</th>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Price</th>
            <th className="p-3 text-left">Category</th>
            
            <th className="p-3 text-right">Actions</th>
          </tr></thead>
          <tbody>
            {products?.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.category ?? '').toLowerCase().includes(search.toLowerCase()) || ((p as any).sku ?? '').toLowerCase().includes(search.toLowerCase())).map(p => (
              <tr key={p.id} className="border-b">
                <td className="p-3"><div className="h-12 w-10 rounded bg-muted overflow-hidden">{p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}</div></td>
                <td className="p-3 text-xs text-muted-foreground font-mono">{(p as any).sku || '—'}</td>
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">
                  {(p as any).previous_price && Number((p as any).previous_price) > Number(p.price) ? (
                    <div>
                      <span className="text-muted-foreground line-through text-xs">৳{Number((p as any).previous_price).toLocaleString()}</span>
                      <span className="ml-1 font-semibold text-accent">৳{Number(p.price).toLocaleString()}</span>
                    </div>
                  ) : (
                    <span>৳{Number(p.price).toLocaleString()}</span>
                  )}
                </td>
                <td className="p-3">{p.category}</td>
                
                <td className="p-3 text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></Button>
                  {isEditor && !isAdmin ? (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Request deletion of "{p.name}"?</AlertDialogTitle>
                          <AlertDialogDescription>This will send a delete request to the admin. The product will be hidden until the admin approves or restores it.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteMutation.mutate(p.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Request Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  ) : (
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(p.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products?.length === 0 && <p className="p-6 text-center text-muted-foreground">No products yet.</p>}
      </div>
    </div>
  );
}
