
CREATE TABLE public.collection_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  collection_id UUID NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  link_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.collection_banners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view collection banners" ON public.collection_banners FOR SELECT USING (true);
CREATE POLICY "Admins can manage collection banners" ON public.collection_banners FOR ALL USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Editors can insert collection banners" ON public.collection_banners FOR INSERT WITH CHECK (has_role(auth.uid(), 'editor'::app_role));
CREATE POLICY "Editors can update collection banners" ON public.collection_banners FOR UPDATE USING (has_role(auth.uid(), 'editor'::app_role));
CREATE POLICY "Editors can delete collection banners" ON public.collection_banners FOR DELETE USING (has_role(auth.uid(), 'editor'::app_role));
