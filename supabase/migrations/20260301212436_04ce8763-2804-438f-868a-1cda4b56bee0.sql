
ALTER TABLE public.site_settings
  ADD COLUMN about_email text DEFAULT '',
  ADD COLUMN about_phone text DEFAULT '',
  ADD COLUMN about_address text DEFAULT '',
  ADD COLUMN about_text text DEFAULT '';
