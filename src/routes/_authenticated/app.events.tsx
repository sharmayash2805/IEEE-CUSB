import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Calendar, MapPin, ExternalLink, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { listEventsAdmin, upsertEvent } from "@/lib/events.functions";
import { listChapters } from "@/lib/dashboard.functions";
import { SpotlightCard } from "@/components/motion/spotlight-card";

export const Route = createFileRoute("/_authenticated/app/events")({
  beforeLoad: ({ context }) => {
    // @ts-expect-error context type inference
    if (!context.isCore) throw redirect({ to: "/app" });
  },
  component: EventsAdminPage,
});

const STATUS_COLOR: Record<string, "default" | "secondary" | "outline"> = {
  draft: "outline",
  published: "default",
  completed: "secondary",
  cancelled: "outline",
};

import { ShieldAlert } from "lucide-react";
import { getMe } from "@/lib/dashboard.functions";

const CORE_ROLES = new Set(["admin", "chair", "vice_chair", "secretary", "core", "chapter_lead"]);

function EventsAdminPage() {
  const fetchMe = useServerFn(getMe);
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: () => fetchMe() });
  
  const fetchEvents = useServerFn(listEventsAdmin);
  const fetchChapters = useServerFn(listChapters);
  const { data: events = [] } = useQuery({ queryKey: ["events-admin"], queryFn: () => fetchEvents() });
  const { data: chapters = [] } = useQuery({ queryKey: ["chapters"], queryFn: () => fetchChapters() });
  const chapterName = (id: string) => chapters.find((c) => c.id === id)?.name ?? "—";
  const [open, setOpen] = useState(false);

  const isCore = me?.roles?.some(r => CORE_ROLES.has(r.role)) ?? false;

  if (me && !isCore) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <ShieldAlert className="h-16 w-16 text-red-500/50 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-white/40 max-w-md">
          The Events Control Center is restricted to Core Team members and above.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white font-display">Events Control</h1>
          <p className="text-sm text-white/60 mt-1">Manage operations for your chapter's events.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)] transition-all"><Plus className="mr-2 h-4 w-4" /> Create New Event</Button>
          </DialogTrigger>
          <EventDialog chapters={chapters} onClose={() => setOpen(false)} />
        </Dialog>
      </div>

      {events.length === 0 ? (
        <SpotlightCard className="border border-white/10 bg-white/5 p-12 text-center rounded-2xl">
          <p className="text-muted-foreground">No events found. Start by creating a new one.</p>
        </SpotlightCard>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {events.map((e) => (
            <Link key={e.id} to="/app/events/$id" params={{ id: e.id }} className="group">
              <SpotlightCard className="h-full border border-white/10 bg-[#050B14]/80 p-0 overflow-hidden hover:bg-white/5 transition-colors rounded-2xl flex flex-col">
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground backdrop-blur-md">
                      {chapterName(e.chapter_id)}
                    </span>
                    <Badge variant={STATUS_COLOR[e.status] ?? "outline"} className="capitalize">{e.status}</Badge>
                  </div>
                  
                  <h3 className="text-xl font-semibold text-white tracking-tight leading-tight group-hover:text-primary transition-colors">
                    {e.title}
                  </h3>
                  {e.is_flagship && <Badge variant="outline" className="mt-2 text-[10px] bg-primary/10 text-primary border-primary/20">Flagship</Badge>}

                  <div className="mt-6 space-y-2 text-sm text-white/60">
                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4" /> {new Date(e.starts_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</div>
                    {e.venue && <div className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {e.venue}</div>}
                    {e.seats && <div className="flex items-center gap-2"><Users className="h-4 w-4" /> Capacity: {e.seats}</div>}
                  </div>
                </div>
                
                <div className="border-t border-white/10 bg-white/5 px-6 py-4 flex items-center justify-between text-sm">
                  <span className="text-white/40 group-hover:text-white/70 transition-colors">Manage Operations</span>
                  <ExternalLink className="h-4 w-4 text-white/40 group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </SpotlightCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function EventDialog({ chapters, onClose }: { chapters: { id: string; name: string }[]; onClose: () => void }) {
  const qc = useQueryClient();
  const upsert = useServerFn(upsertEvent);
  const [form, setForm] = useState({
    chapter_id: chapters[0]?.id ?? "",
    title: "",
    slug: "",
    description: "",
    flyer_url: "",
    starts_at: "",
    ends_at: "",
    venue: "",
    seats: "",
    status: "draft" as "draft" | "published",
    is_flagship: false,
    registration_url: "",
  });
  const mut = useMutation({
    mutationFn: async () => {
      if (!form.chapter_id || !form.title || !form.starts_at) {
        throw new Error("Title, chapter, and start date are required");
      }
      return upsert({
        data: {
          chapter_id: form.chapter_id,
          title: form.title,
          slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
          description: form.description || null,
          flyer_url: form.flyer_url || null,
          starts_at: new Date(form.starts_at).toISOString(),
          ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
          venue: form.venue || null,
          seats: form.seats ? Number(form.seats) : null,
          status: form.status,
          is_flagship: form.is_flagship,
          registration_url: form.registration_url || null,
        },
      });
    },
    onSuccess: () => {
      toast.success("Event saved");
      qc.invalidateQueries({ queryKey: ["events-admin"] });
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <DialogContent className="max-w-2xl bg-[#050B14] border border-white/10 text-white">
      <DialogHeader><DialogTitle>Create New Event</DialogTitle></DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2 mt-4">
        <div className="sm:col-span-2">
          <Label className="text-white/80">Title</Label>
          <Input className="bg-white/5 border-white/10 focus-visible:ring-primary text-white" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div>
          <Label className="text-white/80">Chapter</Label>
          <Select value={form.chapter_id} onValueChange={(v) => setForm({ ...form, chapter_id: v })}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-[#050B14] border-white/10 text-white">
              {chapters.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-white/80">Status</Label>
          <Select value={form.status} onValueChange={(v: "draft" | "published") => setForm({ ...form, status: v })}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-[#050B14] border-white/10 text-white">
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-white/80">Starts At</Label>
          <Input type="datetime-local" className="bg-white/5 border-white/10 text-white" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
        </div>
        <div>
          <Label className="text-white/80">Ends At (Optional)</Label>
          <Input type="datetime-local" className="bg-white/5 border-white/10 text-white" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
        </div>
        <div>
          <Label className="text-white/80">Venue</Label>
          <Input className="bg-white/5 border-white/10 text-white" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
        </div>
        <div>
          <Label className="text-white/80">Capacity</Label>
          <Input type="number" className="bg-white/5 border-white/10 text-white" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <Label className="text-white/80">Flyer URL (Optional)</Label>
          <Input className="bg-white/5 border-white/10 text-white" value={form.flyer_url} onChange={(e) => setForm({ ...form, flyer_url: e.target.value })} placeholder="https://..." />
        </div>
        <div className="sm:col-span-2">
          <Label className="text-white/80">External Registration URL (Optional)</Label>
          <Input className="bg-white/5 border-white/10 text-white" value={form.registration_url} onChange={(e) => setForm({ ...form, registration_url: e.target.value })} placeholder="Leave blank for native 1-click RSVP" />
        </div>
        <div className="sm:col-span-2">
          <Label className="text-white/80">Description</Label>
          <Textarea rows={4} className="bg-white/5 border-white/10 text-white" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="flex items-center gap-2 sm:col-span-2">
          <Switch checked={form.is_flagship} onCheckedChange={(v) => setForm({ ...form, is_flagship: v })} />
          <Label className="text-white/80">Flagship event</Label>
        </div>
      </div>
      <DialogFooter className="mt-6">
        <Button variant="ghost" className="text-white/70 hover:bg-white/10 hover:text-white" onClick={onClose}>Cancel</Button>
        <Button className="bg-primary hover:bg-primary/90 text-black font-semibold" onClick={() => mut.mutate()} disabled={mut.isPending}>{mut.isPending ? "Saving…" : "Save Event"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}