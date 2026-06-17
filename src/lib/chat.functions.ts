import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listChannels = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;

    // Fetch channels accessible to user (public or member of)
    const { data, error } = await supabase
      .from("channels")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) throw new Error(error.message);
    return data;
  });

export const listMessages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { channelId: string }) => d)
  .handler(async ({ data: { channelId }, context }) => {
    const { supabase } = context;
    
    const { data: messages, error } = await supabase
      .from("messages")
      .select("*")
      .eq("channel_id", channelId)
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) throw new Error(error.message);
    if (!messages || messages.length === 0) return [];

    const userIds = [...new Set(messages.map((m) => m.user_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, avatar_url")
      .in("id", userIds);

    const profileMap = new Map(profiles?.map((p) => [p.id, p]) || []);

    return messages.map((m) => ({
      ...m,
      author: profileMap.get(m.user_id) || null,
    }));
  });

export const sendMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { channelId: string; content: string }) => d)
  .handler(async ({ data: { channelId, content }, context }) => {
    const { supabase, userId } = context;

    const { data, error } = await supabase
      .from("messages")
      .insert({
        channel_id: channelId,
        user_id: userId,
        content: content,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  });

export const createChannel = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { name: string; description: string; isPrivate: boolean }) => d)
  .handler(async ({ data: { name, description, isPrivate }, context }) => {
    const { supabase, userId } = context;

    const safeName = name.toLowerCase().replace(/\s+/g, '-');

    const { data, error } = await supabase
      .from("channels")
      .insert({
        name: safeName,
        description,
        is_private: isPrivate,
      })
      .select()
      .single();

    if (error) {
      if (error.message.includes("new row violates row-level security policy")) {
        throw new Error("You do not have permission to create public channels. You must be Core or higher.");
      }
      throw new Error(error.message);
    }
    
    await supabase.from("channel_members").insert({
      channel_id: data.id,
      user_id: userId,
    });

    return data;
  });
