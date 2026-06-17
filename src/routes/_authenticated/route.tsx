import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/login" });

    const { data: rolesData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id);

    const roles = rolesData?.map((r) => r.role) ?? [];
    const isAdmin = roles.some((r) => ["admin", "chair", "vice_chair"].includes(r));
    const isSuperAdmin = roles.some((r) => ["admin", "chair"].includes(r));
    const isLeadership = roles.some((r) => ["admin", "chair", "vice_chair", "secretary", "joint_secretary", "chapter_lead"].includes(r));
    const isSecretary = roles.some((r) => ["admin", "chair", "vice_chair", "secretary", "joint_secretary"].includes(r));
    const isCore = roles.some((r) => ["admin", "chair", "vice_chair", "secretary", "joint_secretary", "core", "chapter_lead"].includes(r));
    const isVolunteer = roles.some((r) => ["admin", "chair", "vice_chair", "secretary", "joint_secretary", "core", "chapter_lead", "volunteer"].includes(r));

    return { user: data.user, roles, isAdmin, isSuperAdmin, isLeadership, isSecretary, isCore, isVolunteer };
  },
  component: () => <Outlet />,
});