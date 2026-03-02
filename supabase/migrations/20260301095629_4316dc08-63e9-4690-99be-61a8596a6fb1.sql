
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS hero_tagline_font text DEFAULT 'DM Sans',
ADD COLUMN IF NOT EXISTS hero_tagline_color text DEFAULT '#c9a84c',
ADD COLUMN IF NOT EXISTS hero_subtitle_font text DEFAULT 'DM Sans',
ADD COLUMN IF NOT EXISTS hero_subtitle_color text DEFAULT '#ffffff';
