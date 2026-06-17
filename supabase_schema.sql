
-- Chapters
CREATE TABLE public.chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.chapters TO anon, authenticated;
GRANT ALL ON public.chapters TO service_role;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Chapters are readable by everyone" ON public.chapters FOR SELECT USING (true);

INSERT INTO public.chapters (slug, name, description) VALUES
  ('general', 'General', 'Branch-wide membership'),
  ('cs', 'Computer Society', 'IEEE Computer Society chapter'),
  ('pes', 'Power & Energy Society', 'IEEE PES chapter'),
  ('ras', 'Robotics & Automation', 'IEEE RAS chapter'),
  ('sps', 'Signal Processing Society', 'IEEE SPS chapter'),
  ('wie', 'Women in Engineering', 'IEEE WIE affinity group');

-- Profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  avatar_url text,
  branch_year text,
  chapter_id uuid REFERENCES public.chapters(id) ON DELETE SET NULL,
  bio text,
  linkedin text,
  github text,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles readable by authenticated users" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Role enum + user_roles
CREATE TYPE public.app_role AS ENUM ('admin','chair','vice_chair','secretary','joint_secretary','chapter_lead','core','volunteer','member');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  chapter_id uuid REFERENCES public.chapters(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role, chapter_id)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read all role assignments" ON public.user_roles FOR SELECT TO authenticated USING (true);

-- Security definer helpers (avoid recursive RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.has_chapter_role(_user_id uuid, _role public.app_role, _chapter_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role AND (chapter_id = _chapter_id OR chapter_id IS NULL)
  )
$$;

CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('admin','chair','vice_chair','secretary','joint_secretary')
  )
$$;

-- Role mutations: admins anywhere, chapter chairs within their chapter
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Chapter chairs manage their chapter roles" ON public.user_roles FOR ALL TO authenticated
  USING (chapter_id IS NOT NULL AND public.has_chapter_role(auth.uid(), 'chair', chapter_id))
  WITH CHECK (chapter_id IS NOT NULL AND public.has_chapter_role(auth.uid(), 'chair', chapter_id));

-- Auto profile + member role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email,'@',1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'member');
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- updated_at trigger for profiles
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER profiles_touch_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Add search_path to trigger fn
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- Lock down execution surface
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.has_chapter_role(uuid, public.app_role, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_admin(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_chapter_role(uuid, public.app_role, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated, service_role;

-- ============ Enums ============
CREATE TYPE public.event_status AS ENUM ('draft','published','completed','cancelled');
CREATE TYPE public.rsvp_status AS ENUM ('going','maybe','declined');

-- ============ Helper: is user organizer of an event's chapter ============
CREATE OR REPLACE FUNCTION public.can_manage_event_chapter(_user_id uuid, _chapter_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_admin(_user_id)
    OR public.has_chapter_role(_user_id, 'chapter_lead', _chapter_id)
    OR public.has_chapter_role(_user_id, 'chair', _chapter_id)
    OR public.has_chapter_role(_user_id, 'core', _chapter_id);
$$;

-- ============ events ============
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid NOT NULL REFERENCES public.chapters(id) ON DELETE RESTRICT,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  flyer_url text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  venue text,
  seats integer,
  status public.event_status NOT NULL DEFAULT 'draft',
  is_flagship boolean NOT NULL DEFAULT false,
  registration_url text,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read published or completed events"
ON public.events FOR SELECT TO authenticated
USING (status IN ('published','completed') OR public.can_manage_event_chapter(auth.uid(), chapter_id));

CREATE POLICY "Organizers insert events in their chapter"
ON public.events FOR INSERT TO authenticated
WITH CHECK (public.can_manage_event_chapter(auth.uid(), chapter_id));

CREATE POLICY "Organizers update events in their chapter"
ON public.events FOR UPDATE TO authenticated
USING (public.can_manage_event_chapter(auth.uid(), chapter_id))
WITH CHECK (public.can_manage_event_chapter(auth.uid(), chapter_id));

CREATE POLICY "Organizers delete events in their chapter"
ON public.events FOR DELETE TO authenticated
USING (public.can_manage_event_chapter(auth.uid(), chapter_id));

CREATE TRIGGER events_touch_updated BEFORE UPDATE ON public.events
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE INDEX events_chapter_status_starts_idx ON public.events (chapter_id, status, starts_at DESC);
CREATE INDEX events_status_starts_idx ON public.events (status, starts_at DESC);

-- ============ event_rsvps ============
CREATE TABLE public.event_rsvps (
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status public.rsvp_status NOT NULL DEFAULT 'going',
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_rsvps TO authenticated;
GRANT ALL ON public.event_rsvps TO service_role;
ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own rsvp"
ON public.event_rsvps FOR ALL TO authenticated
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Organizers read rsvps for their event"
ON public.event_rsvps FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.events e
  WHERE e.id = event_id AND public.can_manage_event_chapter(auth.uid(), e.chapter_id)
));

-- ============ event_checkins ============
CREATE TABLE public.event_checkins (
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  checked_in_at timestamptz NOT NULL DEFAULT now(),
  checked_in_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  PRIMARY KEY (event_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_checkins TO authenticated;
GRANT ALL ON public.event_checkins TO service_role;
ALTER TABLE public.event_checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Organizers manage checkins"
ON public.event_checkins FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.events e
  WHERE e.id = event_id AND public.can_manage_event_chapter(auth.uid(), e.chapter_id)
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.events e
  WHERE e.id = event_id AND public.can_manage_event_chapter(auth.uid(), e.chapter_id)
));

CREATE POLICY "Users read own checkin"
ON public.event_checkins FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- ============ event_reports ============
CREATE TABLE public.event_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL UNIQUE REFERENCES public.events(id) ON DELETE CASCADE,
  summary text,
  photo_urls text[] NOT NULL DEFAULT '{}',
  attendance_count integer,
  published_at timestamptz,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_reports TO authenticated;
GRANT ALL ON public.event_reports TO service_role;
ALTER TABLE public.event_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Read reports if can read event"
ON public.event_reports FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.events e
  WHERE e.id = event_id
    AND (e.status IN ('published','completed') OR public.can_manage_event_chapter(auth.uid(), e.chapter_id))
));

CREATE POLICY "Organizers manage reports"
ON public.event_reports FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.events e
  WHERE e.id = event_id AND public.can_manage_event_chapter(auth.uid(), e.chapter_id)
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.events e
  WHERE e.id = event_id AND public.can_manage_event_chapter(auth.uid(), e.chapter_id)
));

CREATE TRIGGER event_reports_touch_updated BEFORE UPDATE ON public.event_reports
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
REVOKE EXECUTE ON FUNCTION public.can_manage_event_chapter(uuid, uuid) FROM PUBLIC, anon;
