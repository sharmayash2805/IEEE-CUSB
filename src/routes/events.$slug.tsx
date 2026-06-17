import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Calendar, MapPin, Users, Share2, Check } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Server Functions to add to lib/public-events.functions.ts later
import { getPublicEventBySlug, toggleRsvpPublic } from "@/lib/public-events.functions";

export const Route = createFileRoute("/events/$slug")({
  component: EventDetailPage,
});

function EventDetailPage() {
  const { slug } = Route.useParams();
  const qc = useQueryClient();
  const fetchEvent = useServerFn(getPublicEventBySlug);
  const rsvpMut = useServerFn(toggleRsvpPublic);
  const router = useRouter();

  const [session, setSession] = useState<any>(null);
  const [isUserGoing, setIsUserGoing] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["public-event", slug],
    queryFn: () => fetchEvent({ data: { slug } }),
  });

  useEffect(() => {
    if (session?.user && data?.event) {
      supabase.from("event_rsvps")
        .select("status")
        .eq("event_id", data.event.id)
        .eq("user_id", session.user.id)
        .maybeSingle()
        .then(({ data: rsvp }) => setIsUserGoing(rsvp?.status === "going"));
    }
  }, [session, data]);

  const mut = useMutation({
    mutationFn: async () => {
      if (!session) {
        // Redirect to login with return intent
        router.navigate({ to: "/login", search: { redirect: `/events/${slug}` } });
        return;
      }
      return rsvpMut({ data: { slug, isGoing: !isUserGoing } });
    },
    onSuccess: () => {
      if (session) {
        toast.success(isUserGoing ? "RSVP cancelled" : "RSVP confirmed! See you there.");
        setIsUserGoing(!isUserGoing);
        qc.invalidateQueries({ queryKey: ["public-event", slug] });
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) return <SiteShell><div className="flex h-[60vh] items-center justify-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></div></SiteShell>;
  if (!data?.event) return <SiteShell><div className="flex h-[60vh] items-center justify-center text-muted-foreground">Event not found.</div></SiteShell>;

  const e = data.event;
  const isFull = e.seats && data.rsvpCount >= e.seats;

  return (
    <SiteShell>
      <div className="container-page py-12 md:py-20">
        <Link to="/events" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to events
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_400px]">
          {/* Left Column: Details */}
          <div className="space-y-10">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="rounded-md border border-border/60 bg-white/5 px-2.5 py-1 font-mono text-xs uppercase tracking-wider text-muted-foreground backdrop-blur-md">
                  {e.chapter_name ?? "IEEE CUSB"}
                </span>
                {e.is_flagship && (
                  <span className="rounded-md border border-primary/40 bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-primary backdrop-blur-md">
                    Flagship
                  </span>
                )}
              </div>
              <h1 className="text-balance font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
                {e.title}
              </h1>
            </div>

            {e.flyer_url && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-2xl">
                <img src={e.flyer_url} alt={e.title} className="w-full object-cover" />
              </motion.div>
            )}

            <div className="prose prose-invert max-w-none">
              <h3 className="font-display text-xl font-semibold">About this event</h3>
              <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">{e.description ?? "No description provided."}</p>
            </div>
          </div>

          {/* Right Column: Sticky RSVP Card */}
          <div className="relative">
            <div className="sticky top-24 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-2xl shadow-[0_8px_32px_-8px_rgba(0,0,0,0.8)]">
              <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-primary to-blue-400" />
              
              <div className="space-y-6">
                <dl className="grid gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5"><Calendar className="h-5 w-5 text-foreground" /></div>
                    <div>
                      <p className="font-medium text-foreground">{new Date(e.starts_at).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                      <p>{new Date(e.starts_at).toLocaleTimeString(undefined, { timeStyle: 'short' })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5"><MapPin className="h-5 w-5 text-foreground" /></div>
                    <div>
                      <p className="font-medium text-foreground">Venue</p>
                      <p>{e.venue ?? "TBA"}</p>
                    </div>
                  </div>
                </dl>

                {e.seats && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-muted-foreground"><Users className="inline h-4 w-4 mr-1"/> Capacity</span>
                      <span className="font-mono text-foreground">{data.rsvpCount} / {e.seats}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${Math.min(100, (data.rsvpCount / e.seats) * 100)}%` }} />
                    </div>
                  </div>
                )}

                <div className="pt-4">
                  {e.registration_url ? (
                    <Button asChild className="w-full font-bold text-black" size="lg">
                      <a href={e.registration_url} target="_blank" rel="noopener noreferrer">Register Externally</a>
                    </Button>
                  ) : (
                    <Button 
                      className={`w-full font-bold transition-all ${isUserGoing ? 'bg-white/10 text-white hover:bg-white/20 border border-white/20' : 'bg-white text-black hover:bg-gray-200 shadow-[0_0_20px_-5px_rgba(255,255,255,0.4)]'}`} 
                      size="lg" 
                      onClick={() => mut.mutate()} 
                      disabled={mut.isPending || (isFull && !isUserGoing)}
                    >
                      {mut.isPending ? "Processing..." : isUserGoing ? <><Check className="mr-2 h-4 w-4" /> Cancel RSVP</> : isFull ? "Event Full" : session ? "Confirm RSVP" : "Sign in to Register"}
                    </Button>
                  )}
                  {!session && !e.registration_url && (
                    <p className="mt-3 text-center text-xs text-muted-foreground">You must be signed in to your IEEE CUSB account to register.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
