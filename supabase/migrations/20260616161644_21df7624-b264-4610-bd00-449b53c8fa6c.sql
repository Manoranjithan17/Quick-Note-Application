CREATE TABLE public.notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.notes TO anon, authenticated;
GRANT ALL ON public.notes TO service_role;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read notes" ON public.notes FOR SELECT USING (true);
CREATE POLICY "Anyone can insert notes" ON public.notes FOR INSERT WITH CHECK (char_length(content) > 0 AND char_length(content) <= 5000);
CREATE POLICY "Anyone can delete notes" ON public.notes FOR DELETE USING (true);