
-- Auto-reply rules table
CREATE TABLE public.auto_replies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  keyword TEXT NOT NULL,
  response TEXT NOT NULL,
  match_type TEXT NOT NULL DEFAULT 'contains' CHECK (match_type IN ('contains', 'exact', 'starts_with')),
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.auto_replies ENABLE ROW LEVEL SECURITY;

-- Anyone can read (needed for auto-reply logic)
CREATE POLICY "Anyone can view auto replies"
  ON public.auto_replies FOR SELECT
  USING (true);

-- Only admins can manage
CREATE POLICY "Admins can manage auto replies"
  ON public.auto_replies FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Editors can also manage
CREATE POLICY "Editors can insert auto replies"
  ON public.auto_replies FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'editor'::app_role));

CREATE POLICY "Editors can update auto replies"
  ON public.auto_replies FOR UPDATE
  USING (has_role(auth.uid(), 'editor'::app_role));

CREATE POLICY "Editors can delete auto replies"
  ON public.auto_replies FOR DELETE
  USING (has_role(auth.uid(), 'editor'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_auto_replies_updated_at
  BEFORE UPDATE ON public.auto_replies
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();
