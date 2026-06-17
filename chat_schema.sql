-- Chat Channels
CREATE TABLE public.channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  is_private boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Channel Members (for private channels)
CREATE TABLE public.channel_members (
  channel_id uuid NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (channel_id, user_id)
);

-- Chat Messages
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id uuid NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.channels TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.channel_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.messages TO authenticated;

-- Policies for Channels
CREATE POLICY "Public channels are visible to all" ON public.channels
  FOR SELECT TO authenticated USING (NOT is_private);

CREATE POLICY "Private channels visible to members" ON public.channels
  FOR SELECT TO authenticated USING (
    is_private AND EXISTS (
      SELECT 1 FROM public.channel_members WHERE channel_id = id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Admins/core can create public channels" ON public.channels
  FOR INSERT TO authenticated WITH CHECK (
    is_private OR public.get_max_role_weight(auth.uid()) >= 60
  );

-- Policies for Channel Members
CREATE POLICY "Users can see all channel members" ON public.channel_members
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can join channels" ON public.channel_members
  FOR INSERT TO authenticated WITH CHECK (true);

-- Policies for Messages
CREATE POLICY "Read messages in visible channels" ON public.messages
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.channels c WHERE c.id = channel_id AND NOT c.is_private) OR
    EXISTS (SELECT 1 FROM public.channel_members cm WHERE cm.channel_id = messages.channel_id AND cm.user_id = auth.uid())
  );

CREATE POLICY "Post messages to visible channels" ON public.messages
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = user_id AND (
      EXISTS (SELECT 1 FROM public.channels c WHERE c.id = channel_id AND NOT c.is_private) OR
      EXISTS (SELECT 1 FROM public.channel_members cm WHERE cm.channel_id = messages.channel_id AND cm.user_id = auth.uid())
    )
  );

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- Default Channels
INSERT INTO public.channels (name, description, is_private) VALUES ('general', 'General discussion for all chapter members.', false);
INSERT INTO public.channels (name, description, is_private) VALUES ('core-team', 'Private discussion for Core team members and above.', true);
