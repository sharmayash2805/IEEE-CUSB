-- Announcements Table
CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_important boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;

-- Policies
CREATE POLICY "Anyone can read announcements" ON public.announcements
  FOR SELECT TO authenticated USING (true);

-- Only admins/core can post announcements (role_weight >= 60)
CREATE POLICY "Core/Admins can post announcements" ON public.announcements
  FOR INSERT TO authenticated WITH CHECK (
    public.get_max_role_weight(auth.uid()) >= 60 AND auth.uid() = author_id
  );

CREATE POLICY "Authors can update their own announcements" ON public.announcements
  FOR UPDATE TO authenticated USING (
    auth.uid() = author_id
  ) WITH CHECK (
    auth.uid() = author_id
  );

CREATE POLICY "Authors can delete their own announcements" ON public.announcements
  FOR DELETE TO authenticated USING (
    auth.uid() = author_id
  );

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.announcements;
