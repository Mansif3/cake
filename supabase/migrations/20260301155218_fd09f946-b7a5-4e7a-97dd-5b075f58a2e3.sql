
ALTER TABLE public.site_settings
  ADD COLUMN site_name_first_font text DEFAULT 'Playfair Display',
  ADD COLUMN site_name_first_size text DEFAULT '1.5rem',
  ADD COLUMN site_name_last_font text DEFAULT 'Playfair Display',
  ADD COLUMN site_name_last_size text DEFAULT '1.5rem';
