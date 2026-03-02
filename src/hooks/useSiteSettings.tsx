import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

type SiteSettings = {
  site_name: string;
  site_first_name: string | null;
  site_last_name: string | null;
  site_name_first_font: string | null;
  site_name_first_size: string | null;
  site_name_first_color: string | null;
  site_name_last_font: string | null;
  site_name_last_size: string | null;
  site_name_last_color: string | null;
  hero_name_first_font: string | null;
  hero_name_first_size: string | null;
  hero_name_first_color: string | null;
  hero_name_last_font: string | null;
  hero_name_last_size: string | null;
  hero_name_last_color: string | null;
  primary_color: string | null;
  accent_color: string | null;
  background_color: string | null;
  navbar_color: string | null;
  text_color: string | null;
  card_color: string | null;
  footer_color: string | null;
  secondary_color: string | null;
  border_color: string | null;
  heading_font: string | null;
  body_font: string | null;
  logo_url: string | null;
  hero_image_url: string | null;
  hero_tagline: string | null;
  hero_tagline_font: string | null;
  hero_tagline_color: string | null;
  hero_subtitle: string | null;
  hero_subtitle_font: string | null;
  hero_subtitle_color: string | null;
  whatsapp_number: string | null;
  bkash_number: string | null;
  nagad_number: string | null;
  upay_number: string | null;
  rocket_number: string | null;
  featured_label: string | null;
  featured_label_font: string | null;
  featured_label_color: string | null;
  featured_heading: string | null;
  featured_heading_font: string | null;
  featured_heading_color: string | null;
  about_email: string | null;
  about_phone: string | null;
  about_address: string | null;
  about_text: string | null;
  show_gender_filter: boolean;
  service_highlights: { icon: string; label: string }[];
};

const defaults: SiteSettings = {
  site_name: 'FashionHouse',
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
  primary_color: null,
  accent_color: null,
  background_color: null,
  navbar_color: null,
  text_color: null,
  card_color: null,
  footer_color: null,
  secondary_color: null,
  border_color: null,
  heading_font: 'Playfair Display',
  body_font: 'DM Sans',
  logo_url: null,
  hero_image_url: null,
  hero_tagline: 'New Collection 2026',
  hero_tagline_font: 'DM Sans',
  hero_tagline_color: '#c9a84c',
  hero_subtitle: 'Discover curated styles that define elegance',
  hero_subtitle_font: 'DM Sans',
  hero_subtitle_color: '#ffffff',
  whatsapp_number: null,
  bkash_number: null,
  nagad_number: null,
  upay_number: null,
  rocket_number: null,
  featured_label: 'Curated For You',
  featured_label_font: 'DM Sans',
  featured_label_color: null,
  featured_heading: 'Latest Arrivals',
  featured_heading_font: 'Playfair Display',
  featured_heading_color: null,
  about_email: null,
  about_phone: null,
  about_address: null,
  about_text: null,
  show_gender_filter: true,
  service_highlights: [
    { icon: 'Truck', label: 'Cash On Delivery' },
    { icon: 'RotateCcw', label: 'Instant Return' },
    { icon: 'Clock', label: 'Fast Delivery' },
    { icon: 'BadgePercent', label: 'Best Price Deal' },
  ],
};

const SiteSettingsContext = createContext<SiteSettings>(defaults);

const FONT_OPTIONS = [
  'DM Sans', 'Playfair Display', 'Inter', 'Poppins', 'Lora', 'Montserrat',
  'Roboto', 'Open Sans', 'Raleway', 'Oswald', 'Merriweather', 'Nunito',
  // Bangla fonts
  'Noto Sans Bengali', 'Hind Siliguri', 'Baloo Da 2', 'Galada', 'Noto Serif Bengali',
  'Tiro Bangla', 'Anek Bangla',
];

function loadGoogleFont(font: string) {
  const id = `gfont-${font.replace(/\s/g, '-')}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}:wght@300;400;500;600;700;800;900&display=swap`;
  document.head.appendChild(link);
}

function hexToHsl(hex: string): string | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const { data: settings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const { data } = await supabase.from('site_settings').select('*').limit(1).single();
      return data;
    },
    staleTime: 1000 * 60 * 5,
  });

  const merged: SiteSettings = {
    ...defaults,
    ...settings,
    service_highlights: Array.isArray(settings?.service_highlights) ? settings.service_highlights as any : defaults.service_highlights,
  };

  useEffect(() => {
    const root = document.documentElement;
    const applyColor = (prop: string, hex: string | null, extras?: string[]) => {
      if (!hex) return;
      const hsl = hexToHsl(hex);
      if (hsl) {
        root.style.setProperty(prop, hsl);
        extras?.forEach(e => root.style.setProperty(e, hsl));
      }
    };
    const applyWithForeground = (prop: string, hex: string | null) => {
      if (!hex) return;
      const hsl = hexToHsl(hex);
      if (hsl) {
        root.style.setProperty(prop, hsl);
        // auto foreground: light bg → dark text, dark bg → light text
        const l = parseInt(hsl.split('%')[1] || '50');
        const fg = l > 55 ? '230 25% 10%' : '0 0% 100%';
        root.style.setProperty(`${prop}-foreground`, fg);
      }
    };
    applyColor('--primary', merged.primary_color);
    applyColor('--accent', merged.accent_color, ['--gold', '--ring']);
    applyColor('--background', merged.background_color);
    applyWithForeground('--navbar', merged.navbar_color);
    applyColor('--foreground', merged.text_color);
    applyColor('--card', merged.card_color, ['--popover']);
    applyWithForeground('--footer', merged.footer_color);
    applyColor('--secondary', merged.secondary_color);
    applyColor('--border', merged.border_color, ['--input']);

    if (merged.heading_font) {
      loadGoogleFont(merged.heading_font);
      root.style.setProperty('--font-display', `"${merged.heading_font}", serif`);
    }
    if (merged.body_font) {
      loadGoogleFont(merged.body_font);
      root.style.setProperty('--font-sans', `"${merged.body_font}", sans-serif`);
    }
    const fonts = [merged.site_name_first_font, merged.site_name_last_font, merged.hero_name_first_font, merged.hero_name_last_font];
    fonts.forEach(f => f && loadGoogleFont(f));
  }, [merged]);

  return (
    <SiteSettingsContext.Provider value={merged}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export { FONT_OPTIONS, loadGoogleFont };
