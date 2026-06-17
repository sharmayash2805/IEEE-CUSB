import type { ReactNode } from "react";
import { AnimatedGridPattern } from "@/components/motion/animated-grid";
import { BlurFade } from "@/components/motion/blur-fade";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  image,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  image?: { src: string; alt: string };
}) {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <AnimatedGridPattern numSquares={18} maxOpacity={0.12} duration={6} />
      <div className="container-page relative py-20 sm:py-28">
        <div className={image ? "grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]" : ""}>
          <div className="max-w-3xl">
            {eyebrow && (
              <BlurFade delay={0} inView={false} y={8}>
                <p className="mb-4 text-xs font-medium uppercase tracking-widest text-primary">
                  {eyebrow}
                </p>
              </BlurFade>
            )}
            <BlurFade delay={0.08} inView={false} y={16}>
              <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                {title}
              </h1>
            </BlurFade>
            {description && (
              <BlurFade delay={0.25} inView={false} y={12}>
                <p className="mt-5 max-w-xl text-balance text-base text-muted-foreground sm:text-lg">
                  {description}
                </p>
              </BlurFade>
            )}
            {children && (
              <BlurFade delay={0.35} inView={false}>
                <div className="mt-8">{children}</div>
              </BlurFade>
            )}
          </div>
          {image && (
            <BlurFade delay={0.2} inView={false} y={20} className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-card shadow-[0_30px_80px_-30px_rgba(59,130,246,0.35)]">
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
              </div>
            </BlurFade>
          )}
        </div>
      </div>
    </section>
  );
}