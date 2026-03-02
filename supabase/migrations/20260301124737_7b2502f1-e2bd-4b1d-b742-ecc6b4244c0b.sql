ALTER TABLE public.site_settings
  ADD COLUMN navbar_color text DEFAULT '#1a1a2e',
  ADD COLUMN text_color text DEFAULT '#1a1a2e',
  ADD COLUMN card_color text DEFAULT '#ffffff',
  ADD COLUMN footer_color text DEFAULT '#1a1a2e',
  ADD COLUMN secondary_color text DEFAULT '#f5f5f5',
  ADD COLUMN border_color text DEFAULT '#e5e5e5';