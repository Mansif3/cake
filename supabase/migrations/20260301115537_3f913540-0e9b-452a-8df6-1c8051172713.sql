
-- Fix editor update policy with WITH CHECK to restrict field changes
DROP POLICY IF EXISTS "Editors can update orders" ON public.orders;
CREATE POLICY "Editors can update orders" ON public.orders
  FOR UPDATE
  USING (has_role(auth.uid(), 'editor'::app_role))
  WITH CHECK (
    has_role(auth.uid(), 'editor'::app_role)
    AND user_id = (SELECT o.user_id FROM public.orders o WHERE o.id = orders.id)
    AND total_amount = (SELECT o.total_amount FROM public.orders o WHERE o.id = orders.id)
    AND payment_method IS NOT DISTINCT FROM (SELECT o.payment_method FROM public.orders o WHERE o.id = orders.id)
    AND sender_phone IS NOT DISTINCT FROM (SELECT o.sender_phone FROM public.orders o WHERE o.id = orders.id)
    AND trx_id IS NOT DISTINCT FROM (SELECT o.trx_id FROM public.orders o WHERE o.id = orders.id)
    AND shipping_address IS NOT DISTINCT FROM (SELECT o.shipping_address FROM public.orders o WHERE o.id = orders.id)
  );

-- Add length constraints to key text columns
ALTER TABLE public.products
  ADD CONSTRAINT chk_product_name_length CHECK (char_length(name) <= 200),
  ADD CONSTRAINT chk_product_description_length CHECK (description IS NULL OR char_length(description) <= 5000);

ALTER TABLE public.orders
  ADD CONSTRAINT chk_shipping_address_length CHECK (shipping_address IS NULL OR char_length(shipping_address) <= 500),
  ADD CONSTRAINT chk_sender_phone_length CHECK (sender_phone IS NULL OR char_length(sender_phone) <= 20),
  ADD CONSTRAINT chk_trx_id_length CHECK (trx_id IS NULL OR char_length(trx_id) <= 50),
  ADD CONSTRAINT chk_payment_method_length CHECK (payment_method IS NULL OR char_length(payment_method) <= 20),
  ADD CONSTRAINT chk_total_amount_positive CHECK (total_amount >= 0);

ALTER TABLE public.profiles
  ADD CONSTRAINT chk_full_name_length CHECK (full_name IS NULL OR char_length(full_name) <= 100),
  ADD CONSTRAINT chk_phone_length CHECK (phone IS NULL OR char_length(phone) <= 20),
  ADD CONSTRAINT chk_address_length CHECK (address IS NULL OR char_length(address) <= 500);
