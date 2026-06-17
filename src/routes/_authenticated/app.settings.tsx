import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getMe, listChapters, updateMyProfile } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/_authenticated/app/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const fetchMe = useServerFn(getMe);
  const fetchChapters = useServerFn(listChapters);
  const update = useServerFn(updateMyProfile);
  const qc = useQueryClient();

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: () => fetchMe() });
  const { data: chapters } = useQuery({ queryKey: ["chapters"], queryFn: () => fetchChapters() });

  const [form, setForm] = useState({
    full_name: "",
    branch_year: "",
    chapter_id: "",
    bio: "",
    linkedin: "",
    github: "",
    phone: "",
  });

  useEffect(() => {
    if (me?.profile) {
      setForm({
        full_name: me.profile.full_name ?? "",
        branch_year: me.profile.branch_year ?? "",
        chapter_id: me.profile.chapter_id ?? "",
        bio: me.profile.bio ?? "",
        linkedin: me.profile.linkedin ?? "",
        github: me.profile.github ?? "",
        phone: me.profile.phone ?? "",
      });
    }
  }, [me?.profile]);

  const mutation = useMutation({
    mutationFn: (data: typeof form) =>
      update({
        data: {
          full_name: data.full_name,
          branch_year: data.branch_year || null,
          chapter_id: data.chapter_id || null,
          bio: data.bio || null,
          linkedin: data.linkedin || null,
          github: data.github || null,
          phone: data.phone || null,
        },
      }),
    onSuccess: () => {
      toast.success("Profile saved");
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["members"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Update your profile and chapter.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate(form);
            }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full name</Label>
                <Input id="full_name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch_year">Branch / year</Label>
                <Input id="branch_year" value={form.branch_year} placeholder="CSE '26" onChange={(e) => setForm({ ...form, branch_year: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Chapter</Label>
              <Select value={form.chapter_id || "none"} onValueChange={(v) => setForm({ ...form, chapter_id: v === "none" ? "" : v })}>
                <SelectTrigger><SelectValue placeholder="Pick a chapter" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No chapter</SelectItem>
                  {(chapters ?? []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn URL</Label>
                <Input id="linkedin" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="github">GitHub URL</Label>
                <Input id="github" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}