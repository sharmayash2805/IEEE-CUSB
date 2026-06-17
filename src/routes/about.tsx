import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { PageHero } from "@/components/page-hero";
import { BlurFade } from "@/components/motion/blur-fade";
import { RevealStagger, RevealItem } from "@/components/motion/reveal";
import aboutHero from "@/assets/about-hero.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — IEEE CUSB" },
      { name: "description", content: "About the IEEE Chandigarh University Student Branch — mission, chapters, and how we work." },
      { property: "og:title", content: "About — IEEE CUSB" },
      { property: "og:description", content: "Mission, structure and chapters of the IEEE Chandigarh University Student Branch." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="About"
        title={<>Built by students.<br /><span className="text-muted-foreground">For students.</span></>}
        description="IEEE CUSB is the Chandigarh University Student Branch of IEEE — the world's largest technical professional organisation. We host events, run six technical chapters, and connect students to the global engineering community."
        image={{ src: aboutHero, alt: "IEEE CUSB students collaborating" }}
      />

      <section className="border-b border-border/60 py-24">
        <RevealStagger className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <RevealItem>
          <h2 className="text-2xl font-semibold tracking-tight">Mission</h2>
          </RevealItem>
          <RevealItem className="space-y-6 text-base leading-relaxed text-muted-foreground">
            <p>
              We exist to give every engineering student at Chandigarh University a clear path
              into the wider IEEE community — opportunities to learn, lead, and ship real work.
            </p>
            <p>
              From first-year workshops to final-year research, the branch is where students go
              when they want to do more than what the syllabus asks of them.
            </p>
          </RevealItem>
        </RevealStagger>
      </section>

      <section className="border-b border-border/60 py-24">
        <div className="container-page">
          <BlurFade y={14}>
            <p className="text-xs font-medium uppercase tracking-widest text-primary">What we value</p>
            <h2 className="mt-3 max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              How we work.
            </h2>
          </BlurFade>
          <RevealStagger stagger={0.07} className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border/60 sm:grid-cols-2">
            {[
              { n: "01", t: "Learning by building", d: "Workshops and hackathons over lectures. You leave every event having made something." },
              { n: "02", t: "Open to everyone", d: "Any branch, any year. CSE, ECE, EEE, Mech — engineering is bigger than one department." },
              { n: "03", t: "Quality over quantity", d: "Four sharp events a semester beats ten forgettable ones. We optimise for what you remember." },
              { n: "04", t: "Seniors lift juniors", d: "Mentorship is built into how the branch runs — not an afterthought." },
            ].map((p) => (
              <RevealItem key={p.n}>
                <div className="h-full bg-card p-8 transition-colors hover:bg-accent/40">
                  <div className="font-mono text-xs text-muted-foreground">{p.n}</div>
                  <h3 className="mt-2 text-lg font-semibold">{p.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{p.d}</p>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      <section className="py-24">
        <div className="container-page">
          <BlurFade y={14}>
            <p className="text-xs font-medium uppercase tracking-widest text-primary">Chapters</p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Six technical chapters.
            </h2>
          </BlurFade>
          <RevealStagger stagger={0.05} className="mt-10 divide-y divide-border rounded-xl border border-border bg-card">
            {[
              ["CS", "Computer Society", "AI, software, systems"],
              ["PES", "Power & Energy Society", "Energy, smart grid"],
              ["WIE", "Women in Engineering", "Mentorship and leadership"],
              ["RAS", "Robotics & Automation", "Hardware, control, robotics"],
              ["SPS", "Signal Processing Society", "DSP, vision, audio"],
              ["COMSOC", "Communications Society", "Networks, wireless"],
            ].map(([code, name, desc]) => (
              <RevealItem key={code}>
                <div className="flex items-center gap-6 px-6 py-5 transition-colors hover:bg-accent/40">
                  <span className="font-mono text-xs text-muted-foreground">{code}</span>
                  <div className="flex-1">
                    <div className="text-base font-medium">{name}</div>
                    <div className="text-sm text-muted-foreground">{desc}</div>
                  </div>
                  <span className="hidden text-xs text-muted-foreground sm:inline">Active</span>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>
    </SiteShell>
  );
}