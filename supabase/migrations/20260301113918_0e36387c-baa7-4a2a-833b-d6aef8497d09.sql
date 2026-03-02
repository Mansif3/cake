
-- Allow editors to update order status
DROP POLICY IF EXISTS "Editors can update orders" ON public.orders;
CREATE POLICY "Editors can update orders" ON public.orders
  FOR UPDATE USING (has_role(auth.uid(), 'editor'::app_role));
