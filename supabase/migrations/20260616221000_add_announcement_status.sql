CREATE TYPE public.announcement_status AS ENUM ('draft', 'pending_review', 'published');

ALTER TABLE public.announcements 
  ADD COLUMN status public.announcement_status DEFAULT 'published' NOT NULL;
