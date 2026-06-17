import { createFileRoute } from "@tanstack/react-router";
import { Shield, Link as LinkIcon, ArrowRight } from "lucide-react";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/app/opportunities")({
  component: OpportunitiesPage,
});

function OpportunitiesPage() {
  const { isVolunteer, isCore, isSecretary, isLeadership } = Route.useRouteContext() as any;
  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Shield className="h-8 w-8 text-blue-400" />
          Opportunities & Growth
        </h1>
        <p className="text-white/60 mt-2">Level up your involvement in the branch and unlock global benefits.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {isSecretary ? (
          /* GLOBAL LEADERSHIP CTA */
          <SpotlightCard className="border border-purple-500/30 bg-gradient-to-br from-purple-900/40 to-[#050B14] p-8 sm:p-10 rounded-3xl relative overflow-hidden group h-full">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
            <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/20 blur-[60px] rounded-full pointer-events-none" />
            
            <div className="relative z-10 flex flex-col h-full">
              <Shield className="h-12 w-12 text-purple-400 mb-6 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
              <h3 className="text-3xl font-bold text-white mb-4">Global Leadership</h3>
              <p className="text-lg text-purple-100/70 mb-10 leading-relaxed flex-1">You are already leading the branch. Elevate your impact by applying for Regional or Global IEEE Executive positions and connect with global leaders.</p>
              <Button className="w-full h-14 bg-purple-500 hover:bg-purple-400 text-white font-bold text-lg border-none shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all" onClick={() => toast.success("Redirecting to IEEE Global applications...")}>
                Explore Global Positions <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </SpotlightCard>
        ) : isCore ? (
          /* LEADERSHIP PATHWAY CTA */
          <SpotlightCard className="border border-orange-500/30 bg-gradient-to-br from-orange-900/40 to-[#050B14] p-8 sm:p-10 rounded-3xl relative overflow-hidden group h-full">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
            <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/20 blur-[60px] rounded-full pointer-events-none" />
            
            <div className="relative z-10 flex flex-col h-full">
              <Shield className="h-12 w-12 text-orange-400 mb-6 drop-shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
              <h3 className="text-3xl font-bold text-white mb-4">Executive Pathway</h3>
              <p className="text-lg text-orange-100/70 mb-10 leading-relaxed flex-1">You're organizing amazing events. Ready for Executive duties? Joint Secretaries and Secretaries manage entire divisions and oversee operations.</p>
              <Button className="w-full h-14 bg-orange-500 hover:bg-orange-400 text-white font-bold text-lg border-none shadow-[0_0_20px_rgba(249,115,22,0.3)] hover:shadow-[0_0_30px_rgba(249,115,22,0.5)] transition-all" onClick={() => toast.success("Leadership applications open in spring!")}>
                Learn More <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </SpotlightCard>
        ) : isVolunteer ? (
          /* CORE TEAM PATHWAY CTA */
          <SpotlightCard className="border border-emerald-500/30 bg-gradient-to-br from-emerald-900/40 to-[#050B14] p-8 sm:p-10 rounded-3xl relative overflow-hidden group h-full">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/20 blur-[60px] rounded-full pointer-events-none" />
            
            <div className="relative z-10 flex flex-col h-full">
              <Shield className="h-12 w-12 text-emerald-400 mb-6 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]" />
              <h3 className="text-3xl font-bold text-white mb-4">Core Team Pathway</h3>
              <p className="text-lg text-emerald-100/70 mb-10 leading-relaxed flex-1">You're already making an impact as a volunteer! Ready to take the next step? Core Team members lead entire chapters, manage budgets, and direct the branch's technical vision.</p>
              <Button className="w-full h-14 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-lg border-none shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all" onClick={() => toast.success("Core team interviews open next semester!")}>
                Learn More <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </SpotlightCard>
        ) : (
          /* LEVEL UP VOLUNTEER CTA */
          <SpotlightCard className="border border-blue-500/30 bg-gradient-to-br from-blue-900/40 to-[#050B14] p-8 sm:p-10 rounded-3xl relative overflow-hidden group h-full">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/20 blur-[60px] rounded-full pointer-events-none" />
            
            <div className="relative z-10 flex flex-col h-full">
              <Shield className="h-12 w-12 text-blue-400 mb-6 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />
              <h3 className="text-3xl font-bold text-white mb-4">Level Up: Volunteer</h3>
              <p className="text-lg text-blue-100/70 mb-10 leading-relaxed flex-1">Join the core operating team. Help organize flagship events, gain leadership experience, and build your technical resume. Make a tangible impact on the student body.</p>
              <Button className="w-full h-14 bg-blue-500 hover:bg-blue-400 text-white font-bold text-lg border-none shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-all" onClick={() => toast.success("Volunteer applications open next semester!")}>
                Apply Now <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </SpotlightCard>
        )}

        {/* IEEE GLOBAL ID */}
        <SpotlightCard className="border border-white/10 bg-[#050B14] p-8 sm:p-10 rounded-3xl h-full flex flex-col">
          <div className="relative z-10 flex flex-col h-full">
            <LinkIcon className="h-12 w-12 text-primary mb-6 drop-shadow-[0_0_15px_rgba(37,99,235,0.5)]" />
            <h3 className="text-3xl font-bold text-white mb-4">Official IEEE Member?</h3>
            <p className="text-lg text-white/50 mb-10 leading-relaxed flex-1">Link your global IEEE Member ID to unlock premium branch benefits, voting rights, and access to exclusive global IEEE resources and global competitions.</p>
            <div className="flex flex-col gap-4">
              <Input placeholder="Enter IEEE Member ID" className="bg-black/50 border-white/10 text-white h-14 focus-visible:ring-primary/50 text-lg px-6" />
              <Button className="h-14 bg-primary hover:bg-primary/90 text-black font-bold text-lg shadow-[0_0_15px_rgba(37,99,235,0.2)]" onClick={() => toast.success("ID submitted for verification.")}>Verify & Link</Button>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
