import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, ExternalLink } from "lucide-react";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/app/resources")({
  component: ResourcesPage,
});

function ResourcesPage() {
  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <BookOpen className="h-8 w-8 text-emerald-400" />
          Technical Resources
        </h1>
        <p className="text-white/60 mt-2">Official learning materials, open-source repositories, and workshop archives.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <SpotlightCard className="border border-white/10 bg-[#050B14] p-6 sm:p-8 rounded-3xl h-full flex flex-col group cursor-pointer hover:border-emerald-500/30 transition-colors" onClick={() => toast.success("Opening GitHub...")}>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">CUSB Open Source</h3>
            <p className="text-sm text-white/50 leading-relaxed mb-6">Explore our official GitHub organization containing project source codes, including the core OS platform.</p>
          </div>
          <div className="flex items-center justify-between text-sm text-emerald-400 font-medium">
            <span>View GitHub</span>
            <ExternalLink className="h-4 w-4" />
          </div>
        </SpotlightCard>

        <SpotlightCard className="border border-white/10 bg-[#050B14] p-6 sm:p-8 rounded-3xl h-full flex flex-col group cursor-pointer hover:border-blue-500/30 transition-colors" onClick={() => toast.success("Opening Drive...")}>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">Web Dev Bootcamp</h3>
            <p className="text-sm text-white/50 leading-relaxed mb-6">Access slides, assignments, and recording links from the recent Web Development Bootcamp series.</p>
          </div>
          <div className="flex items-center justify-between text-sm text-blue-400 font-medium">
            <span>Access Drive</span>
            <ExternalLink className="h-4 w-4" />
          </div>
        </SpotlightCard>

        <SpotlightCard className="border border-white/10 bg-[#050B14] p-6 sm:p-8 rounded-3xl h-full flex flex-col group cursor-pointer hover:border-orange-500/30 transition-colors" onClick={() => toast.success("Opening Colab...")}>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">ML Workshop Notebooks</h3>
            <p className="text-sm text-white/50 leading-relaxed mb-6">Interactive Google Colab notebooks covering basic neural networks to advanced computer vision.</p>
          </div>
          <div className="flex items-center justify-between text-sm text-orange-400 font-medium">
            <span>Open Colab</span>
            <ExternalLink className="h-4 w-4" />
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
