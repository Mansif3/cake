
-- Add gender column to products
ALTER TABLE public.products ADD COLUMN gender text DEFAULT NULL;

-- Add index for filtering
CREATE INDEX idx_products_gender ON public.products(gender);
