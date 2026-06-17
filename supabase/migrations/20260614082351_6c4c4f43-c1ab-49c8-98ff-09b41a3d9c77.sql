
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
