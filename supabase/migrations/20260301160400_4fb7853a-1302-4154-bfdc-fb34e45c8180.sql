
ALTER TABLE public.site_settings
  ADD COLUMN hero_name_first_font text DEFAULT 'Playfair Display',
  ADD COLUMN hero_name_first_size text DEFAULT '4.5rem',
  ADD COLUMN hero_name_first_color text DEFAULT '#ffffff',
  ADD COLUMN hero_name_last_font text DEFAULT 'Playfair Display',
  ADD COLUMN hero_name_last_size text DEFAULT '4.5rem',
  ADD COLUMN hero_name_last_color text DEFAULT '#c9a84c';
