
-- Add SKU field to products
ALTER TABLE public.products ADD COLUMN sku text;
CREATE UNIQUE INDEX idx_products_sku_unique ON public.products (sku) WHERE sku IS NOT NULL AND sku != '';

-- Add previous_price field for strike-through pricing
ALTER TABLE public.products ADD COLUMN previous_price numeric DEFAULT NULL;

-- Add soft-delete columns for editor delete requests
ALTER TABLE public.products ADD COLUMN deleted_at timestamp with time zone DEFAULT NULL;
ALTER TABLE public.products ADD COLUMN deleted_by uuid DEFAULT NULL;

-- Update RLS: editors can manage products (insert, update) but soft-delete only
CREATE POLICY "Editors can insert products"
ON public.products FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'editor'::app_role));

CREATE POLICY "Editors can update products"
ON public.products FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'editor'::app_role));

-- Update the public select policy to hide soft-deleted products from non-admins
DROP POLICY "Anyone can view products" ON public.products;
CREATE POLICY "Anyone can view active products"
ON public.products FOR SELECT
USING (deleted_at IS NULL OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'editor'::app_role));
