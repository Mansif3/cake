-- Add a JSONB column to store color-to-image mapping e.g. {"White": "url1", "Black": "url2"}
ALTER TABLE public.products ADD COLUMN color_images jsonb DEFAULT '{}'::jsonb;