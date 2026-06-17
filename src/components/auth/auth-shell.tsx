import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/layout/logo";
import { AnimatedGridPattern } from "@/components/motion/animated-grid";
import { BlurFade } from "@/components/motion/blur-fade";
import { TextAnimate } from "@/components/motion/text-animate";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="relative grid min-h-screen bg-background lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">
            <BlurFade inView={false} y={10}>
              <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
            </BlurFade>
            <BlurFade inView={false} delay={0.1} y={8}>
              <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            </BlurFade>
            <BlurFade inView={false} delay={0.2}>
              <div className="mt-8">{children}</div>
            </BlurFade>
            <BlurFade inView={false} delay={0.35}>
              <div className="mt-8 text-sm text-muted-foreground">{footer}</div>
            </BlurFade>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">← Back to site</Link>
          <span className="font-mono">IEEE CUSB</span>
        </div>
      </div>
      <aside className="relative hidden overflow-hidden border-l border-border bg-card lg:block">
        <AnimatedGridPattern numSquares={22} maxOpacity={0.14} duration={6} />
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-15%] top-[20%] h-[420px] w-[420px] rounded-full bg-primary/15 blur-3xl animate-hero-glow"
        />
        <div className="relative flex h-full flex-col justify-between p-12">
          <BlurFade inView={false}>
            <div className="font-mono text-xs text-muted-foreground">ieee · cusb</div>
          </BlurFade>
          <div>
            <TextAnimate
              text="“IEEE CUSB is where I found my team, my first hackathon win, and the seniors who actually answered when I had questions.”"
              as="p"
              by="word"
              stagger={0.03}
              delay={0.2}
              trigger="mount"
              className="text-balance text-2xl font-medium leading-snug tracking-tight text-foreground"
            />
            <BlurFade inView={false} delay={1.4}>
              <div className="mt-6 text-sm text-muted-foreground">
                Ananya R. · CSE '25, IEEE CUSB
              </div>
            </BlurFade>
          </div>
          <BlurFade inView={false} delay={1.6}>
            <div className="text-xs text-muted-foreground">
              Chandigarh University Student Branch · IEEE Region 10
            </div>
          </BlurFade>
        </div>
      </aside>
    </div>
  );
}

export function GoogleButton({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex w-full items-center justify-center gap-2.5 rounded-md border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
    >
      <GoogleIcon />
      {label}
    </button>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.48 12c0-.73.13-1.44.36-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.94l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z" />
    </svg>
  );
}