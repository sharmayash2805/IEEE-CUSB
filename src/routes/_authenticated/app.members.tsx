import { createFileRoute, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Linkedin, Github, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getMemberPerformance } from "@/lib/tasks.functions";
import { listMembers } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/_authenticated/app/members")({
  beforeLoad: ({ context }) => {
    // @ts-expect-error context type inference
    if (!context.isLeadership) throw redirect({ to: "/app" });
  },
  component: MembersPage,
});

const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  chair: "Chair",
  vice_chair: "Vice Chair",
  secretary: "Secretary",
  chapter_lead: "Chapter Lead",
  core: "Core",
  member: "Member",
};

function MembersPage() {
  const fetchMembers = useServerFn(listMembers);
  const { data, isLoading } = useQuery({ queryKey: ["members"], queryFn: () => fetchMembers() });
  const [q, setQ] = useState("");
  const [selectedMember, setSelectedMember] = useState<string | null>(null);

  const chapters = useMemo(() => {
    const m = new Map<string, string>();
    (data?.chapters ?? []).forEach((c) => m.set(c.id, c.name));
    return m;
  }, [data?.chapters]);

  const rolesByUser = useMemo(() => {
    const m = new Map<string, string[]>();
    (data?.roles ?? []).forEach((r) => {
      const list = m.get(r.user_id) ?? [];
      list.push(r.role);
      m.set(r.user_id, list);
    });
    return m;
  }, [data?.roles]);

  const filtered = (data?.profiles ?? []).filter((p) => {
    if (!q) return true;
    const hay = `${p.full_name} ${p.branch_year ?? ""} ${chapters.get(p.chapter_id ?? "") ?? ""}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
          <p className="text-sm text-muted-foreground">Branch directory across all chapters.</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search members..."
            className="pl-8"
          />
        </div>
      </div>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">No members match your search.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => {
            const roles = rolesByUser.get(p.id) ?? [];
            const chapter = p.chapter_id ? chapters.get(p.chapter_id) : null;
            const initials = (p.full_name || "?")
              .split(" ")
              .map((s) => s[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();
            return (
              <Card key={p.id}>
                <CardContent className="flex items-start gap-4 p-5">
                  <Avatar className="h-12 w-12">
                    {p.avatar_url ? <AvatarImage src={p.avatar_url} alt={p.full_name} /> : null}
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{p.full_name || "Unnamed"}</div>
                    <div className="text-xs text-muted-foreground">
                      {[chapter, p.branch_year].filter(Boolean).join(" · ") || "No chapter"}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {roles.length === 0 ? (
                        <Badge variant="secondary" className="text-[10px]">Member</Badge>
                      ) : (
                        roles.map((r) => (
                          <Badge key={r} variant="secondary" className="text-[10px]">
                            {ROLE_LABEL[r] ?? r}
                          </Badge>
                        ))
                      )}
                    </div>
                    {(p.linkedin || p.github) && (
                      <div className="mt-3 flex gap-2">
                        {p.linkedin && (
                          <a href={p.linkedin} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary">
                            <Linkedin className="h-4 w-4" />
                          </a>
                        )}
                        {p.github && (
                          <a href={p.github} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary">
                            <Github className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    )}
                    
                    {!roles.includes("admin") && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-4 w-full"
                        onClick={() => setSelectedMember(p.id)}
                      >
                        View Activity Ledger
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      
      <LedgerDialog 
        userId={selectedMember} 
        open={!!selectedMember} 
        onClose={() => setSelectedMember(null)} 
        userName={selectedMember ? filtered.find(p => p.id === selectedMember)?.full_name || "Member" : ""}
      />
    </div>
  );
}

function LedgerDialog({ userId, open, onClose, userName }: { userId: string | null; open: boolean; onClose: () => void; userName: string }) {
  const fetchPerf = useServerFn(getMemberPerformance);
  const { data, isLoading } = useQuery({
    queryKey: ["performance", userId],
    queryFn: () => fetchPerf({ data: { userId: userId! } }),
    enabled: !!userId,
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md bg-[#050B14] border border-white/10 text-white">
        <DialogHeader>
          <DialogTitle>{userName}'s Activity Ledger</DialogTitle>
        </DialogHeader>
        
        {isLoading || !data ? (
          <div className="p-8 text-center text-white/40">Loading metrics...</div>
        ) : (
          <div className="mt-4 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                <div className="text-3xl font-bold text-white">{data.tasksAssigned}</div>
                <div className="text-xs text-white/40 uppercase tracking-wider mt-1">Assigned</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                <div className="text-3xl font-bold text-emerald-400">{data.tasksCompleted}</div>
                <div className="text-xs text-emerald-400/50 uppercase tracking-wider mt-1">Completed</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                <div className="text-3xl font-bold text-red-400">{data.missedDeadlines}</div>
                <div className="text-xs text-red-400/50 uppercase tracking-wider mt-1">Missed Deadlines</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                <div className="text-3xl font-bold text-primary">{data.completionRate}%</div>
                <div className="text-xs text-primary/50 uppercase tracking-wider mt-1">Completion Rate</div>
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-semibold text-white/80 mb-3">Recent Tasks</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                {data.tasks.length === 0 ? (
                  <p className="text-xs text-white/40 text-center py-4">No tasks assigned yet.</p>
                ) : (
                  data.tasks.slice(0, 10).map((t: any) => (
                    <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                      <div className="truncate pr-4">
                        <div className="text-sm text-white truncate">{t.title}</div>
                        <div className="text-[10px] text-white/40 mt-0.5">{new Date(t.created_at).toLocaleDateString()}</div>
                      </div>
                      <Badge variant="outline" className={`text-[10px] capitalize shrink-0 ${
                        t.status === 'completed' ? 'border-emerald-500/30 text-emerald-400' :
                        t.status === 'in_progress' ? 'border-blue-500/30 text-blue-400' :
                        'border-white/20 text-white/60'
                      }`}>
                        {t.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}