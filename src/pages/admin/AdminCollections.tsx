import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Plus, Trash2, Loader2, Pencil, X, Check, ChevronDown, ChevronUp, Eye, EyeOff, Zap, Upload, Image } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';

type Collection = {
  id: string;
  name: string;
  sort_order: number;
  active: boolean;
  title_color: string | null;
  title_font: string | null;
  title_size: string | null;
};

type Product = {
  id: string;
  name: string;
  image_url: string | null;
  price: number;
};

type CollectionBanner = {
  id: string;
  collection_id: string;
  image_url: string;
  link_url: string | null;
  sort_order: number;
  active: boolean;
};

export default function AdminCollections() {
  const qc = useQueryClient();
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [managingId, setManagingId] = useState<string | null>(null);
  const [bannersId, setBannersId] = useState<string | null>(null);
  const [searchProducts, setSearchProducts] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const bannerFileRef = useRef<HTMLInputElement>(null);

  const { data: collections = [], isLoading } = useQuery({
    queryKey: ['admin-collections'],
    queryFn: async () => {
      const { data } = await supabase.from('collections').select('*').order('sort_order');
      return (data as Collection[]) || [];
    },
  });

  const { data: allProducts = [] } = useQuery({
    queryKey: ['all-products-for-collections'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('id, name, image_url, price').is('deleted_at', null).order('name');
      return (data as Product[]) || [];
    },
  });

  const { data: collectionProducts = [] } = useQuery({
    queryKey: ['collection-products', managingId],
    enabled: !!managingId,
    queryFn: async () => {
      const { data } = await supabase.from('collection_products').select('product_id').eq('collection_id', managingId!);
      return data?.map(d => d.product_id) || [];
    },
  });

  const { data: collectionBanners = [] } = useQuery({
    queryKey: ['collection-banners', bannersId],
    enabled: !!bannersId,
    queryFn: async () => {
      const { data } = await supabase.from('collection_banners').select('*').eq('collection_id', bannersId!).order('sort_order');
      return (data as CollectionBanner[]) || [];
    },
  });

  const addMutation = useMutation({
    mutationFn: async (name: string) => {
      const maxOrder = collections.length > 0 ? Math.max(...collections.map(c => c.sort_order)) + 1 : 0;
      const { error } = await supabase.from('collections').insert({ name, sort_order: maxOrder });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-collections'] }); setNewName(''); toast.success('Collection created'); },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('collections').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-collections'] }); toast.success('Collection deleted'); },
    onError: (e: any) => toast.error(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase.from('collections').update({ name }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-collections'] }); setEditingId(null); toast.success('Updated'); },
    onError: (e: any) => toast.error(e.message),
  });

  const toggleActive = async (id: string, active: boolean) => {
    await supabase.from('collections').update({ active: !active }).eq('id', id);
    qc.invalidateQueries({ queryKey: ['admin-collections'] });
  };

  const moveCollection = async (id: string, dir: 'up' | 'down') => {
    const idx = collections.findIndex(c => c.id === id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= collections.length) return;
    const a = collections[idx], b = collections[swapIdx];
    await supabase.from('collections').update({ sort_order: b.sort_order }).eq('id', a.id);
    await supabase.from('collections').update({ sort_order: a.sort_order }).eq('id', b.id);
    qc.invalidateQueries({ queryKey: ['admin-collections'] });
  };

  const toggleProduct = async (productId: string) => {
    if (!managingId) return;
    const isInCollection = collectionProducts.includes(productId);
    if (isInCollection) {
      await supabase.from('collection_products').delete().eq('collection_id', managingId).eq('product_id', productId);
    } else {
      await supabase.from('collection_products').insert({ collection_id: managingId, product_id: productId, sort_order: collectionProducts.length });
    }
    qc.invalidateQueries({ queryKey: ['collection-products', managingId] });
  };

  // Banner handlers
  const handleBannerUpload = async (file: File) => {
    if (!bannersId) return;
    setUploadingBanner(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `col-banner-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);
      const maxOrder = collectionBanners.length > 0 ? Math.max(...collectionBanners.map(b => b.sort_order)) + 1 : 0;
      const { error } = await supabase.from('collection_banners').insert({ collection_id: bannersId, image_url: urlData.publicUrl, sort_order: maxOrder });
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ['collection-banners', bannersId] });
      toast.success('Banner added');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploadingBanner(false);
    }
  };

  const deleteBanner = async (id: string) => {
    await supabase.from('collection_banners').delete().eq('id', id);
    qc.invalidateQueries({ queryKey: ['collection-banners', bannersId] });
    toast.success('Banner deleted');
  };

  const toggleBannerActive = async (id: string, active: boolean) => {
    await supabase.from('collection_banners').update({ active: !active }).eq('id', id);
    qc.invalidateQueries({ queryKey: ['collection-banners', bannersId] });
  };

  const updateBannerLink = async (id: string, link_url: string) => {
    await supabase.from('collection_banners').update({ link_url: link_url || null }).eq('id', id);
    qc.invalidateQueries({ queryKey: ['collection-banners', bannersId] });
  };

  const filteredProducts = allProducts.filter(p => p.name.toLowerCase().includes(searchProducts.toLowerCase()));
  const managingCollection = collections.find(c => c.id === managingId);
  const bannersCollection = collections.find(c => c.id === bannersId);

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="max-w-lg">
      <h1 className="mb-6 font-display text-2xl font-bold">Collections</h1>
      <p className="text-sm text-muted-foreground mb-4">Create collections and assign products + banners to show on the homepage.</p>

      {/* Auto Best Selling */}
      <Button
        variant="outline"
        className="w-full gap-2 mb-4 text-xs"
        disabled={syncing}
        onClick={async () => {
          setSyncing(true);
          try {
            const { data, error } = await supabase.functions.invoke('sync-best-selling');
            if (error) throw error;
            toast.success(data?.message || 'Best Selling synced!');
            qc.invalidateQueries({ queryKey: ['admin-collections'] });
          } catch (e: any) {
            toast.error(e.message || 'Sync failed');
          } finally {
            setSyncing(false);
          }
        }}
      >
        {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
        Auto-Sync "Best Selling" from Orders
      </Button>

      {/* Add new */}
      <form onSubmit={(e) => { e.preventDefault(); if (newName.trim()) addMutation.mutate(newName.trim()); }} className="flex gap-2 mb-6">
        <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Best Sell, Summer Sale..." className="flex-1" />
        <Button type="submit" disabled={!newName.trim() || addMutation.isPending} size="sm" className="gap-1"><Plus className="h-4 w-4" /> Add</Button>
      </form>

      {/* Collections list */}
      <div className="space-y-3">
        {collections.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No collections yet.</p>
        ) : (
          collections.map((col, idx) => (
            <div key={col.id} className={`rounded-lg border p-3 bg-card ${!col.active ? 'opacity-50' : ''}`}>
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  {editingId === col.id ? (
                    <div className="flex items-center gap-1">
                      <Input value={editName} onChange={e => setEditName(e.target.value)} className="h-8 text-sm" autoFocus />
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { if (editName.trim()) updateMutation.mutate({ id: col.id, name: editName.trim() }); }}>
                        <Check className="h-4 w-4 text-green-600" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditingId(null)}><X className="h-4 w-4" /></Button>
                    </div>
                  ) : (
                    <p className="font-medium text-sm">{col.name}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => toggleActive(col.id, col.active)}>
                    {col.active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setEditingId(col.id); setEditName(col.name); }}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => moveCollection(col.id, 'up')} disabled={idx === 0}><ChevronUp className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => moveCollection(col.id, 'down')} disabled={idx === collections.length - 1}><ChevronDown className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(col.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
              <div className="mt-2 flex gap-2 flex-wrap">
                {/* Title Style Controls */}
                <div className="w-full flex gap-2 items-center mb-1">
                  <label className="text-[10px] text-muted-foreground shrink-0">Color</label>
                  <input
                    type="color"
                    defaultValue={col.title_color || '#000000'}
                    className="h-6 w-8 rounded border cursor-pointer"
                    onBlur={async (e) => {
                      await supabase.from('collections').update({ title_color: e.target.value }).eq('id', col.id);
                      qc.invalidateQueries({ queryKey: ['admin-collections'] });
                    }}
                  />
                  <label className="text-[10px] text-muted-foreground shrink-0">Font</label>
                  <Input
                    defaultValue={col.title_font || ''}
                    placeholder="e.g. Playfair Display"
                    className="h-7 text-xs flex-1"
                    onBlur={async (e) => {
                      await supabase.from('collections').update({ title_font: e.target.value || null }).eq('id', col.id);
                      qc.invalidateQueries({ queryKey: ['admin-collections'] });
                    }}
                  />
                  <label className="text-[10px] text-muted-foreground shrink-0">Size</label>
                  <select
                    defaultValue={col.title_size || ''}
                    className="h-7 text-xs w-20 rounded border border-input bg-background px-2"
                    onChange={async (e) => {
                      await supabase.from('collections').update({ title_size: e.target.value || null }).eq('id', col.id);
                      qc.invalidateQueries({ queryKey: ['admin-collections'] });
                    }}
                  >
                    <option value="">Default</option>
                    {Array.from({ length: 100 }, (_, i) => i + 1).map(n => (
                      <option key={n} value={`${n * 0.1 + 0.8}rem`}>{n}</option>
                    ))}
                  </select>
                </div>

                {/* Manage Products Dialog */}
                <Dialog open={managingId === col.id} onOpenChange={(open) => { setManagingId(open ? col.id : null); setSearchProducts(''); }}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="flex-1 text-xs">Manage Products</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md max-h-[80vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                      <DialogTitle>Products in "{managingCollection?.name}"</DialogTitle>
                    </DialogHeader>
                    <Input value={searchProducts} onChange={e => setSearchProducts(e.target.value)} placeholder="Search products..." className="mb-2" />
                    <div className="flex-1 overflow-y-auto space-y-1">
                      {filteredProducts.map(p => {
                        const isSelected = collectionProducts.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            onClick={() => toggleProduct(p.id)}
                            className={`w-full flex items-center gap-3 rounded-md p-2 text-left transition-colors ${isSelected ? 'bg-accent/10 border border-accent' : 'hover:bg-muted border border-transparent'}`}
                          >
                            <Checkbox checked={isSelected} className="pointer-events-none" />
                            {p.image_url && <img src={p.image_url} alt="" className="h-10 w-10 rounded object-cover" />}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{p.name}</p>
                              <p className="text-xs text-muted-foreground">৳{p.price}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Manage Banners Dialog */}
                <Dialog open={bannersId === col.id} onOpenChange={(open) => { setBannersId(open ? col.id : null); }}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="flex-1 text-xs gap-1"><Image className="h-3 w-3" /> Banners</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md max-h-[80vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                      <DialogTitle>Banners in "{bannersCollection?.name}"</DialogTitle>
                    </DialogHeader>
                    <input ref={bannerFileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleBannerUpload(f); }} />
                    <Button variant="outline" className="w-full gap-2 mb-3 text-xs" onClick={() => bannerFileRef.current?.click()} disabled={uploadingBanner}>
                      {uploadingBanner ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</> : <><Upload className="h-4 w-4" /> Add Banner Image</>}
                    </Button>
                    <div className="flex-1 overflow-y-auto space-y-3">
                      {collectionBanners.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-6">No banners yet. Upload one above.</p>
                      ) : (
                        collectionBanners.map((banner) => (
                          <div key={banner.id} className={`rounded-lg border overflow-hidden bg-card ${!banner.active ? 'opacity-50' : ''}`}>
                            <img src={banner.image_url} alt="Banner" className="w-full h-24 object-cover" />
                            <div className="p-2 space-y-1.5">
                              <Input
                                defaultValue={banner.link_url || ''}
                                placeholder="Link URL (optional)"
                                className="h-7 text-xs"
                                onBlur={(e) => updateBannerLink(banner.id, e.target.value)}
                              />
                              <div className="flex items-center gap-1">
                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => toggleBannerActive(banner.id, banner.active)}>
                                  {banner.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                                </Button>
                                <div className="flex-1" />
                                <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteBanner(banner.id)}>
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
