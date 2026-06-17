import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Calendar, MapPin, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { BlurFade } from "@/components/motion/blur-fade";
import { RevealStagger, RevealItem } from "@/components/motion/reveal";
import { motion } from "framer-motion";
import intellispark from "@/assets/events/intellispark.jpg";
import eventsHero from "@/assets/events-hero.jpg";
import embeddedMl from "@/assets/events/embedded-ml.jpg";
import powerGrid from "@/assets/events/power-grid.jpg";
import womenInTech from "@/assets/events/women-in-tech.jpg";
import signalVision from "@/assets/events/signal-vision.jpg";
import roboticsOpenhouse from "@/assets/events/robotics-openhouse.jpg";
import hackTheGrid from "@/assets/events/hack-the-grid.jpg";
import { listUpcomingPublic, listRecentlyShippedPublic, type PublicEvent, type PublicShipped } from "@/lib/public-events.functions";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events — IEEE CUSB" },
      { name: "description", content: "Upcoming and past technical events from the IEEE Chandigarh University Student Branch." },
      { property: "og:title", content: "Events — IEEE CUSB" },
      { property: "og:description", content: "Browse upcoming IEEE CUSB workshops, hackathons, and talks." },
    ],
  }),
  loader: async () => {
    const [upcoming, shipped] = await Promise.all([
      listUpcomingPublic().catch((): PublicEvent[] => []),
      listRecentlyShippedPublic().catch((): PublicShipped[] => []),
    ]);
    return { upcoming, shipped };
  },
  component: EventsPage,
});

const upcomingFallback = [
  { tag: "Hackathon", title: "Spark 2026 — 36hr Hackathon", date: "Feb 14 – 15, 2026", venue: "CU Block-A Auditorium", capacity: 320, chapter: "Computer Society", image: intellispark, flagship: true },
  { tag: "Workshop", title: "Embedded Systems Bootcamp", date: "Jan 22, 2026", venue: "Lab Complex L-2", capacity: 60, chapter: "RAS", image: embeddedMl, flagship: false },
  { tag: "Talk", title: "Engineering Careers in Power & Grid", date: "Jan 30, 2026", venue: "Seminar Hall 3", capacity: 180, chapter: "PES", image: powerGrid, flagship: false },
  { tag: "Summit", title: "Women in Engineering Summit", date: "Mar 08, 2026", venue: "Main Auditorium", capacity: 400, chapter: "WIE", image: womenInTech, flagship: true },
];

const pastFallback = [
  { title: "Signal & Vision Workshop", date: "Nov 2025", attendees: 142, tag: "Workshop · SPS", image: signalVision },
  { title: "Intro to Robotics — RAS Open House", date: "Oct 2025", attendees: 210, tag: "Open House · RAS", image: roboticsOpenhouse },
  { title: "Hack the Grid", date: "Sep 2025", attendees: 96, tag: "Hackathon · PES", image: hackTheGrid },
];

function EventsPage() {
  const { upcoming: live, shipped } = Route.useLoaderData() as {
    upcoming: PublicEvent[];
    shipped: PublicShipped[];
  };
  const upcoming = live.length > 0
    ? live.map((e) => ({
        slug: e.slug,
        tag: e.chapter_name ?? "Event",
        title: e.title,
        date: new Date(e.starts_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }),
        venue: e.venue ?? "TBA",
        capacity: 0,
        chapter: e.chapter_name ?? "",
        image: e.flyer_url ?? intellispark,
        flagship: e.is_flagship,
      }))
    : upcomingFallback;
  const past = shipped.length > 0
    ? shipped.map((s) => ({
        title: s.title,
        date: s.published_at ? new Date(s.published_at).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "",
        attendees: s.attendance_count ?? 0,
        tag: s.chapter_name ?? "Event",
        image: s.photo_urls[0] ?? s.flyer_url ?? signalVision,
      }))
    : pastFallback;
  return (
    <SiteShell>
      <PageHero
        eyebrow="Events"
        title={<>Workshops, talks,<br /><span className="text-muted-foreground">hackathons and summits.</span></>}
        description="Everything the branch runs this semester — and the archive of what we've shipped before."
        image={{ src: eventsHero, alt: "IEEE CUSB event crowd" }}
      />

      <section className="border-b border-border/60 py-20">
        <div className="container-page">
          <BlurFade y={14} className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-primary">Upcoming</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">This semester</h2>
            </div>
            <Link to="/signup">
              <Button variant="outline" size="sm">Get notified</Button>
            </Link>
          </BlurFade>

          <RevealStagger stagger={0.08} className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {upcoming.map((e) => (
              <RevealItem key={e.title}>
              <motion.article
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/40"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <motion.img
                    src={e.image}
                    alt={`${e.title} flyer`}
                    loading="lazy"
                    width={1280}
                    height={800}
                    className="h-full w-full object-cover"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-md border border-border/60 bg-background/80 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-foreground backdrop-blur">
                    {e.tag}
                  </span>
                  {e.flagship && (
                    <span className="absolute right-3 top-3 rounded-md border border-primary/40 bg-primary/15 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-primary backdrop-blur">
                      Flagship
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">{e.chapter}</div>
                  <h3 className="mt-1.5 text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
                    {e.title}
                  </h3>
                  <dl className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />{e.date}</div>
                    <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{e.venue}</div>
                    <div className="flex items-center gap-2"><Users className="h-3.5 w-3.5" />{e.capacity} seats</div>
                  </dl>
                  <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4 text-xs">
                    <span className="text-muted-foreground">Registration open</span>
                    <Link to="/events/$slug" params={{ slug: e.slug || e.title.toLowerCase().replace(/ /g, '-') }} className="inline-flex items-center gap-1 font-medium text-foreground/80 transition-colors group-hover:text-primary">
                      Register
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      <section className="py-20">
        <div className="container-page">
          <BlurFade y={14}>
            <p className="text-xs font-medium uppercase tracking-widest text-primary">Archive</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Recently shipped</h2>
          </BlurFade>
          <RevealStagger stagger={0.06} className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {past.map((p) => (
              <RevealItem key={p.title}>
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/40"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                    <motion.img
                      src={p.image}
                      alt={`${p.title} flyer`}
                      loading="lazy"
                      width={1280}
                      height={800}
                      className="h-full w-full object-cover"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-md border border-border/60 bg-background/80 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-foreground backdrop-blur">
                      {p.tag}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
                      {p.title}
                    </h3>
                    <div className="mt-1.5 text-sm text-muted-foreground">{p.date}</div>
                    <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4 text-xs">
                      <span className="text-muted-foreground">Wrapped</span>
                      <span className="inline-flex items-baseline gap-1 font-medium text-foreground">
                        {p.attendees}
                        <span className="text-xs text-muted-foreground">attendees</span>
                      </span>
                    </div>
                  </div>
                </motion.article>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>
    </SiteShell>
  );
}