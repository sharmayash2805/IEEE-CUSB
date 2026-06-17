import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listAnnouncements = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;

    const { data, error } = await supabase
      .from("announcements")
      .select(`
        *,
        author:profiles!announcements_author_id_fkey(full_name, avatar_url, branch_year)
      `)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw new Error(error.message);
    return data;
  });

export const listPendingAnnouncements = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;

    const { data, error } = await supabase
      .from("announcements")
      .select(`
        *,
        author:profiles!announcements_author_id_fkey(full_name, avatar_url, branch_year)
      `)
      .eq("status", "pending_review")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  });

export const approveAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string }) => d)
  .handler(async ({ data: { id }, context }) => {
    const { supabase } = context;

    const { data, error } = await supabase
      .from("announcements")
      .update({ status: "published" })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  });

export const createAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { title: string; content: string; isImportant: boolean }) => d)
  .handler(async ({ data: { title, content, isImportant }, context }) => {
    const { supabase, userId } = context;

    // Check user's highest role to determine status
    const { data: rolesData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
      
    const roles = rolesData?.map(r => r.role) || [];
    const isSecretaryOrHigher = roles.some(r => ["admin", "chair", "vice_chair", "secretary"].includes(r));
    const status = isSecretaryOrHigher ? "published" : "pending_review";

    const { data, error } = await supabase
      .from("announcements")
      .insert({
        title,
        content,
        is_important: isImportant,
        author_id: userId,
        status: status,
      })
      .select()
      .single();

    if (error) {
      if (error.message.includes("new row violates row-level security policy")) {
        throw new Error("You do not have permission to post announcements. You must be Core or higher.");
      }
      throw new Error(error.message);
    }
    
    return data;
  });
