import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowLeft, Search, CheckCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { getEventAdmin, upsertReport, toggleCheckin, upsertEvent, deleteEvent } from "@/lib/events.functions";
import { SpotlightCard } from "@/components/motion/spotlight-card";

export const Route = createFileRoute("/_authenticated/app/events/$id")({
  beforeLoad: ({ context }) => {
    // @ts-expect-error context type inference
    if (!context.isCore) throw redirect({ to: "/app" });
  },
  component: EventDetail,
});

function EventDetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const fetchOne = useServerFn(getEventAdmin);
  const { data, isLoading } = useQuery({
    queryKey: ["event", id],
    queryFn: () => fetchOne({ data: { id } }),
  });

  if (isLoading || !data?.event) return <p className="text-sm text-muted-foreground p-8">Loading event data…</p>;
  const e = data.event;
  const profileMap = new Map(data.profiles.map((p) => [p.id, p]));
  const checkedIn = new Set(data.checkins.map((c) => c.user_id));

  return (
    <div className="space-y-8">
      <Link to="/app/events" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Events
      </Link>
      
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white font-display">{e.title}</h1>
          <p className="text-sm text-white/60 mt-1">
            {new Date(e.starts_at).toLocaleString()} · {e.venue ?? "Venue TBA"}
          </p>
        </div>
        <Badge variant="outline" className={`capitalize ${e.status === 'published' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-white/5 text-white/60 border-white/10'}`}>{e.status}</Badge>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-white/5 border border-white/10 p-1 mb-6 rounded-lg">
          <TabsTrigger value="overview" className="data-[state=active]:bg-white/10 data-[state=active]:text-white">Overview</TabsTrigger>
          <TabsTrigger value="rsvps" className="data-[state=active]:bg-white/10 data-[state=active]:text-white">RSVPs ({data.rsvps.length})</TabsTrigger>
          <TabsTrigger value="checkin" className="data-[state=active]:bg-white/10 data-[state=active]:text-white">Check-in ({data.checkins.length})</TabsTrigger>
          <TabsTrigger value="report" className="data-[state=active]:bg-white/10 data-[state=active]:text-white">Report</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <SpotlightCard className="border border-white/10 bg-[#050B14] p-0 overflow-hidden rounded-2xl">
            <div className="grid gap-0 sm:grid-cols-2">
              {e.flyer_url && (
                <div className="sm:col-span-2 border-b border-white/10 bg-black/40">
                  <img src={e.flyer_url} alt={e.title} className="max-h-[400px] w-full object-contain" />
                </div>
              )}
              <div className="p-6 border-r border-white/10">
                <Label className="text-xs text-white/40 uppercase tracking-wider">Description</Label>
                <p className="mt-2 whitespace-pre-line text-sm text-white/80">{e.description || "No description provided."}</p>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <Label className="text-xs text-white/40 uppercase tracking-wider">External Registration URL</Label>
                  <p className="mt-2 text-sm text-white/80">{e.registration_url ? <a href={e.registration_url} className="text-primary hover:underline">{e.registration_url}</a> : "Using internal RSVP system."}</p>
                </div>
                <div>
                  <Label className="text-xs text-white/40 uppercase tracking-wider">Capacity</Label>
                  <p className="mt-2 text-sm text-white/80">{e.seats ? `${data.rsvps.length} / ${e.seats} filled` : "Unlimited"}</p>
                </div>
              </div>
            </div>
          </SpotlightCard>
          
          <div className="flex gap-3 pt-2">
            {e.status === "draft" && (
              <PublishButton id={e.id} chapter_id={e.chapter_id} title={e.title} starts_at={e.starts_at} />
            )}
            <DeleteButton id={e.id} />
          </div>
        </TabsContent>

        <TabsContent value="rsvps">
          <SpotlightCard className="border border-white/10 bg-[#050B14] p-0 rounded-2xl overflow-hidden">
            {data.rsvps.length === 0 ? (
              <p className="p-8 text-center text-sm text-white/40">No RSVPs received yet.</p>
            ) : (
              <ul className="divide-y divide-white/5">
                {data.rsvps.map((r) => {
                  const p = profileMap.get(r.user_id);
                  return (
                    <li key={r.user_id} className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                      <div>
                        <div className="text-sm font-medium text-white">{p?.full_name ?? r.user_id}</div>
                        <div className="text-xs text-white/40">{p?.branch_year ?? "No year provided"}</div>
                      </div>
                      <Badge variant="outline" className={`capitalize ${r.status === 'going' ? 'border-primary/30 text-primary' : 'border-white/20 text-white/60'}`}>{r.status}</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </SpotlightCard>
        </TabsContent>

        <TabsContent value="checkin">
          <CheckinList
            eventId={e.id}
            profiles={data.profiles}
            checkedIn={checkedIn}
            onToggle={() => qc.invalidateQueries({ queryKey: ["event", id] })}
          />
        </TabsContent>

        <TabsContent value="report">
          <ReportForm
            eventId={e.id}
            existing={data.report}
            onSaved={() => qc.invalidateQueries({ queryKey: ["event", id] })}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PublishButton(props: { id: string; chapter_id: string; title: string; starts_at: string }) {
  const qc = useQueryClient();
  const upsert = useServerFn(upsertEvent);
  const mut = useMutation({
    mutationFn: () => upsert({ data: { id: props.id, chapter_id: props.chapter_id, title: props.title, starts_at: props.starts_at, status: "published", is_flagship: false } }),
    onSuccess: () => { toast.success("Published successfully"); qc.invalidateQueries({ queryKey: ["event", props.id] }); qc.invalidateQueries({ queryKey: ["events-admin"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  return <Button className="bg-primary text-black hover:bg-primary/90 font-bold" onClick={() => mut.mutate()} disabled={mut.isPending}>Publish Event</Button>;
}

function DeleteButton({ id }: { id: string }) {
  const del = useServerFn(deleteEvent);
  const mut = useMutation({
    mutationFn: () => del({ data: { id } }),
    onSuccess: () => { toast.success("Event deleted"); window.location.href = "/app/events"; },
    onError: (e: Error) => toast.error(e.message),
  });
  return <Button variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20" onClick={() => { if (confirm("Delete this event completely?")) mut.mutate(); }} disabled={mut.isPending}>Delete</Button>;
}

function CheckinList({ eventId, profiles, checkedIn, onToggle }: {
  eventId: string;
  profiles: { id: string; full_name: string; branch_year: string | null }[];
  checkedIn: Set<string>;
  onToggle: () => void;
}) {
  const [q, setQ] = useState("");
  const toggle = useServerFn(toggleCheckin);
  const mut = useMutation({
    mutationFn: (vars: { userId: string; checked: boolean }) =>
      toggle({ data: { eventId, userId: vars.userId, checked: vars.checked } }),
    onSuccess: onToggle,
    onError: (e: Error) => toast.error(e.message),
  });
  const filtered = useMemo(
    () => profiles.filter((p) => !q || p.full_name.toLowerCase().includes(q.toLowerCase())),
    [profiles, q],
  );
  return (
    <SpotlightCard className="border border-white/10 bg-[#050B14] p-6 rounded-2xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Event Check-in</h3>
          <p className="text-sm text-white/60">{checkedIn.size} users currently checked in</p>
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-white/40" />
          <Input className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-white/30" placeholder="Search registered members…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      
      <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
        <ul className="divide-y divide-white/5 max-h-[500px] overflow-y-auto">
          {filtered.length === 0 ? (
            <li className="p-6 text-center text-white/40 text-sm">No members found matching your search.</li>
          ) : filtered.map((p) => {
            const isIn = checkedIn.has(p.id);
            return (
              <li key={p.id} className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                <div>
                  <div className="text-sm font-medium text-white flex items-center gap-2">
                    {p.full_name}
                    {isIn && <CheckCircle className="h-3.5 w-3.5 text-primary" />}
                  </div>
                  <div className="text-xs text-white/40">{p.branch_year ?? "No year provided"}</div>
                </div>
                <Switch checked={isIn} onCheckedChange={(v) => mut.mutate({ userId: p.id, checked: v })} />
              </li>
            );
          })}
        </ul>
      </div>
    </SpotlightCard>
  );
}

function ReportForm({ eventId, existing, onSaved }: {
  eventId: string;
  existing: { summary: string | null; photo_urls: string[]; attendance_count: number | null; published_at: string | null } | null;
  onSaved: () => void;
}) {
  const [summary, setSummary] = useState(existing?.summary ?? "");
  const [photos, setPhotos] = useState((existing?.photo_urls ?? []).join("\n"));
  const [attendance, setAttendance] = useState(existing?.attendance_count?.toString() ?? "");
  const save = useServerFn(upsertReport);
  const mut = useMutation({
    mutationFn: (publish: boolean) =>
      save({
        data: {
          eventId,
          summary,
          photoUrls: photos.split("\n").map((s) => s.trim()).filter(Boolean),
          attendanceCount: attendance ? Number(attendance) : null,
          publish,
        },
      }),
    onSuccess: (_d, publish) => { toast.success(publish ? "Report published to Archive" : "Draft report saved"); onSaved(); },
    onError: (e: Error) => toast.error(e.message),
  });
  
  return (
    <SpotlightCard className="border border-white/10 bg-[#050B14] p-8 rounded-2xl">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Post-Event Report</h3>
        <p className="text-sm text-white/60">Fill this out after the event to publish it to the public Archive.</p>
      </div>
      
      <div className="space-y-6">
        <div>
          <Label className="text-white/80">Executive Summary</Label>
          <Textarea rows={5} className="mt-2 bg-white/5 border-white/10 text-white" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="How did the event go? Key takeaways..." />
        </div>
        
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label className="text-white/80">Final Attendance Count</Label>
            <Input type="number" className="mt-2 bg-white/5 border-white/10 text-white" value={attendance} onChange={(e) => setAttendance(e.target.value)} />
          </div>
          <div>
            <Label className="text-white/80">Photo URLs (one per line)</Label>
            <Textarea rows={4} className="mt-2 bg-white/5 border-white/10 text-white" value={photos} onChange={(e) => setPhotos(e.target.value)} placeholder="https://imgur.com/...&#10;https://..." />
          </div>
        </div>
        
        <div className="flex items-center gap-4 pt-4 border-t border-white/10">
          <Button className="bg-primary text-black hover:bg-primary/90 font-bold" onClick={() => mut.mutate(true)} disabled={mut.isPending}>Publish to Archive</Button>
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => mut.mutate(false)} disabled={mut.isPending}>Save Draft</Button>
          
          {existing?.published_at && (
            <span className="ml-auto text-xs text-white/40 flex items-center gap-1">
              <Clock className="h-3 w-3" /> Last published {new Date(existing.published_at).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </SpotlightCard>
  );
}