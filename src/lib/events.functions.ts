import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type EventStatus = "draft" | "published" | "completed" | "cancelled";
type RsvpStatus = "going" | "maybe" | "declined";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export const listEventsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("events")
      .select("id, chapter_id, title, slug, starts_at, ends_at, venue, status, is_flagship, flyer_url")
      .order("starts_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getEventAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const [evt, rsvps, checkins, report, profiles] = await Promise.all([
      supabase.from("events").select("*").eq("id", data.id).maybeSingle(),
      supabase.from("event_rsvps").select("user_id, status, created_at").eq("event_id", data.id),
      supabase.from("event_checkins").select("user_id, checked_in_at").eq("event_id", data.id),
      supabase.from("event_reports").select("*").eq("event_id", data.id).maybeSingle(),
      supabase.from("profiles").select("id, full_name, branch_year, avatar_url"),
    ]);
    if (evt.error) throw new Error(evt.error.message);
    return {
      event: evt.data,
      rsvps: rsvps.data ?? [],
      checkins: checkins.data ?? [],
      report: report.data,
      profiles: profiles.data ?? [],
    };
  });

type EventInput = {
  id?: string;
  chapter_id: string;
  title: string;
  description?: string | null;
  flyer_url?: string | null;
  starts_at: string;
  ends_at?: string | null;
  venue?: string | null;
  seats?: number | null;
  status: EventStatus;
  is_flagship: boolean;
  registration_url?: string | null;
};

export const upsertEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: EventInput) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (data.id) {
      const { id, ...rest } = data;
      const { error } = await supabase.from("events").update(rest).eq("id", id);
      if (error) throw new Error(error.message);
      return { id };
    }
    const baseSlug = slugify(data.title) || "event";
    let slug = baseSlug;
    for (let i = 0; i < 5; i++) {
      const { data: row, error } = await supabase
        .from("events")
        .insert({ ...data, slug, created_by: userId })
        .select("id")
        .single();
      if (!error && row) return { id: row.id };
      if (error && !error.message.includes("duplicate")) throw new Error(error.message);
      slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
    }
    throw new Error("Could not generate unique slug");
  });

export const deleteEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("events").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setRsvp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { eventId: string; status: RsvpStatus }) => input)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("event_rsvps")
      .upsert({ event_id: data.eventId, user_id: context.userId, status: data.status });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const toggleCheckin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { eventId: string; userId: string; checked: boolean }) => input)
  .handler(async ({ data, context }) => {
    if (data.checked) {
      const { error } = await context.supabase
        .from("event_checkins")
        .upsert({ event_id: data.eventId, user_id: data.userId, checked_in_by: context.userId });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await context.supabase
        .from("event_checkins")
        .delete()
        .eq("event_id", data.eventId)
        .eq("user_id", data.userId);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const upsertReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: {
    eventId: string;
    summary: string;
    photoUrls: string[];
    attendanceCount: number | null;
    publish: boolean;
  }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const payload = {
      event_id: data.eventId,
      summary: data.summary,
      photo_urls: data.photoUrls,
      attendance_count: data.attendanceCount,
      published_at: data.publish ? new Date().toISOString() : null,
      created_by: userId,
    };
    const { error } = await supabase
      .from("event_reports")
      .upsert(payload, { onConflict: "event_id" });
    if (error) throw new Error(error.message);
    if (data.publish) {
      const { error: e2 } = await supabase
        .from("events")
        .update({ status: "completed" })
        .eq("id", data.eventId);
      if (e2) throw new Error(e2.message);
    }
    return { ok: true };
  });

export const getMyEventPassport = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [rsvps, checkins] = await Promise.all([
      supabase.from("event_rsvps").select("status, created_at, events(*)").eq("user_id", userId),
      supabase.from("event_checkins").select("checked_in_at, events(*)").eq("user_id", userId)
    ]);
    
    const now = new Date();
    
    // Sort upcoming events
    const upcomingRsvps = (rsvps.data || [])
      .filter((r: any) => r.events && new Date(r.events.starts_at) > now && r.status === 'going')
      .map((r: any) => r.events)
      .sort((a: any, b: any) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
      
    // Sort past checkins
    const pastCheckins = (checkins.data || [])
      .filter((c: any) => c.events && new Date(c.events.starts_at) <= now)
      .map((c: any) => c.events)
      .sort((a: any, b: any) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime());
      
    return { upcomingRsvps, pastCheckins };
  });