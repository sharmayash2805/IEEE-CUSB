import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Megaphone, Plus, AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { listAnnouncements, createAnnouncement } from "@/lib/announcements.functions";
import { getMe } from "@/lib/dashboard.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/app/announcements")({
  component: AnnouncementsPage,
});

function AnnouncementsPage() {
  const qc = useQueryClient();
  const fetchMe = useServerFn(getMe);
  const fetchAnn = useServerFn(listAnnouncements);

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: () => fetchMe() });
  const { data: announcements = [], isLoading, error } = useQuery({ queryKey: ["announcements"], queryFn: () => fetchAnn() });

  // Real-time Subscription
  useEffect(() => {
    const channel = supabase
      .channel('public:announcements')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'announcements' },
        (payload) => {
          qc.invalidateQueries({ queryKey: ["announcements"] });
          if (payload.new.is_important) {
            toast("New Important Announcement", {
              description: payload.new.title,
              icon: <AlertCircle className="h-4 w-4 text-red-500" />
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [qc]);

  const isCoreOrAbove = (me?.roles?.some(r => ['admin', 'core', 'chair', 'vice_chair', 'secretary', 'joint_secretary', 'chapter_lead'].includes(r.role))) ?? false;
  const isStrictlyJointSecretary = (me?.roles?.some(r => r.role === 'joint_secretary') && !me?.roles?.some(r => ['admin', 'chair', 'vice_chair', 'secretary'].includes(r.role))) ?? false;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <Megaphone className="h-8 w-8 text-primary" />
            Notice Board
          </h1>
          <p className="text-white/60 mt-2">Official chapter broadcasts and updates.</p>
        </div>
        {isCoreOrAbove && <PostAnnouncementDialog isDraftMode={isStrictlyJointSecretary} />}
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-white/40">Loading announcements...</div>
      ) : error ? (
        <div className="text-center py-20 text-red-400">Error: {error.message}</div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-20 bg-[#050B14] rounded-2xl border border-white/10">
          <Megaphone className="h-12 w-12 text-white/20 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white">No announcements yet</h3>
          <p className="text-sm text-white/40 mt-1">Check back later for updates.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {announcements.map((a: any) => (
            <div 
              key={a.id} 
              className={`p-6 rounded-2xl border transition-all ${
                a.is_important 
                  ? 'bg-red-500/5 border-red-500/30 shadow-[0_0_30px_-10px_rgba(239,68,68,0.2)]' 
                  : 'bg-[#050B14] border-white/10'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border border-white/10">
                    <AvatarImage src={a.author?.avatar_url} />
                    <AvatarFallback className="bg-white/10 text-white">{a.author?.full_name?.charAt(0) || '?'}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-white">{a.author?.full_name || 'Leadership'}</div>
                    <div className="text-xs text-white/40 flex items-center gap-1.5">
                      <Clock className="h-3 w-3" />
                      {new Date(a.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                  </div>
                </div>
                {a.is_important && (
                  <div className="px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold flex items-center gap-1.5 uppercase tracking-wider">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Important
                  </div>
                )}
              </div>
              
              <div className="mt-5">
                <h3 className={`text-xl font-bold mb-3 ${a.is_important ? 'text-white' : 'text-white/90'}`}>{a.title}</h3>
                <p className="text-white/70 whitespace-pre-wrap leading-relaxed text-sm/6">
                  {a.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PostAnnouncementDialog({ isDraftMode }: { isDraftMode: boolean }) {
  const qc = useQueryClient();
  const create = useServerFn(createAnnouncement);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", isImportant: false });

  const mut = useMutation({
    mutationFn: async () => {
      if (!form.title || !form.content) throw new Error("Title and content are required");
      return create({ data: form });
    },
    onSuccess: () => {
      toast.success("Announcement posted");
      qc.invalidateQueries({ queryKey: ["announcements"] });
      setOpen(false);
      setForm({ title: "", content: "", isImportant: false });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-black hover:bg-primary/90 font-semibold shadow-[0_0_20px_-5px_rgba(255,255,255,0.4)] transition-all">
          <Plus className="mr-2 h-4 w-4" /> {isDraftMode ? "Draft Update" : "Post Update"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl bg-[#050B14] border border-white/10 text-white">
        <DialogHeader><DialogTitle className="text-xl">{isDraftMode ? "Draft Announcement" : "Post Announcement"}</DialogTitle></DialogHeader>
        <div className="grid gap-5 mt-4">
          <div>
            <Label className="text-white/80">Title</Label>
            <Input className="mt-2 bg-white/5 border-white/10 text-white font-medium" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="E.g., Final Call for Phase 3 Designs" />
          </div>
          <div>
            <Label className="text-white/80">Message</Label>
            <Textarea className="mt-2 bg-white/5 border-white/10 text-white min-h-[150px] resize-none" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="What do you want to broadcast to the chapter?" />
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-white/5">
            <div>
              <Label className="text-white font-medium flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-400" />
                Mark as Important
              </Label>
              <p className="text-[10px] text-white/40 mt-1">Highlights the post in red to grab attention.</p>
            </div>
            <Switch checked={form.isImportant} onCheckedChange={(v) => setForm({ ...form, isImportant: v })} />
          </div>
        </div>
        <DialogFooter className="mt-6 flex items-center justify-between w-full sm:justify-between">
          {isDraftMode ? (
            <div className="text-xs text-amber-400 flex items-center gap-1.5"><Clock className="h-4 w-4"/> Requires Secretary Approval</div>
          ) : (
            <div />
          )}
          <div className="flex gap-2 items-center">
            <Button variant="ghost" className="text-white/70 hover:bg-white/10 hover:text-white" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="bg-primary hover:bg-primary/90 text-black font-semibold" onClick={() => mut.mutate()} disabled={mut.isPending}>
              {mut.isPending ? "Submitting…" : (isDraftMode ? "Submit for Review" : "Broadcast")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}