ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'joint_secretary' AFTER 'secretary';

CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('admin','chair','vice_chair','secretary','joint_secretary')
  )
$$;
