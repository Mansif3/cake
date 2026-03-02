import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useState, useEffect, useRef } from 'react';
import { FONT_OPTIONS } from '@/hooks/useSiteSettings';
import { Upload, ImageIcon, X, Plus } from 'lucide-react';

export default function AdminSettings() {
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [form, setForm] = useState({
    site_name: '',
    site_first_name: '',
    site_last_name: '',
    site_name_first_font: 'Playfair Display',
    site_name_first_size: '1.5rem',
    site_name_first_color: '#1a1a2e',
    site_name_last_font: 'Playfair Display',
    site_name_last_size: '1.5rem',
    site_name_last_color: '#c9a84c',
    hero_name_first_font: 'Playfair Display',
    hero_name_first_size: '4.5rem',
    hero_name_first_color: '#ffffff',
    hero_name_last_font: 'Playfair Display',
    hero_name_last_size: '4.5rem',
    hero_name_last_color: '#c9a84c',
    primary_color: '#1e2235',
    accent_color: '#b8912f',
    background_color: '#fafafa',
    navbar_color: '#1a1a2e',
    text_color: '#1a1a2e',
    card_color: '#ffffff',
    footer_color: '#1a1a2e',
    secondary_color: '#f5f5f5',
    border_color: '#e5e5e5',
    heading_font: 'Playfair Display',
    body_font: 'DM Sans',
    logo_url: '',
    hero_image_url: '',
    hero_tagline: 'New Collection 2026',
    hero_tagline_font: 'DM Sans',
    hero_tagline_color: '#c9a84c',
    hero_subtitle: 'Discover curated styles that define elegance',
    hero_subtitle_font: 'DM Sans',
    hero_subtitle_color: '#ffffff',
    whatsapp_number: '',
    featured_label: 'Curated For You',
    featured_label_font: 'DM Sans',
    featured_label_color: '',
    featured_heading: 'Latest Arrivals',
    featured_heading_font: 'Playfair Display',
    featured_heading_color: '',
    delivery_charge: '0',
    payment_methods: [{ name: 'Bkash', number: '' }, { name: 'Nagad', number: '' }, { name: 'Upay', number: '' }, { name: 'Rocket', number: '' }] as { name: string; number: string }[],
    about_email: '',
    about_phone: '',
    about_address: '',
    about_text: '',
    show_gender_filter: true,
    service_highlights: [
      { icon: 'Truck', label: 'Cash On Delivery' },
      { icon: 'RotateCcw', label: 'Instant Return' },
      { icon: 'Clock', label: 'Fast Delivery' },
      { icon: 'BadgePercent', label: 'Best Price Deal' },
    ] as { icon: string; label: string }[],
  });

  const { data: settings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const { data } = await supabase.from('site_settings').select('*').limit(1).single();
      return data;
    },
  });

  useEffect(() => {
    if (settings) {
      const s = settings as any;
      setForm({
        site_name: s.site_name ?? '',
        site_first_name: s.site_first_name ?? '',
        site_last_name: s.site_last_name ?? '',
        site_name_first_font: s.site_name_first_font ?? 'Playfair Display',
        site_name_first_size: s.site_name_first_size ?? '1.5rem',
        site_name_first_color: s.site_name_first_color ?? '#1a1a2e',
        site_name_last_font: s.site_name_last_font ?? 'Playfair Display',
        site_name_last_size: s.site_name_last_size ?? '1.5rem',
        site_name_last_color: s.site_name_last_color ?? '#c9a84c',
        hero_name_first_font: s.hero_name_first_font ?? 'Playfair Display',
        hero_name_first_size: s.hero_name_first_size ?? '4.5rem',
        hero_name_first_color: s.hero_name_first_color ?? '#ffffff',
        hero_name_last_font: s.hero_name_last_font ?? 'Playfair Display',
        hero_name_last_size: s.hero_name_last_size ?? '4.5rem',
        hero_name_last_color: s.hero_name_last_color ?? '#c9a84c',
        primary_color: s.primary_color ?? '#1e2235',
        accent_color: s.accent_color ?? '#b8912f',
        background_color: s.background_color ?? '#fafafa',
        navbar_color: s.navbar_color ?? '#1a1a2e',
        text_color: s.text_color ?? '#1a1a2e',
        card_color: s.card_color ?? '#ffffff',
        footer_color: s.footer_color ?? '#1a1a2e',
        secondary_color: s.secondary_color ?? '#f5f5f5',
        border_color: s.border_color ?? '#e5e5e5',
        heading_font: s.heading_font ?? 'Playfair Display',
        body_font: s.body_font ?? 'DM Sans',
        logo_url: s.logo_url ?? '',
        hero_image_url: s.hero_image_url ?? '',
        hero_tagline: s.hero_tagline ?? 'New Collection 2026',
        hero_tagline_font: s.hero_tagline_font ?? 'DM Sans',
        hero_tagline_color: s.hero_tagline_color ?? '#c9a84c',
        hero_subtitle: s.hero_subtitle ?? 'Discover curated styles that define elegance',
        hero_subtitle_font: s.hero_subtitle_font ?? 'DM Sans',
        hero_subtitle_color: s.hero_subtitle_color ?? '#ffffff',
        whatsapp_number: s.whatsapp_number ?? '',
        featured_label: s.featured_label ?? 'Curated For You',
        featured_label_font: s.featured_label_font ?? 'DM Sans',
        featured_label_color: s.featured_label_color ?? '',
        featured_heading: s.featured_heading ?? 'Latest Arrivals',
        featured_heading_font: s.featured_heading_font ?? 'Playfair Display',
        featured_heading_color: s.featured_heading_color ?? '',
        delivery_charge: String(s.delivery_charge ?? '0'),
        payment_methods: (s.payment_methods as any[]) ?? [{ name: 'Bkash', number: '' }],
        about_email: s.about_email ?? '',
        about_phone: s.about_phone ?? '',
        about_address: s.about_address ?? '',
        about_text: s.about_text ?? '',
        show_gender_filter: s.show_gender_filter ?? true,
        service_highlights: (s.service_highlights as any[]) ?? [
          { icon: 'Truck', label: 'Cash On Delivery' },
          { icon: 'RotateCcw', label: 'Instant Return' },
          { icon: 'Clock', label: 'Fast Delivery' },
          { icon: 'BadgePercent', label: 'Best Price Deal' },
        ],
      });
    }
  }, [settings]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `hero-banner-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);
      setForm(f => ({ ...f, hero_image_url: urlData.publicUrl }));
      toast.success('Image uploaded');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!settings) return;
      const payload = { ...form, delivery_charge: Number(form.delivery_charge) || 0, payment_methods: form.payment_methods };
      const { error } = await supabase.from('site_settings').update(payload as any).eq('id', settings.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['site-settings'] });
      toast.success('Settings saved');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="max-w-lg">
      <h1 className="mb-6 font-display text-2xl font-bold">Site Settings</h1>
      <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-6">
        
        {/* Branding */}
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">Branding</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>First Name</Label>
              <div className="flex items-center gap-1">
                <Input value={form.site_first_name} onChange={e => setForm({ ...form, site_first_name: e.target.value })} placeholder="Fashion" />
                <input type="color" value={form.site_name_first_color} onChange={e => setForm({ ...form, site_name_first_color: e.target.value })} className="h-9 w-9 shrink-0 cursor-pointer rounded border-0 p-0" />
              </div>
            </div>
            <div>
              <Label>Last Name</Label>
              <div className="flex items-center gap-1">
                <Input value={form.site_last_name} onChange={e => setForm({ ...form, site_last_name: e.target.value })} placeholder="House" />
                <input type="color" value={form.site_name_last_color} onChange={e => setForm({ ...form, site_name_last_color: e.target.value })} className="h-9 w-9 shrink-0 cursor-pointer rounded border-0 p-0" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">First Name Font</Label>
              <Select value={form.site_name_first_font} onValueChange={v => setForm({ ...form, site_name_first_font: v })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>{FONT_OPTIONS.map(f => (<SelectItem key={f} value={f}>{f}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">First Name Size</Label>
              <Select value={form.site_name_first_size} onValueChange={v => setForm({ ...form, site_name_first_size: v })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['1rem', '1.25rem', '1.5rem', '1.75rem', '2rem', '2.5rem', '3rem'].map(s => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Last Name Font</Label>
              <Select value={form.site_name_last_font} onValueChange={v => setForm({ ...form, site_name_last_font: v })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>{FONT_OPTIONS.map(f => (<SelectItem key={f} value={f}>{f}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Last Name Size</Label>
              <Select value={form.site_name_last_size} onValueChange={v => setForm({ ...form, site_name_last_size: v })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['1rem', '1.25rem', '1.5rem', '1.75rem', '2rem', '2.5rem', '3rem'].map(s => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {/* Name preview */}
          <p className="mt-1">
            <span style={{ fontFamily: `"${form.site_name_first_font}", serif`, fontSize: form.site_name_first_size, color: form.site_name_first_color }}>{form.site_first_name || 'First'}</span>
            <span style={{ fontFamily: `"${form.site_name_last_font}", serif`, fontSize: form.site_name_last_size, color: form.site_name_last_color }}> {form.site_last_name || 'Last'}</span>
          </p>
          <div>
            <Label>Logo</Label>
            <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setUploadingLogo(true);
              try {
                const ext = file.name.split('.').pop();
                const fileName = `logo-${Date.now()}.${ext}`;
                const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file, { upsert: true });
                if (uploadError) throw uploadError;
                const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);
                setForm(f => ({ ...f, logo_url: urlData.publicUrl }));
                toast.success('Logo uploaded');
              } catch (err: any) {
                toast.error(err.message);
              } finally {
                setUploadingLogo(false);
              }
            }} />
            <div className="mt-1 space-y-2">
              {form.logo_url && (
                <div className="flex items-center gap-3">
                  <img src={form.logo_url} alt="Logo preview" className="h-12 w-auto rounded border object-contain bg-white p-1" />
                  <Button type="button" variant="ghost" size="icon" onClick={() => setForm(f => ({ ...f, logo_url: '' }))}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <Button type="button" variant="outline" className="w-full gap-2" onClick={() => logoInputRef.current?.click()} disabled={uploadingLogo}>
                {uploadingLogo ? 'Uploading...' : <><ImageIcon className="h-4 w-4" /> {form.logo_url ? 'Change Logo' : 'Upload Logo'}</>}
              </Button>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">Hero Banner</h3>

          {/* Hero Name Settings */}
          <div className="space-y-3 rounded-md border p-3 bg-muted/30">
            <Label className="font-medium">Hero Name Display</Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">First Name</Label>
                <div className="flex items-center gap-1">
                  <Input value={form.site_first_name} onChange={e => setForm({ ...form, site_first_name: e.target.value })} placeholder="Fahim" className="h-8 text-xs" />
                  <input type="color" value={form.hero_name_first_color} onChange={e => setForm({ ...form, hero_name_first_color: e.target.value })} className="h-8 w-8 shrink-0 cursor-pointer rounded border-0 p-0" />
                </div>
              </div>
              <div>
                <Label className="text-xs">Last Name</Label>
                <div className="flex items-center gap-1">
                  <Input value={form.site_last_name} onChange={e => setForm({ ...form, site_last_name: e.target.value })} placeholder="Fashion House" className="h-8 text-xs" />
                  <input type="color" value={form.hero_name_last_color} onChange={e => setForm({ ...form, hero_name_last_color: e.target.value })} className="h-8 w-8 shrink-0 cursor-pointer rounded border-0 p-0" />
                </div>
              </div>
              <div>
                <Label className="text-xs">First Name Font</Label>
                <Select value={form.hero_name_first_font} onValueChange={v => setForm({ ...form, hero_name_first_font: v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{FONT_OPTIONS.map(f => (<SelectItem key={f} value={f}>{f}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">First Name Size</Label>
                <Select value={form.hero_name_first_size} onValueChange={v => setForm({ ...form, hero_name_first_size: v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['2rem', '2.5rem', '3rem', '3.5rem', '4rem', '4.5rem', '5rem', '6rem'].map(s => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Last Name Font</Label>
                <Select value={form.hero_name_last_font} onValueChange={v => setForm({ ...form, hero_name_last_font: v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{FONT_OPTIONS.map(f => (<SelectItem key={f} value={f}>{f}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Last Name Size</Label>
                <Select value={form.hero_name_last_size} onValueChange={v => setForm({ ...form, hero_name_last_size: v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['2rem', '2.5rem', '3rem', '3.5rem', '4rem', '4.5rem', '5rem', '6rem'].map(s => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {/* Hero name preview - inline */}
            <div className="mt-2 rounded-md bg-primary/90 p-4 text-center whitespace-nowrap overflow-hidden">
              <span style={{ fontFamily: `"${form.hero_name_first_font}", serif`, fontSize: form.hero_name_first_size, color: form.hero_name_first_color, fontWeight: 700 }}>{form.site_first_name || 'First'}</span>
              <span> </span>
              <span style={{ fontFamily: `"${form.hero_name_last_font}", serif`, fontSize: form.hero_name_last_size, color: form.hero_name_last_color, fontWeight: 700 }}>{form.site_last_name || 'Last'}</span>
            </div>
          </div>
          <div>
            <Label>Hero Image</Label>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            <div className="mt-1 space-y-2">
              {form.hero_image_url && (
                <div className="relative">
                  <img src={form.hero_image_url} alt="Hero preview" className="h-32 w-full rounded-md object-cover" />
                  <Button type="button" variant="ghost" size="icon" className="absolute top-1 right-1 bg-background/80 hover:bg-destructive hover:text-destructive-foreground h-7 w-7" onClick={() => setForm(f => ({ ...f, hero_image_url: '' }))}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : <><Upload className="h-4 w-4" /> {form.hero_image_url ? 'Change Image' : 'Upload Image'}</>}
              </Button>
            </div>
          </div>
          <div>
            <Label>Tagline</Label>
            <Input value={form.hero_tagline} onChange={e => setForm({ ...form, hero_tagline: e.target.value })} placeholder="New Collection 2026" />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-muted-foreground">Font</Label>
                <Select value={form.hero_tagline_font} onValueChange={v => setForm({ ...form, hero_tagline_font: v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{FONT_OPTIONS.map(f => (<SelectItem key={f} value={f}>{f}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Color</Label>
                <div className="flex items-center gap-1">
                  <input type="color" value={form.hero_tagline_color} onChange={e => setForm({ ...form, hero_tagline_color: e.target.value })} className="h-8 w-8 cursor-pointer rounded border-0 p-0" />
                  <Input value={form.hero_tagline_color} onChange={e => setForm({ ...form, hero_tagline_color: e.target.value })} className="h-8 font-mono text-xs" />
                </div>
              </div>
            </div>
            <p className="mt-1 text-sm uppercase tracking-widest" style={{ fontFamily: `"${form.hero_tagline_font}", sans-serif`, color: form.hero_tagline_color }}>{form.hero_tagline || 'Preview'}</p>
          </div>
          <div>
            <Label>Subtitle</Label>
            <Textarea value={form.hero_subtitle} onChange={e => setForm({ ...form, hero_subtitle: e.target.value })} placeholder="Discover curated styles that define elegance" rows={2} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-muted-foreground">Font</Label>
                <Select value={form.hero_subtitle_font} onValueChange={v => setForm({ ...form, hero_subtitle_font: v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{FONT_OPTIONS.map(f => (<SelectItem key={f} value={f}>{f}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Color</Label>
                <div className="flex items-center gap-1">
                  <input type="color" value={form.hero_subtitle_color} onChange={e => setForm({ ...form, hero_subtitle_color: e.target.value })} className="h-8 w-8 cursor-pointer rounded border-0 p-0" />
                  <Input value={form.hero_subtitle_color} onChange={e => setForm({ ...form, hero_subtitle_color: e.target.value })} className="h-8 font-mono text-xs" />
                </div>
              </div>
            </div>
            <p className="mt-1 text-base" style={{ fontFamily: `"${form.hero_subtitle_font}", sans-serif`, color: form.hero_subtitle_color }}>{form.hero_subtitle || 'Preview'}</p>
          </div>
        </div>


        {/* Colors */}
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">Colors</h3>
          <div className="grid grid-cols-2 gap-4">
            {([
              ['primary_color', 'Primary'],
              ['accent_color', 'Accent'],
              ['background_color', 'Background'],
              ['navbar_color', 'Navbar'],
              ['text_color', 'Text'],
              ['card_color', 'Card'],
              ['footer_color', 'Footer'],
              ['secondary_color', 'Secondary'],
              ['border_color', 'Border'],
            ] as const).map(([key, label]) => (
              <div key={key}>
                <Label>{label} Color</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input type="color" value={(form as any)[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="h-10 w-10 cursor-pointer rounded border-0 p-0" />
                  <Input value={(form as any)[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="font-mono text-sm" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {([
              ['primary_color', 'Primary', true],
              ['accent_color', 'Accent', false],
              ['background_color', 'Background', false],
              ['navbar_color', 'Navbar', true],
              ['text_color', 'Text', false],
              ['card_color', 'Card', false],
              ['footer_color', 'Footer', true],
              ['secondary_color', 'Secondary', false],
              ['border_color', 'Border', false],
            ] as const).map(([key, label, light]) => (
              <div key={key} className="h-10 flex-1 min-w-[80px] rounded-md flex items-center justify-center text-xs font-medium border" style={{ backgroundColor: (form as any)[key], color: light ? '#fff' : '#000' }}>{label}</div>
            ))}
          </div>
        </div>

        {/* Fonts */}
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">Fonts</h3>
          <div>
            <Label>Heading Font</Label>
            <Select value={form.heading_font} onValueChange={v => setForm({ ...form, heading_font: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map(f => (<SelectItem key={f} value={f}>{f}</SelectItem>))}
              </SelectContent>
            </Select>
            <p className="mt-1 text-2xl" style={{ fontFamily: `"${form.heading_font}", serif` }}>Preview Heading</p>
          </div>
          <div>
            <Label>Body Font</Label>
            <Select value={form.body_font} onValueChange={v => setForm({ ...form, body_font: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map(f => (<SelectItem key={f} value={f}>{f}</SelectItem>))}
              </SelectContent>
            </Select>
            <p className="mt-1 text-base" style={{ fontFamily: `"${form.body_font}", sans-serif` }}>Preview body text looks like this.</p>
          </div>
        </div>

        {/* Gender Filter Toggle */}
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">Gender Filter</h3>
          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={form.show_gender_filter}
                onChange={e => setForm({ ...form, show_gender_filter: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-muted rounded-full peer peer-checked:bg-accent transition-colors after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-background after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
            </label>
            <span className="text-sm text-muted-foreground">Show Men/Women filter on shop page & product form</span>
          </div>
        </div>

        {/* Service Highlights */}
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">Service Highlights</h3>
          <p className="text-xs text-muted-foreground">Edit the 4 feature badges shown on the homepage (icon name + label).</p>
          <div className="space-y-3">
            {form.service_highlights.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground w-4">{idx + 1}.</span>
                <select
                  value={item.icon}
                  onChange={e => {
                    const updated = [...form.service_highlights];
                    updated[idx] = { ...updated[idx], icon: e.target.value };
                    setForm({ ...form, service_highlights: updated });
                  }}
                  className="h-8 text-xs w-32 rounded border border-input bg-background px-2"
                >
                  {['Truck', 'RotateCcw', 'Clock', 'BadgePercent', 'ShieldCheck', 'Heart', 'Star', 'Gift', 'Zap', 'CreditCard', 'Package', 'ThumbsUp', 'Award', 'Headphones', 'Lock'].map(ic => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </select>
                <Input
                  value={item.label}
                  onChange={e => {
                    const updated = [...form.service_highlights];
                    updated[idx] = { ...updated[idx], label: e.target.value };
                    setForm({ ...form, service_highlights: updated });
                  }}
                  className="h-8 text-xs flex-1"
                  placeholder="Label text"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">WhatsApp</h3>
          <div><Label>WhatsApp Link or Number</Label><Input value={form.whatsapp_number} onChange={e => setForm({ ...form, whatsapp_number: e.target.value })} placeholder="https://wa.me/+880XXXXXXXXXX" /></div>
        </div>

        {/* Delivery Charge */}
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">Delivery Charge</h3>
          <div>
            <Label>Delivery Charge (৳)</Label>
            <Input type="number" min="0" value={form.delivery_charge} onChange={e => setForm({ ...form, delivery_charge: e.target.value })} placeholder="0" />
            <p className="text-xs text-muted-foreground mt-1">Set to 0 for free delivery</p>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">Payment Methods</h3>
          {form.payment_methods.map((pm, idx) => (
            <div key={idx} className="flex items-end gap-2">
              <div className="flex-1">
                <Label>Method Name</Label>
                <Input value={pm.name} onChange={e => {
                  const updated = [...form.payment_methods];
                  updated[idx] = { ...updated[idx], name: e.target.value };
                  setForm({ ...form, payment_methods: updated });
                }} placeholder="e.g. Bkash" />
              </div>
              <div className="flex-1">
                <Label>Number</Label>
                <Input value={pm.number} onChange={e => {
                  const updated = [...form.payment_methods];
                  updated[idx] = { ...updated[idx], number: e.target.value };
                  setForm({ ...form, payment_methods: updated });
                }} placeholder="01XXXXXXXXX" />
              </div>
              <Button type="button" variant="outline" size="icon" className="shrink-0 text-destructive hover:bg-destructive/10" onClick={() => {
                setForm({ ...form, payment_methods: form.payment_methods.filter((_, i) => i !== idx) });
              }}><X className="h-4 w-4" /></Button>
            </div>
          ))}
          <Button type="button" variant="outline" className="w-full gap-2" onClick={() => {
            setForm({ ...form, payment_methods: [...form.payment_methods, { name: '', number: '' }] });
          }}><Plus className="h-4 w-4" /> Add Payment Method</Button>
        </div>

        {/* About Section */}
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">About / Contact Info</h3>
          <div>
            <Label>About Text</Label>
            <Textarea value={form.about_text} onChange={e => setForm({ ...form, about_text: e.target.value })} placeholder="A short description about your store..." rows={3} />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={form.about_email} onChange={e => setForm({ ...form, about_email: e.target.value })} placeholder="support@example.com" />
          </div>
          <div>
            <Label>Phone</Label>
            <Input value={form.about_phone} onChange={e => setForm({ ...form, about_phone: e.target.value })} placeholder="+880XXXXXXXXXX" />
          </div>
          <div>
            <Label>Address</Label>
            <Input value={form.about_address} onChange={e => setForm({ ...form, about_address: e.target.value })} placeholder="123 Fashion Street, Dhaka" />
          </div>
        </div>

        <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-gold-dark" disabled={saveMutation.isPending}>
          {saveMutation.isPending ? 'Saving...' : 'Save Settings'}
        </Button>
      </form>
    </div>
  );
}
