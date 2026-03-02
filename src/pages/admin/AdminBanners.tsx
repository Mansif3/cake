import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Plus, Trash2, Loader2, Upload, Eye, EyeOff, ChevronUp, ChevronDown, X } from 'lucide-react';

type Banner = {
  id: string;
  image_url: string;
  link_url: string | null;
  sort_order: number;
  active: boolean;
};

export default function AdminBanners() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: async () => {
      const { data } = await supabase.from('banners').select('*').order('sort_order');
      return (data as Banner[]) || [];
    },
  });

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `banner-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);
      const maxOrder = banners.length > 0 ? Math.max(...banners.map(b => b.sort_order)) + 1 : 0;
      const { error } = await supabase.from('banners').insert({ image_url: urlData.publicUrl, sort_order: maxOrder });
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
      toast.success('Banner added');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const deleteBanner = async (id: string) => {
    await supabase.from('banners').delete().eq('id', id);
    qc.invalidateQueries({ queryKey: ['admin-banners'] });
    toast.success('Banner deleted');
  };

  const toggleActive = async (id: string, active: boolean) => {
    await supabase.from('banners').update({ active: !active }).eq('id', id);
    qc.invalidateQueries({ queryKey: ['admin-banners'] });
  };

  const updateLink = async (id: string, link_url: string) => {
    await supabase.from('banners').update({ link_url: link_url || null }).eq('id', id);
    qc.invalidateQueries({ queryKey: ['admin-banners'] });
  };

  const moveBanner = async (id: string, dir: 'up' | 'down') => {
    const idx = banners.findIndex(b => b.id === id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= banners.length) return;
    const a = banners[idx], b = banners[swapIdx];
    await supabase.from('banners').update({ sort_order: b.sort_order }).eq('id', a.id);
    await supabase.from('banners').update({ sort_order: a.sort_order }).eq('id', b.id);
    qc.invalidateQueries({ queryKey: ['admin-banners'] });
  };

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="max-w-lg">
      <h1 className="mb-6 font-display text-2xl font-bold">Shop Page Banners</h1>
      <p className="text-sm text-muted-foreground mb-4">Upload banner images for the Shop page carousel. They will auto-rotate at the top of the shop.</p>

      {/* Upload button */}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
      <Button variant="outline" className="w-full gap-2 mb-6" onClick={() => fileRef.current?.click()} disabled={uploading}>
        {uploading ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</> : <><Upload className="h-4 w-4" /> Add Banner Image</>}
      </Button>

      {/* Banners list */}
      <div className="space-y-4">
        {banners.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No banners yet. Upload one above.</p>
        ) : (
          banners.map((banner, idx) => (
            <div key={banner.id} className={`rounded-lg border overflow-hidden bg-card ${!banner.active ? 'opacity-50' : ''}`}>
              <img src={banner.image_url} alt="Banner" className="w-full h-32 object-cover" />
              <div className="p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Input
                    defaultValue={banner.link_url || ''}
                    placeholder="Link URL (optional, e.g. /products)"
                    className="flex-1 h-8 text-xs"
                    onBlur={(e) => updateLink(banner.id, e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-1">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => toggleActive(banner.id, banner.active)}>
                    {banner.active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => moveBanner(banner.id, 'up')} disabled={idx === 0}><ChevronUp className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => moveBanner(banner.id, 'down')} disabled={idx === banners.length - 1}><ChevronDown className="h-3.5 w-3.5" /></Button>
                  <div className="flex-1" />
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteBanner(banner.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
