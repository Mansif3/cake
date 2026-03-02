
ALTER TABLE public.site_settings
  ADD COLUMN site_first_name text DEFAULT '',
  ADD COLUMN site_last_name text DEFAULT '',
  ADD COLUMN site_name_first_color text DEFAULT '#1a1a2e',
  ADD COLUMN site_name_last_color text DEFAULT '#c9a84c';
