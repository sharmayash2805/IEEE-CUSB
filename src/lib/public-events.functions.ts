import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type PublicEvent = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  flyer_url: string | null;
  starts_at: string;
  ends_at: string | null;
  venue: string | null;
  is_flagship: boolean;
  registration_url: string | null;
  chapter_name: string | null;
};

export type PublicShipped = {
  id: string;
  slug: string;
  title: string;
  flyer_url: string | null;
  starts_at: string;
  chapter_name: string | null;
  summary: string | null;
  attendance_count: number | null;
  photo_urls: string[];
  published_at: string | null;
};

export const listUpcomingPublic = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("events")
    .select(
      "id, slug, title, description, flyer_url, starts_at, ends_at, venue, is_flagship, registration_url, chapters(name)",
    )
    .eq("status", "published")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(12);
  if (error) throw new Error(error.message);
  return (data ?? []).map((e): PublicEvent => ({
    id: e.id,
    slug: e.slug,
    title: e.title,
    description: e.description,
    flyer_url: e.flyer_url,
    starts_at: e.starts_at,
    ends_at: e.ends_at,
    venue: e.venue,
    is_flagship: e.is_flagship,
    registration_url: e.registration_url,
    chapter_name: (e.chapters as { name: string } | null)?.name ?? null,
  }));
});

export const listRecentlyShippedPublic = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("event_reports")
    .select(
      "summary, photo_urls, attendance_count, published_at, events!inner(id, slug, title, flyer_url, starts_at, status, chapters(name))",
    )
    .not("published_at", "is", null)
    .order("published_at", { ascending: false })
    .limit(6);
  if (error) throw new Error(error.message);
  return (data ?? [])
    .filter((r) => (r.events as { status: string } | null)?.status === "completed")
    .map((r): PublicShipped => {
      const ev = r.events as {
        id: string;
        slug: string;
        title: string;
        flyer_url: string | null;
        starts_at: string;
        chapters: { name: string } | null;
      };
      return {
        id: ev.id,
        slug: ev.slug,
        title: ev.title,
        flyer_url: ev.flyer_url,
        starts_at: ev.starts_at,
        chapter_name: ev.chapters?.name ?? null,
        summary: r.summary,
        attendance_count: r.attendance_count,
        photo_urls: r.photo_urls ?? [],
        published_at: r.published_at,
      };
    });
});

export const getPublicEventBySlug = createServerFn({ method: "POST" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data: { slug } }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("events")
      .select("*, chapters(name)")
      .eq("slug", slug)
      .single();
    if (error) throw new Error(error.message);
    
    // Count RSVPs
    const { count } = await supabaseAdmin
      .from("event_rsvps")
      .select("*", { count: "exact", head: true })
      .eq("event_id", data.id)
      .eq("status", "going");

    return {
      event: {
        ...data,
        chapter_name: (data.chapters as { name: string } | null)?.name ?? null,
      },
      rsvpCount: count ?? 0,
    };
  });

export const toggleRsvpPublic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { slug: string; isGoing: boolean }) => d)
  .handler(async ({ data: { slug, isGoing }, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { userId } = context;

    const { data: event } = await supabaseAdmin.from("events").select("id").eq("slug", slug).single();
    if (!event) throw new Error("Event not found");

    if (isGoing) {
      const { error } = await supabaseAdmin.from("event_rsvps").upsert({
        event_id: event.id,
        user_id: userId,
        status: "going"
      });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabaseAdmin.from("event_rsvps").delete().eq("event_id", event.id).eq("user_id", userId);
      if (error) throw new Error(error.message);
    }
  });