-- Role Weight Function
CREATE OR REPLACE FUNCTION public.role_weight(_role public.app_role)
RETURNS integer LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE _role
    WHEN 'admin' THEN 100
    WHEN 'chair' THEN 90
    WHEN 'vice_chair' THEN 85
    WHEN 'secretary' THEN 80
    WHEN 'chapter_lead' THEN 70
    WHEN 'core' THEN 60
    WHEN 'volunteer' THEN 40
    WHEN 'member' THEN 20
    ELSE 0
  END;
$$;

-- Get max role weight for a user
CREATE OR REPLACE FUNCTION public.get_max_role_weight(_user_id uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(MAX(public.role_weight(role)), 0)
  FROM public.user_roles
  WHERE user_id = _user_id;
$$;

-- Task Status Enum
CREATE TYPE public.task_status AS ENUM ('pending', 'in_progress', 'completed');

-- Tasks Table
CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  assignee_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assigned_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  deadline timestamptz,
  status public.task_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO authenticated;
GRANT ALL ON public.tasks TO service_role;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can see all tasks (for transparency)
CREATE POLICY "Tasks readable by everyone" ON public.tasks FOR SELECT TO authenticated USING (true);

-- Policy: Users can only create/update tasks if they outrank the assignee
CREATE POLICY "Hierarchy enforcement for insert" ON public.tasks FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = assigned_by AND
  public.get_max_role_weight(auth.uid()) > public.get_max_role_weight(assignee_id)
);

CREATE POLICY "Assignees can update their own task status, assigners can update anything" ON public.tasks FOR UPDATE TO authenticated
USING (
  auth.uid() = assignee_id OR 
  (auth.uid() = assigned_by AND public.get_max_role_weight(auth.uid()) > public.get_max_role_weight(assignee_id)) OR
  public.is_admin(auth.uid())
)
WITH CHECK (
  auth.uid() = assignee_id OR 
  (auth.uid() = assigned_by AND public.get_max_role_weight(auth.uid()) > public.get_max_role_weight(assignee_id)) OR
  public.is_admin(auth.uid())
);

CREATE POLICY "Admins or assigners can delete tasks" ON public.tasks FOR DELETE TO authenticated
USING (
  auth.uid() = assigned_by OR public.is_admin(auth.uid())
);

-- Trigger to set completed_at
CREATE OR REPLACE FUNCTION public.set_task_completed_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    NEW.completed_at = now();
  ELSIF NEW.status != 'completed' THEN
    NEW.completed_at = NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER tasks_completed_at_trigger
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_task_completed_at();
