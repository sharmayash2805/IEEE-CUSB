import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { PageHero } from "@/components/page-hero";
import { BlurFade } from "@/components/motion/blur-fade";
import { RevealStagger, RevealItem } from "@/components/motion/reveal";
import { motion } from "framer-motion";
import { Mail, Linkedin, Github } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import teamHero from "@/assets/team-hero.jpg";

export const Route = createFileRoute("/team")({
  head: () => ({
    meta: [
      { title: "Team — IEEE CUSB" },
      { name: "description", content: "The student leadership running IEEE CUSB — admins, secretaries, core teams and volunteers." },
      { property: "og:title", content: "Team — IEEE CUSB" },
      { property: "og:description", content: "Meet the council and core team behind IEEE CUSB." },
    ],
  }),
  component: TeamPage,
});

type Person = {
  name: string;
  role: string;
  chapter: string;
  photo?: string;
  email?: string;
  linkedin?: string;
  github?: string;
};

const defaults = { email: "#", linkedin: "#", github: "#" };

const council: Person[] = [
  { name: "Aarav Mehta", role: "Chairperson", chapter: "Admin", ...defaults },
  { name: "Isha Verma", role: "Vice Chair", chapter: "Admin", ...defaults },
  { name: "Kabir Singh", role: "Secretary", chapter: "Secretariat", ...defaults },
  { name: "Riya Sharma", role: "Treasurer", chapter: "Secretariat", ...defaults },
];

const leads: Person[] = [
  { name: "Dev Patel", role: "CS Chapter Lead", chapter: "Computer Society", ...defaults },
  { name: "Anya Iyer", role: "WIE Chair", chapter: "Women in Engineering", ...defaults },
  { name: "Rohan Khanna", role: "RAS Lead", chapter: "Robotics & Automation", ...defaults },
  { name: "Maya Nair", role: "PR Lead", chapter: "Core Team", ...defaults },
  { name: "Vikram Joshi", role: "Tech Lead", chapter: "Core Team", ...defaults },
  { name: "Sara Khan", role: "Design Lead", chapter: "Core Team", ...defaults },
];

function TeamPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Team"
        title={<>The students<br /><span className="text-muted-foreground">running the branch.</span></>}
        description="A small council, a focused secretariat, six chapter leads, and a wider network of volunteers."
        image={{ src: teamHero, alt: "IEEE CUSB team" }}
      />

      <section className="border-b border-border/60 py-20">
        <div className="container-page">
          <BlurFade y={14}>
            <p className="text-xs font-medium uppercase tracking-widest text-primary">Council</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Branch leadership</h2>
          </BlurFade>
          <RevealStagger stagger={0.06} className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border/60 sm:grid-cols-2 lg:grid-cols-4">
            {council.map((p) => (
              <RevealItem key={p.name}>
                <PersonCard {...p} />
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      <section className="py-20">
        <div className="container-page">
          <BlurFade y={14}>
            <p className="text-xs font-medium uppercase tracking-widest text-primary">Core team</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Chapter & function leads</h2>
          </BlurFade>
          <RevealStagger stagger={0.05} className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border/60 sm:grid-cols-2 lg:grid-cols-3">
            {leads.map((p) => (
              <RevealItem key={p.name}>
                <PersonCard {...p} />
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>
    </SiteShell>
  );
}

function PersonCard({ name, role, chapter, photo, email, linkedin, github }: Person) {
  const initials = name.split(" ").map((s) => s[0]).join("");
  return (
    <div className="group h-full bg-card p-6 transition-colors hover:bg-accent/40">
      <motion.div
        whileHover={{ scale: 1.06 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <Avatar className="h-14 w-14 border border-border ring-2 ring-transparent transition-all group-hover:ring-primary/30">
          {photo && <AvatarImage src={photo} alt={name} className="object-cover" />}
          <AvatarFallback className="bg-background text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
      </motion.div>
      <div className="mt-4">
        <div className="text-base font-semibold tracking-tight">{name}</div>
        <div className="text-sm text-muted-foreground">{role}</div>
        <div className="mt-3 font-mono text-[11px] text-muted-foreground">{chapter}</div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <SocialIcon href={email ? `mailto:${email}` : "#"} label={`Email ${name}`} icon={Mail} />
        <SocialIcon href={linkedin ?? "#"} label={`${name} on LinkedIn`} icon={Linkedin} />
        <SocialIcon href={github ?? "#"} label={`${name} on GitHub`} icon={Github} />
      </div>
    </div>
  );
}

function SocialIcon({ href, label, icon: Icon }: { href: string; label: string; icon: typeof Mail }) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
    >
      <Icon className="h-3.5 w-3.5" />
    </a>
  );
}