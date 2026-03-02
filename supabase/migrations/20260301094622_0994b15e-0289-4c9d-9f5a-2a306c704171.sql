
ALTER TABLE public.site_settings 
ADD COLUMN IF NOT EXISTS heading_font text DEFAULT 'Playfair Display',
ADD COLUMN IF NOT EXISTS body_font text DEFAULT 'DM Sans';
