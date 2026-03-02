
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS featured_label TEXT DEFAULT 'Curated For You',
  ADD COLUMN IF NOT EXISTS featured_label_font TEXT DEFAULT 'DM Sans',
  ADD COLUMN IF NOT EXISTS featured_label_color TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS featured_heading TEXT DEFAULT 'Latest Arrivals',
  ADD COLUMN IF NOT EXISTS featured_heading_font TEXT DEFAULT 'Playfair Display',
  ADD COLUMN IF NOT EXISTS featured_heading_color TEXT DEFAULT NULL;
