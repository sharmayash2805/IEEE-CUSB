import { createFileRoute, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ShieldAlert, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { listMembers } from "@/lib/dashboard.functions";
import { updateUserRole } from "@/lib/roles.functions";
import { getMe } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/_authenticated/app/roles")({
  beforeLoad: ({ context }) => {
    // @ts-expect-error context type inference
    if (!context.isAdmin) throw redirect({ to: "/app" });
  },
  component: RolesPage,
});

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin", color: "text-red-400" },
  { value: "chair", label: "Chair", color: "text-orange-400" },
  { value: "vice_chair", label: "Vice Chair", color: "text-amber-400" },
  { value: "secretary", label: "Secretary", color: "text-yellow-400" },
  { value: "joint_secretary", label: "Joint Secretary", color: "text-lime-400" },
  { value: "core", label: "Core", color: "text-blue-400" },
  { value: "volunteer", label: "Volunteer", color: "text-indigo-400" },
  { value: "member", label: "Member", color: "text-white/60" },
];

function RolesPage() {
  const qc = useQueryClient();
  const fetchMembers = useServerFn(listMembers);
  const updateRole = useServerFn(updateUserRole);
  const fetchMe = useServerFn(getMe);

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: () => fetchMe() });
  const { data, isLoading } = useQuery({ queryKey: ["members"], queryFn: () => fetchMembers() });
  const [q, setQ] = useState("");

  const mut = useMutation({
    mutationFn: async ({ targetUserId, newRole, chapterId }: { targetUserId: string, newRole: string, chapterId: string | null }) => {
      return updateRole({ data: { targetUserId, newRole, chapterId } });
    },
    onSuccess: () => {
      toast.success("Role updated successfully!");
      qc.invalidateQueries({ queryKey: ["members"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading || !data) {
    return <div className="text-center py-20 text-white/40">Loading members...</div>;
  }

  const { profiles, roles, chapters } = data;
  
  // Create a map for quick role lookup
  const roleMap = new Map(roles.map(r => [r.user_id, r]));

  // Filter profiles
  const filtered = profiles.filter(
    (p) =>
      p.full_name?.toLowerCase().includes(q.toLowerCase()) ||
      p.linkedin?.toLowerCase().includes(q.toLowerCase()) ||
      p.github?.toLowerCase().includes(q.toLowerCase())
  );

  const myHighestRole = me?.roles?.reduce((max, r) => {
    const weights: Record<string, number> = { admin: 100, chair: 90, vice_chair: 85, secretary: 80, joint_secretary: 70, core: 60, volunteer: 40, member: 20 };
    return weights[r.role] > weights[max] ? r.role : max;
  }, "member") || "member";

  const isAuthorized = myHighestRole === "admin" || myHighestRole === "chair";

  if (!isAuthorized) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <ShieldAlert className="h-16 w-16 text-red-500/50 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-white/40 max-w-md">
          Only Admins and Chapter Chairs have permission to manage roles and assignments.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <ShieldCheck className="h-8 w-8 text-primary" />
          Role Management
        </h1>
        <p className="text-white/60 mt-2">Assign system roles and chapter permissions to members.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search members..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="pl-10 bg-[#050B14] border-white/10 text-white"
        />
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#050B14] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-white/5 border-b border-white/10 text-white/40">
              <tr>
                <th className="px-6 py-4 font-medium">Member</th>
                <th className="px-6 py-4 font-medium">System Role</th>
                <th className="px-6 py-4 font-medium">Chapter Assignment</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((p) => {
                const userRole = roleMap.get(p.id);
                const currentRole = userRole?.role || "member";
                const currentChapterId = userRole?.chapter_id || "none";
                const isMe = p.id === me?.profile?.id;

                const weights: Record<string, number> = { admin: 100, chair: 90, vice_chair: 85, secretary: 80, joint_secretary: 70, core: 60, volunteer: 40, member: 20 };
                const myWeight = weights[myHighestRole];
                const targetWeight = weights[currentRole];
                const canEdit = myHighestRole === 'admin' || myWeight > targetWeight;

                return (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border border-white/10">
                          <AvatarImage src={p.avatar_url || ""} />
                          <AvatarFallback className="bg-white/10 text-white">{p.full_name?.charAt(0) || '?'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-white flex items-center gap-2">
                            {p.full_name || 'Unknown'}
                            {isMe && <span className="px-1.5 py-0.5 rounded text-[10px] bg-primary/20 text-primary font-bold uppercase tracking-wider">You</span>}
                          </div>
                          <div className="text-xs text-white/40">{p.branch_year ? `Year ${p.branch_year}` : 'No year'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {isMe || !canEdit ? (
                        <div className="flex items-center w-[160px] h-10 px-3 bg-white/5 border border-white/10 rounded-md text-sm text-white/60">
                           {ROLE_OPTIONS.find(o => o.value === currentRole)?.label || currentRole}
                        </div>
                      ) : (
                        <Select
                          disabled={mut.isPending}
                          value={currentRole}
                          onValueChange={(val) => mut.mutate({ targetUserId: p.id, newRole: val, chapterId: currentChapterId === "none" ? null : currentChapterId })}
                        >
                          <SelectTrigger className="w-[160px] bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#050B14] border-white/10 text-white">
                            {ROLE_OPTIONS.filter(opt => myHighestRole === 'admin' || weights[opt.value] < myWeight).map(opt => (
                              <SelectItem key={opt.value} value={opt.value} className={opt.color + " focus:bg-white/10"}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {isMe || !canEdit || currentRole === 'admin' ? (
                        <div className="flex items-center w-[180px] h-10 px-3 bg-white/5 border border-white/10 rounded-md text-sm text-white/60">
                           {currentChapterId === 'none' ? 'Global / None' : chapters.find(c => c.id === currentChapterId)?.name || 'Unknown'}
                        </div>
                      ) : (
                        <Select
                          disabled={mut.isPending}
                          value={currentChapterId}
                          onValueChange={(val) => mut.mutate({ targetUserId: p.id, newRole: currentRole, chapterId: val === "none" ? null : val })}
                        >
                          <SelectTrigger className="w-[180px] bg-white/5 border-white/10 text-white">
                            <SelectValue placeholder="Select chapter" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#050B14] border-white/10 text-white">
                            <SelectItem value="none" className="text-white/40 focus:bg-white/10">Global / None</SelectItem>
                            {chapters.map(ch => (
                              <SelectItem key={ch.id} value={ch.id} className="focus:bg-white/10 text-white">
                                {ch.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {isMe ? (
                        <span className="text-xs text-white/40 italic">Cannot edit self</span>
                      ) : !canEdit ? (
                        <span className="text-xs text-white/40 italic">Not authorized</span>
                      ) : (
                        <div className="h-8"></div> // Placeholder for layout
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-white/40">
                    No members found matching "{q}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}