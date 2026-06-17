import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { getMe } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/_authenticated/app")({
  component: AppLayout,
});

const ADMIN_ROLES = new Set(["admin", "chair"]);
const CORE_ROLES = new Set([...ADMIN_ROLES, "vice_chair", "secretary", "core", "chapter_lead"]);
const VOLUNTEER_ROLES = new Set([...CORE_ROLES, "volunteer"]);

function AppLayout() {
  const { isAdmin, isSuperAdmin, isCore, isLeadership, isVolunteer } = Route.useRouteContext() as any;
  const fetchMe = useServerFn(getMe);
  const { data } = useQuery({ queryKey: ["me"], queryFn: () => fetchMe() });
  
  const navigate = useNavigate();

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-[#050B14] text-foreground relative overflow-hidden">
        {/* Background Dot Grid */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '48px 48px' }}></div>
        <AppSidebar isAdmin={isAdmin} isSuperAdmin={isSuperAdmin} isCore={isCore} isLeadership={isLeadership} isVolunteer={isVolunteer} />
        <div className="flex flex-1 flex-col relative z-10 overflow-hidden">
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-white/10 bg-white/5 px-4 backdrop-blur-xl shadow-lg">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <span className="text-sm text-muted-foreground">Dashboard</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate({ to: "/app/settings" })}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                {data?.profile?.full_name ?? "Account"}
              </button>
            </div>
          </header>
          <main className="flex-1 p-6 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}