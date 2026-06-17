import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  Calendar,
  MessageSquare,
  Megaphone,
  Settings,
  Shield,
  BookOpen,
  LogOut,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/layout/logo";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";

type NavItem = { title: string; url: string; icon: typeof LayoutDashboard; exact?: boolean };

const allItems: (NavItem & { requiresRole?: 'volunteer' | 'core' | 'leadership' })[] = [
  { title: "Home", url: "/app", icon: LayoutDashboard, exact: true },
  { title: "Announcements", url: "/app/announcements", icon: Megaphone },
  { title: "Resources", url: "/app/resources", icon: BookOpen },
  { title: "Opportunities", url: "/app/opportunities", icon: Shield },
  { title: "Tasks", url: "/app/tasks", icon: CheckSquare, requiresRole: 'volunteer' },
  { title: "Chat", url: "/app/chat", icon: MessageSquare, requiresRole: 'volunteer' },
  { title: "Events", url: "/app/events", icon: Calendar, requiresRole: 'core' },
  { title: "Members", url: "/app/members", icon: Users, requiresRole: 'leadership' },
];

const adminItems: NavItem[] = [
  { title: "Roles", url: "/app/roles", icon: Shield },
];

export function AppSidebar({ isAdmin, isSuperAdmin, isLeadership, isCore, isVolunteer }: { isAdmin: boolean, isSuperAdmin: boolean, isLeadership: boolean, isCore: boolean, isVolunteer: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  const isActive = (url: string, exact?: boolean) =>
    exact ? pathname === url : pathname === url || pathname.startsWith(url + "/");

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-border/60 px-3 py-3">
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {allItems
                .filter(item => {
                  if (item.requiresRole === 'leadership' && !isLeadership) return false;
                  if (item.requiresRole === 'core' && !isCore) return false;
                  if (item.requiresRole === 'volunteer' && !isVolunteer) return false;
                  return true;
                })
                .map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url, item.exact)}>
                    <Link to={item.url} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {isSuperAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)}>
                      <Link to={item.url} className="flex items-center gap-2">
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t border-border/60">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link to="/app/settings" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={signOut} className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}