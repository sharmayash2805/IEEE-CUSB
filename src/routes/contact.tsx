import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageSquare, ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BlurFade } from "@/components/motion/blur-fade";
import { RevealStagger, RevealItem } from "@/components/motion/reveal";
import contactHero from "@/assets/contact-hero.jpg";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — IEEE CUSB" },
      { name: "description", content: "Get in touch with the IEEE Chandigarh University Student Branch." },
      { property: "og:title", content: "Contact — IEEE CUSB" },
      { property: "og:description", content: "Reach the branch council or join the wider IEEE community." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Contact"
        title={<>Talk to the branch.</>}
        description="Questions about membership, partnerships, or running an event with us? Send a note — we read everything."
        image={{ src: contactHero, alt: "Chandigarh University campus" }}
      />

      <section className="py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <BlurFade y={14}>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="rounded-xl border border-border bg-card p-8"
          >
            <RevealStagger stagger={0.05} className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" placeholder="Your full name" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@cuchd.in" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="topic">Topic</Label>
                <Input id="topic" placeholder="Membership, event partnership, press…" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" rows={5} placeholder="Write your message…" />
              </div>
              <Button type="submit" className="mt-1 w-fit">Send message</Button>
            </RevealStagger>
          </form>
          </BlurFade>

          <RevealStagger stagger={0.07} className="space-y-6">
            <RevealItem>
            <InfoRow icon={Mail} label="Email" value="contact@ieee-cusb.org" />
            </RevealItem>
            <RevealItem>
            <InfoRow icon={MapPin} label="Campus" value="Chandigarh University, Gharuan, Punjab" />
            </RevealItem>
            <RevealItem>
            <InfoRow icon={MessageSquare} label="Office hours" value="Wed & Fri · 4 – 6 PM · A‑Block 214" />
            </RevealItem>
            <RevealItem>
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="text-sm font-semibold">Press & partnerships</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  For sponsorship decks, media inquiries, and inter‑branch collaboration, write to
                  the council directly.
                </p>
              </div>
            </RevealItem>
          </RevealStagger>
        </div>
      </section>

      <section className="border-t border-border/60 py-20">
        <div className="container-page">
          <BlurFade y={14} className="mb-8">
            <p className="text-xs font-medium uppercase tracking-widest text-primary">Visit</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Find us on campus</h2>
          </BlurFade>
          <BlurFade y={20}>
            <div className="grid overflow-hidden rounded-2xl border border-border bg-card lg:grid-cols-[2fr_1fr]">
              <div className="relative min-h-[340px] bg-muted">
                <iframe
                  title="Chandigarh University on Google Maps"
                  src="https://www.google.com/maps?q=Chandigarh+University+Gharuan&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full grayscale-[0.4] contrast-110"
                />
              </div>
              <div className="flex flex-col gap-5 p-8">
                <div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Address</div>
                  <div className="mt-1.5 text-base font-medium text-foreground">
                    Chandigarh University<br />NH-95 Chandigarh-Ludhiana Highway<br />Gharuan, Mohali, Punjab 140413
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Office hours</div>
                  <div className="mt-1.5 text-sm text-muted-foreground">Wed &amp; Fri · 4 – 6 PM · A-Block 214</div>
                </div>
                <a
                  href="https://www.google.com/maps/dir/?api=1&destination=Chandigarh+University+Gharuan"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-md border border-border bg-background px-3.5 py-2 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary"
                >
                  Get directions
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </BlurFade>
        </div>
      </section>
    </SiteShell>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-start gap-4">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
        <div className="mt-0.5 text-base font-medium text-foreground">{value}</div>
      </div>
    </div>
  );
}