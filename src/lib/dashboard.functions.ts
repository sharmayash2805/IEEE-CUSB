import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMe = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [{ data: profile }, { data: roles }] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, avatar_url, branch_year, chapter_id, bio, linkedin, github, phone")
        .eq("id", userId)
        .maybeSingle(),
      supabase.from("user_roles").select("role, chapter_id").eq("user_id", userId),
    ]);
    return { profile, roles: roles ?? [] };
  });

export const listMembers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, avatar_url, branch_year, chapter_id, bio, linkedin, github")
      .order("full_name", { ascending: true });
    const { data: chapters } = await supabase.from("chapters").select("id, slug, name");
    const { data: roles } = await supabase.from("user_roles").select("user_id, role, chapter_id");
    return { profiles: profiles ?? [], chapters: chapters ?? [], roles: roles ?? [] };
  });

export const listChapters = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("chapters").select("id, slug, name").order("name");
    return data ?? [];
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: {
    full_name: string;
    branch_year?: string | null;
    chapter_id?: string | null;
    bio?: string | null;
    linkedin?: string | null;
    github?: string | null;
    phone?: string | null;
    avatar_url?: string | null;
  }) => data)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update(data)
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getBranchAnalytics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;

    // Fetch total active members (profiles with at least one role)
    // For simplicity, we can just count total profiles for now.
    const { count: memberCount, error: memberError } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true });

    if (memberError) throw new Error(memberError.message);

    // Fetch tasks to calculate completion rate
    const { data: tasks, error: tasksError } = await supabase
      .from("tasks")
      .select("status");

    if (tasksError) throw new Error(tasksError.message);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === "completed").length;
    const taskCompletionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    return {
      activeMembers: memberCount || 0,
      taskCompletionRate,
    };
  });