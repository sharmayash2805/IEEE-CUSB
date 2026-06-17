import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Calendar,
  Users,
  Award,
  Cpu,
  Lightbulb,
  Globe2,
  MapPin,
  ChevronDown,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { BlurFade } from "@/components/motion/blur-fade";
import { RevealStagger, RevealItem } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import React, { useState, useRef } from "react";
import intellisparkThumb from "@/assets/events/intellispark.jpg";
import embeddedMlThumb from "@/assets/events/embedded-ml.jpg";
import womenInTechThumb from "@/assets/events/women-in-tech.jpg";
import { listUpcomingPublic, type PublicEvent } from "@/lib/public-events.functions";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { InteractiveGlobe } from "@/components/motion/interactive-globe";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { TextScramble } from "@/components/motion/text-scramble";
import { VelocityScroll } from "@/components/motion/velocity-scroll";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "IEEE CUSB — Engineering Innovation. Empowering Students." },
      { name: "description", content: "The operating system for the IEEE Chandigarh University Student Branch — events, teams, and student innovation in one place." },
      { property: "og:title", content: "IEEE CUSB — Engineering Innovation. Empowering Students." },
      { property: "og:description", content: "Discover events, meet the team, and join the IEEE CUSB community." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <SiteShell>
      <Hero />
      <StatsBar />
      <WhatWeDoBento />
      <UpcomingEvents />
      <ChaptersInteractive />
      <Testimonial />
      <CTA />
    </SiteShell>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-background min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center p-4">
      <InteractiveGlobe />
      
      {/* Central Content */}
      <div className="container-page relative z-10 flex flex-col items-center justify-center text-center w-full max-w-4xl mx-auto">
        <BlurFade delay={0.1} inView={false} y={15}>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/5 backdrop-blur-md px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary ring-1 ring-inset ring-white/10 shadow-[0_0_32px_-8px_rgba(0,98,155,0.5)]">
            <Cpu className="h-3.5 w-3.5" />
            Chandigarh University Student Branch
          </div>
        </BlurFade>
        
        <BlurFade delay={0.2} inView={false} y={20}>
          <h1 className="text-balance text-5xl font-bold leading-[1.05] tracking-tighter text-white sm:text-6xl lg:text-7xl xl:text-8xl font-display mix-blend-screen drop-shadow-2xl">
            <TextScramble text="Engineering" duration={800} /> <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-br from-primary via-blue-400 to-white filter drop-shadow-[0_0_24px_rgba(0,98,155,0.8)]">
              <TextScramble text="Innovation." duration={1000} delay={400} />
            </span>
          </h1>
        </BlurFade>
        
        <BlurFade delay={0.4} inView={false} y={20}>
          <p className="mt-6 max-w-2xl text-balance text-base font-medium leading-relaxed text-white/70 sm:text-lg lg:text-xl drop-shadow-md">
            We don't just learn. We build hardware, write code, and shape the future of technology. Join the premier engineering community.
          </p>
        </BlurFade>

        {/* Floating Glassmorphic Action Bar */}
        <BlurFade delay={0.6} inView={false} y={30} className="w-full max-w-md mt-8 z-20">
          <div className="flex items-center justify-between gap-2 rounded-full bg-white/5 backdrop-blur-2xl border border-white/10 p-2 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
            <Link to="/signup" className="flex-1">
              <MagneticButton strength={15}>
                <div className="w-full h-12 flex items-center justify-center rounded-full text-base font-bold bg-white text-black hover:bg-gray-200 transition-all cursor-pointer shadow-[0_0_20px_-5px_rgba(255,255,255,0.4)]">
                  Join IEEE
                </div>
              </MagneticButton>
            </Link>
            <Link to="/events" className="flex-1">
              <MagneticButton strength={10}>
                <div className="group w-full h-12 flex items-center justify-center rounded-full text-base font-bold text-white/90 hover:text-white hover:bg-white/10 transition-all cursor-pointer">
                  Events
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </MagneticButton>
            </Link>
          </div>
        </BlurFade>
      </div>

      {/* Foreground gradient fade out */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none" />
    </section>
  );
}

function StatsBar() {
  const stats = [
    { value: "1,200+", label: "Active student members" },
    { value: "40+", label: "Events hosted annually" },
    { value: "7", label: "Specialized chapters" },
    { value: "10+", label: "Years of excellence" },
  ];
  return (
    <section className="border-b border-border/60 bg-muted/30">
      <div className="container-page py-12">
        <RevealStagger stagger={0.1} className="grid grid-cols-2 gap-y-10 gap-x-8 md:grid-cols-4 md:divide-x md:divide-border/50">
          {stats.map((s, i) => (
            <RevealItem key={s.label} className={i !== 0 ? "md:pl-8" : ""}>
              <div className="text-4xl font-bold tracking-tight text-foreground font-display mb-2">
                {s.value}
              </div>
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{s.label}</div>
            </RevealItem>
          ))}
        </RevealStagger>
      </div>
    </section>
  );
}

function WhatWeDoBento() {
  const [activeTab, setActiveTab] = useState(0);

  const features = [
    {
      title: "Technical Workshops",
      icon: <Cpu className="h-6 w-6" />,
      desc: "Hands-on sessions in AI/ML, embedded systems, and web development—taught by industry mentors and seniors.",
      visual: (
        <div className="absolute inset-0 bg-[#00629B]/5 flex items-center justify-center">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0">
            <defs>
              <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" opacity="0.1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-pattern)" />
            <circle cx="50%" cy="50%" r="200" fill="rgba(0, 98, 155, 0.4)" filter="blur(60px)" />
          </svg>
          <Cpu className="absolute h-48 w-48 text-primary/40 drop-shadow-[0_0_30px_rgba(0,98,155,0.8)]" />
        </div>
      )
    },
    {
      title: "Hackathons & Contests",
      icon: <Award className="h-6 w-6" />,
      desc: "Branch-level and inter-college competitions where students ship real projects in 24–48 hours under pressure.",
      visual: (
        <div className="absolute inset-0 bg-black">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-transparent mix-blend-overlay z-10" />
          <img src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2070&auto=format&fit=crop" alt="Hackathon" className="h-full w-full object-cover opacity-60" />
        </div>
      )
    },
    {
      title: "Mentorship & Research",
      icon: <Lightbulb className="h-6 w-6" />,
      desc: "Get paired with faculty for paper writing, projects, and IEEE publications.",
      visual: (
        <div className="absolute inset-0 flex items-center justify-center bg-white/5">
           <svg width="100%" height="100%" className="absolute inset-0"><circle cx="50%" cy="50%" r="200" fill="rgba(255, 255, 255, 0.1)" filter="blur(60px)" /></svg>
           <Lightbulb className="absolute h-48 w-48 text-white/30 drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]" />
        </div>
      )
    },
    {
      title: "Global Network",
      icon: <Globe2 className="h-6 w-6" />,
      desc: "Unlock IEEEXplore access, global scholarships, and connect with 400,000+ members.",
      visual: (
        <div className="absolute inset-0 flex items-center justify-center bg-white/5">
           <svg width="100%" height="100%" className="absolute inset-0"><circle cx="50%" cy="50%" r="200" fill="rgba(0, 98, 155, 0.3)" filter="blur(60px)" /></svg>
           <Globe2 className="absolute h-48 w-48 text-primary/40 drop-shadow-[0_0_30px_rgba(0,98,155,0.6)]" />
        </div>
      )
    }
  ];

  return (
    <section className="border-b border-border/60 py-32 bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      
      <div className="container-page relative z-10">
        <RevealStagger className="max-w-3xl mb-16">
          <RevealItem>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/5 backdrop-blur-md px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary ring-1 ring-inset ring-white/10">
              <Cpu className="h-3.5 w-3.5" />
              What We Do
            </div>
          </RevealItem>
          <RevealItem>
            <h3 className="text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl font-display">
              More than a club. <br/>A <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">technical powerhouse.</span>
            </h3>
          </RevealItem>
        </RevealStagger>

        <div className="flex flex-col lg:flex-row gap-6 h-auto lg:h-[500px]">
          {/* Left Tabs */}
          <div className="w-full lg:w-1/3 flex flex-col justify-center gap-2">
            {features.map((f, idx) => (
              <div 
                key={idx}
                onClick={() => setActiveTab(idx)}
                className={`p-5 rounded-2xl cursor-pointer transition-all duration-300 border ${activeTab === idx ? 'bg-white/10 border-white/20 shadow-[0_0_30px_-5px_rgba(0,98,155,0.3)]' : 'bg-transparent border-transparent hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-4 mb-2">
                  <div className={`p-2.5 rounded-xl transition-colors ${activeTab === idx ? 'bg-primary text-white shadow-lg shadow-primary/50' : 'bg-white/5 text-white/50'}`}>
                    {f.icon}
                  </div>
                  <h4 className={`text-xl font-bold font-display transition-colors ${activeTab === idx ? 'text-white' : 'text-white/60'}`}>{f.title}</h4>
                </div>
                <AnimatePresence>
                  {activeTab === idx && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="text-white/70 font-medium leading-relaxed pl-[3.5rem] mt-2">
                        {f.desc}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Right Viewport */}
          <div className="w-full lg:w-2/3 h-[400px] lg:h-full relative rounded-[2.5rem] overflow-hidden border border-white/10 bg-white/5 shadow-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.02, filter: "blur(4px)" }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="absolute inset-0"
              >
                {features[activeTab].visual}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function UpcomingEvents() {
  const fetchUpcoming = useServerFn(listUpcomingPublic);
  const { data: live = [] } = useQuery<PublicEvent[]>({
    queryKey: ["public-upcoming"],
    queryFn: () => fetchUpcoming(),
  });
  const fallback = [
    { date: "Mar 14", title: "IntelliSpark 2026", tag: "Flagship · Hackathon", desc: "48-hour inter-college hackathon across AI, hardware and open innovation tracks.", spots: "Registration open", image: intellisparkThumb, flagship: true },
    { date: "Feb 22", title: "Intro to Embedded ML", tag: "Workshop · RAS", desc: "Hands-on session deploying TinyML models on ESP32 boards. Hardware provided.", spots: "60 seats", image: embeddedMlThumb, flagship: false },
    { date: "Feb 08", title: "Women in Tech Panel", tag: "Talk · WIE", desc: "Industry leaders on building a research and engineering career out of college.", spots: "Open to all", image: womenInTechThumb, flagship: false },
  ];
  const events = live.length > 0
    ? live.slice(0, 3).map((e) => ({
        date: new Date(e.starts_at).toLocaleDateString(undefined, { month: "short", day: "2-digit" }),
        title: e.title,
        tag: `${e.is_flagship ? "Flagship · " : ""}${e.chapter_name ?? "Event"}`,
        desc: e.description ?? "",
        spots: e.venue ?? "Registration open",
        image: e.flyer_url ?? intellisparkThumb,
        flagship: e.is_flagship,
      }))
    : fallback;

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section className="border-b border-border/60 py-32 bg-background relative overflow-hidden" ref={containerRef}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none" />
      <div className="container-page max-w-5xl relative z-10">
        <BlurFade y={14}>
          <div className="flex flex-col mb-24 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-primary mb-4">Upcoming</p>
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl font-display text-white">The Innovation Timeline</h2>
          </div>
        </BlurFade>

        <div className="relative">
          {/* Vertical Timeline Line */}
          <div className="absolute left-[28px] md:left-1/2 top-0 bottom-0 w-px bg-white/10 md:-translate-x-1/2">
            <motion.div 
              className="absolute top-0 left-0 w-full bg-primary origin-top shadow-[0_0_15px_rgba(0,98,155,0.8)]"
              style={{ height: lineHeight }}
            />
          </div>

          <div className="relative flex flex-col gap-16 md:gap-32 pb-16">
            {events.map((e, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <VelocityScroll key={e.title} maxSkew={3}>
                  <TimelineEventCard event={e} isEven={isEven} index={idx} />
                </VelocityScroll>
              )
            })}
          </div>
        </div>
        
        <div className="mt-16 text-center">
          <Link to="/events" className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-8 py-4 rounded-full font-bold text-white hover:bg-white/10 transition-colors">
            View full calendar <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function TimelineEventCard({ event, isEven, index }: { event: any, isEven: boolean, index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start 80%", "center center"]
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [0.3, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.95, 1]);

  return (
    <div ref={cardRef} className={`relative flex flex-col md:flex-row gap-8 md:gap-16 items-center ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
       {/* Node */}
       <div className="absolute left-[28px] md:left-1/2 w-4 h-4 rounded-full bg-background border-2 border-white/20 -translate-x-1/2 z-10">
         <motion.div className="absolute inset-0 rounded-full bg-primary shadow-[0_0_15px_rgba(0,98,155,1)]" style={{ opacity }} />
       </div>

       {/* Content */}
       <motion.div style={{ opacity, scale }} className={`flex-1 w-full md:w-1/2 ${isEven ? 'md:pr-12 md:text-right' : 'md:pl-12 md:text-left'} pl-20 md:pl-0`}>
         <div className="inline-flex items-center gap-2 mb-3">
           {event.flagship && <span className="px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider">Flagship</span>}
           <span className="text-xs font-bold uppercase tracking-widest text-white/50">{event.date}</span>
         </div>
         <h3 className="text-3xl lg:text-4xl font-bold font-display text-white mb-4 drop-shadow-sm">{event.title}</h3>
         <p className="text-white/70 font-medium text-lg leading-relaxed mb-6">{event.desc}</p>
         
         <div className={`flex items-center gap-4 ${isEven ? 'md:justify-end' : 'justify-start'}`}>
           <span className="text-sm font-bold text-white/40 uppercase tracking-wider">{event.spots}</span>
           <Link to="/events" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-white transition-colors">
              Register <ArrowRight className="h-4 w-4" />
           </Link>
         </div>
       </motion.div>

       {/* Image */}
       <motion.div style={{ opacity, scale }} className={`flex-1 w-full md:w-1/2 ${isEven ? 'md:pl-12' : 'md:pr-12'} pl-20 md:pl-0`}>
          <div className="group relative aspect-video rounded-3xl overflow-hidden border border-white/10 bg-white/5 shadow-2xl">
             <img src={event.image} alt={event.title} className="absolute inset-0 h-full w-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
             <div className="absolute inset-0 bg-gradient-to-t from-[#050B14]/80 via-transparent to-transparent pointer-events-none" />
          </div>
       </motion.div>
    </div>
  )
}

function ChaptersInteractive() {
  const [active, setActive] = useState(0);
  const chapters = [
    { code: "CS", name: "Computer Society", focus: "AI, software, systems", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop" },
    { code: "RAS", name: "Robotics & Automation", focus: "Hardware, control, robotics", img: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=2070&auto=format&fit=crop" },
    { code: "PES", name: "Power & Energy", focus: "Energy, smart grid", img: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=2070&auto=format&fit=crop" },
    { code: "WIE", name: "Women in Engineering", focus: "Mentorship, leadership", img: "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=2069&auto=format&fit=crop" },
    { code: "SPS", name: "Signal Processing", focus: "DSP, vision, audio", img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=2034&auto=format&fit=crop" },
    { code: "COMSOC", name: "Communications", focus: "Networks, wireless", img: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=2070&auto=format&fit=crop" },
    { code: "CIS", name: "Computational Intelligence Society", focus: "Neural nets, fuzzy systems", img: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1965&auto=format&fit=crop" },
  ];

  return (
    <section className="py-16 lg:py-24 bg-background relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '48px 48px' }}></div>
      <div className="container-page max-w-7xl relative z-10">
        <BlurFade y={14} className="text-center max-w-3xl mx-auto mb-8 lg:mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Our Ecosystem</p>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl font-display text-white">
            Find your tribe. <br/>Build your niche.
          </h2>
        </BlurFade>
        
        <div className="flex flex-col lg:flex-row h-[600px] lg:h-[400px] w-full gap-2 p-2 rounded-[2rem] bg-white/5 backdrop-blur-sm border border-white/10">
          {chapters.map((c, idx) => {
            const isActive = active === idx;
            return (
              <motion.div
                key={c.code}
                onHoverStart={() => setActive(idx)}
                onClick={() => setActive(idx)}
                className="relative overflow-hidden rounded-3xl cursor-pointer border border-white/10 bg-white/5"
                animate={{ 
                  flex: isActive ? 5 : 1,
                  opacity: isActive ? 1 : 0.6 
                }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <img 
                  src={c.img} 
                  alt={c.name} 
                  className={isActive ? "absolute inset-0 h-full w-full object-cover grayscale-0 scale-100 transition-all duration-1000" : "absolute inset-0 h-full w-full object-cover grayscale scale-110 transition-all duration-1000"}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent" />
                
                <div className="absolute inset-0 p-4 lg:p-6 flex flex-col">
                  {/* Top Header */}
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold text-xs shrink-0">
                      {c.code}
                    </div>
                    {isActive && (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="hidden lg:block whitespace-nowrap font-bold text-white tracking-widest uppercase text-xs truncate pr-4"
                      >
                        {c.name}
                      </motion.div>
                    )}
                  </div>

                  {/* Bottom Content (Only visible when active or on mobile) */}
                  <div className={`mt-auto flex-col ${isActive ? 'flex' : 'hidden lg:hidden'}`}>
                    <motion.h3 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="text-2xl lg:text-3xl font-bold font-display text-white mb-1 drop-shadow-md"
                    >
                      {c.name}
                    </motion.h3>
                    <motion.p 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="text-white/80 font-medium text-sm lg:text-base drop-shadow-md"
                    >
                      {c.focus}
                    </motion.p>
                  </div>
                  
                  {/* Vertical text for inactive state on desktop */}
                  {!isActive && (
                    <div className="hidden lg:flex mt-auto h-full items-end justify-center pb-6">
                       <span className="text-white/60 font-bold tracking-widest uppercase text-sm -rotate-90 whitespace-nowrap">
                         {c.code}
                       </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Testimonial() {
  const reviews = [
    { name: "Ananya R.", role: "CSE '25 · CS Chapter", text: "Joining IEEE CUSB in my first year is the single best decision I made on campus. The workshops gave me skills, the chapter gave me a team.", img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" },
    { name: "Rahul S.", role: "AIML '26", text: "The Hackathons organized by IEEE CUSB pushed me to build real-world AI projects. The mentors are incredibly supportive.", img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=100&auto=format&fit=crop" },
    { name: "Priya M.", role: "ECE '24", text: "Through the robotics workshops, I transitioned from simple Arduino projects to building complex autonomous systems.", img: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=100&auto=format&fit=crop" },
    { name: "Kabir D.", role: "CSE '25", text: "The network here is unmatched. Thanks to IEEE, I got connected with seniors who referred me for my first internship.", img: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=100&auto=format&fit=crop" },
    { name: "Sneha V.", role: "BCA '26", text: "As a beginner, I was intimidated by tech clubs. IEEE CUSB welcomed me and taught me full-stack development from scratch.", img: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=100&auto=format&fit=crop" },
    { name: "Arjun K.", role: "CSE '24", text: "Leading a technical chapter helped me develop leadership skills that I could never learn inside a regular classroom.", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop" },
  ];

  return (
    <section className="border-b border-border/60 py-24 bg-background relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '48px 48px' }}></div>
      
      <div className="container-page mb-12">
        <div className="text-center">
           <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Community</p>
           <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl font-display text-white">
             Powered by Students.
           </h2>
        </div>
      </div>

      <div className="relative flex overflow-hidden w-full group">
        <motion.div
          className="flex whitespace-nowrap gap-6 pl-6"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ ease: "linear", duration: 35, repeat: Infinity }}
        >
           {/* Duplicate the array to make the infinite scroll seamless */}
           {[...reviews, ...reviews].map((r, idx) => (
             <div key={idx} className="w-[350px] shrink-0 whitespace-normal p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md shadow-xl transition-all duration-300 hover:bg-white/10">
                <div className="flex items-center gap-4 mb-4">
                  <img src={r.img} alt={r.name} className="h-12 w-12 rounded-full object-cover border border-white/20" />
                  <div>
                    <h4 className="font-bold text-white font-display">{r.name}</h4>
                    <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">{r.role}</p>
                  </div>
                </div>
                <p className="text-white/70 leading-relaxed font-medium text-sm">"{r.text}"</p>
             </div>
           ))}
        </motion.div>
        
        {/* Gradient overlays to hide the edges */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="py-24 bg-background relative overflow-hidden">
      <div className="container-page relative z-10">
        <BlurFade y={18}>
          <div className="relative overflow-hidden rounded-[3rem] border border-white/10 bg-[#050B14] px-6 py-20 text-center sm:px-16 shadow-2xl">
            {/* Dark glassmorphic background & glows */}
            <div className="absolute inset-0 bg-white/5" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[300px] bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
            
            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl font-display drop-shadow-md">
                Ready to build the future?
              </h2>
              <p className="mx-auto mt-6 text-balance text-lg font-medium leading-relaxed text-white/70">
                Open to every Chandigarh University student. Membership unlocks exclusive events, technical chapters, 
                mentorship, and the global IEEE community.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/signup" className="w-full sm:w-auto">
                   <div className="flex h-14 w-full sm:w-auto items-center justify-center rounded-full bg-white px-10 text-lg font-bold text-black hover:bg-gray-200 transition-all cursor-pointer shadow-[0_0_20px_-5px_rgba(255,255,255,0.4)]">
                     Become a Member
                   </div>
                </Link>
                <Link to="/events" className="w-full sm:w-auto">
                   <div className="group flex h-14 w-full sm:w-auto items-center justify-center rounded-full bg-white/10 border border-white/10 px-10 text-lg font-bold text-white hover:bg-white/20 transition-all cursor-pointer">
                     Browse Events
                   </div>
                </Link>
              </div>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
