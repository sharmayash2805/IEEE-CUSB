import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function getRoleWeight(role: string): number {
  switch (role) {
    case 'admin': return 100;
    case 'chair': return 90;
    case 'vice_chair': return 85;
    case 'secretary': return 80;
    case 'chapter_lead': return 70;
    case 'core': return 60;
    case 'volunteer': return 40;
    case 'member': return 20;
    default: return 20;
  }
}

export const updateUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { targetUserId: string; newRole: string; chapterId: string | null }) => d)
  .handler(async ({ data: { targetUserId, newRole, chapterId }, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { userId } = context;

    // Admin cannot change their own role to prevent accidental lockout
    if (userId === targetUserId) {
      throw new Error("You cannot change your own role.");
    }

    // Check my role
    const { data: myRoles } = await supabaseAdmin.from("user_roles").select("role, chapter_id").eq("user_id", userId);
    const myRoleWeights = (myRoles || []).map(r => getRoleWeight(r.role));
    const maxMyWeight = myRoleWeights.length > 0 ? Math.max(...myRoleWeights) : 20;

    // Check target's current role
    const { data: targetRoleData } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", targetUserId).maybeSingle();
    const targetWeight = targetRoleData ? getRoleWeight(targetRoleData.role) : 20;

    const newRoleWeight = getRoleWeight(newRole);

    if (maxMyWeight < 90) {
      // Must be Admin (100) or Chair (90) to change roles.
      throw new Error("You must be an Admin or Chapter Chair to change roles.");
    }

    if (maxMyWeight < 100) {
      // I am a Chair (90).
      // I cannot assign Admin (100) or Chair (90)
      if (newRoleWeight >= 90) {
        throw new Error("You cannot assign roles equal to or higher than Chair.");
      }
      // I cannot modify someone who is already a Chair or Admin
      if (targetWeight >= 90) {
         throw new Error("You cannot modify the role of an Admin or Chair.");
      }
      // I can only assign within my chapter
      const myChairRole = myRoles?.find(r => r.role === 'chair');
      if (!myChairRole || myChairRole.chapter_id !== chapterId) {
        throw new Error("You can only assign roles within your own chapter.");
      }
    }

    const { error } = await supabaseAdmin.from("user_roles").upsert({
      user_id: targetUserId,
      role: newRole,
      chapter_id: chapterId,
    });

    if (error) throw new Error(error.message);
  });
