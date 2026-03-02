
-- Collections (e.g., "Best Sell", "New Arrivals", "Summer Sale")
CREATE TABLE public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Junction table: assign products to collections
CREATE TABLE public.collection_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(collection_id, product_id)
);

-- Banners for homepage carousel
CREATE TABLE public.banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  link_url text,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

-- Collections policies
CREATE POLICY "Anyone can view active collections" ON public.collections FOR SELECT USING (true);
CREATE POLICY "Admins can manage collections" ON public.collections FOR ALL USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Editors can insert collections" ON public.collections FOR INSERT WITH CHECK (has_role(auth.uid(), 'editor'));
CREATE POLICY "Editors can update collections" ON public.collections FOR UPDATE USING (has_role(auth.uid(), 'editor'));

-- Collection products policies
CREATE POLICY "Anyone can view collection products" ON public.collection_products FOR SELECT USING (true);
CREATE POLICY "Admins can manage collection products" ON public.collection_products FOR ALL USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Editors can insert collection products" ON public.collection_products FOR INSERT WITH CHECK (has_role(auth.uid(), 'editor'));
CREATE POLICY "Editors can update collection products" ON public.collection_products FOR UPDATE USING (has_role(auth.uid(), 'editor'));
CREATE POLICY "Editors can delete collection products" ON public.collection_products FOR DELETE USING (has_role(auth.uid(), 'editor'));

-- Banners policies
CREATE POLICY "Anyone can view active banners" ON public.banners FOR SELECT USING (true);
CREATE POLICY "Admins can manage banners" ON public.banners FOR ALL USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Editors can insert banners" ON public.banners FOR INSERT WITH CHECK (has_role(auth.uid(), 'editor'));
CREATE POLICY "Editors can update banners" ON public.banners FOR UPDATE USING (has_role(auth.uid(), 'editor'));

-- Triggers
CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON public.collections FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_banners_updated_at BEFORE UPDATE ON public.banners FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
