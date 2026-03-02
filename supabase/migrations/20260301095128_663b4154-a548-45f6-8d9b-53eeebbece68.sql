
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS hero_image_url text,
ADD COLUMN IF NOT EXISTS hero_tagline text DEFAULT 'New Collection 2026',
ADD COLUMN IF NOT EXISTS hero_subtitle text DEFAULT 'Discover curated styles that define elegance';
