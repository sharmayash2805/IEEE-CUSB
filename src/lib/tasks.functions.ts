import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listTasks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;

    const { data, error } = await supabase
      .from("tasks")
      .select(`
        *,
        assignee:profiles!tasks_assignee_id_fkey(full_name, avatar_url, branch_year),
        assigner:profiles!tasks_assigned_by_fkey(full_name, avatar_url, branch_year)
      `)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  });

export const createTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { title: string; description: string | null; assignee_id: string; deadline: string | null }) => d)
  .handler(async ({ data: input, context }) => {
    const { supabase, userId } = context;

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        title: input.title,
        description: input.description,
        assignee_id: input.assignee_id,
        assigned_by: userId,
        deadline: input.deadline ? new Date(input.deadline).toISOString() : null,
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23514") {
        throw new Error("Hierarchy Policy Violation: You cannot assign a task to someone with an equal or higher role than you.");
      }
      throw new Error(error.message);
    }
    return data;
  });

export const updateTaskStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; status: "pending" | "in_progress" | "completed" }) => d)
  .handler(async ({ data: { id, status }, context }) => {
    const { supabase } = context;
    
    const { error } = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", id);
      
    if (error) throw new Error(error.message);
  });

export const deleteTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string }) => d)
  .handler(async ({ data: { id }, context }) => {
    const { supabase } = context;
    
    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id);
      
    if (error) throw new Error(error.message);
  });

export const getMemberPerformance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { userId: string }) => d)
  .handler(async ({ data: { userId }, context }) => {
    const { supabase } = context;
    
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("assignee_id", userId);
      
    if (error) throw new Error(error.message);
    
    const tasksAssigned = data.length;
    const tasksCompleted = data.filter(t => t.status === "completed").length;
    const missedDeadlines = data.filter(t => {
      if (!t.deadline) return false;
      const deadlineDate = new Date(t.deadline);
      const completionDate = t.completed_at ? new Date(t.completed_at) : new Date();
      return completionDate > deadlineDate && t.status !== "pending"; 
    }).length;
    
    const completionRate = tasksAssigned === 0 ? 0 : Math.round((tasksCompleted / tasksAssigned) * 100);
    
    return {
      tasksAssigned,
      tasksCompleted,
      missedDeadlines,
      completionRate,
      tasks: data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    };
  });
