import { createFileRoute, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, GripVertical, Calendar, Clock, CheckCircle2, Circle, MoreHorizontal, Trash } from "lucide-react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { listTasks, createTask, updateTaskStatus, deleteTask } from "@/lib/tasks.functions";
import { listMembers } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/_authenticated/app/tasks")({
  beforeLoad: ({ context }) => {
    // @ts-expect-error context type inference
    if (!context.isVolunteer) throw redirect({ to: "/app" });
  },
  component: KanbanBoard,
});

type TaskStatus = "pending" | "in_progress" | "completed";

function KanbanBoard() {
  const { isCore } = Route.useRouteContext() as any;
  const qc = useQueryClient();
  const fetchTasks = useServerFn(listTasks);
  const fetchMembers = useServerFn(listMembers);
  
  const { data: tasks = [] } = useQuery({ queryKey: ["tasks"], queryFn: () => fetchTasks() });
  const { data: membersData } = useQuery({ queryKey: ["members"], queryFn: () => fetchMembers() });
  
  const updateStatus = useServerFn(updateTaskStatus);
  const delTask = useServerFn(deleteTask);

  const [open, setOpen] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const mutStatus = useMutation({
    mutationFn: (vars: { id: string, status: TaskStatus }) => updateStatus({ data: vars }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const mutDel = useMutation({
    mutationFn: (id: string) => delTask({ data: { id } }),
    onSuccess: () => { toast.success("Task deleted"); qc.invalidateQueries({ queryKey: ["tasks"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const columns: { id: TaskStatus; title: string; color: string }[] = [
    { id: "pending", title: "Pending", color: "bg-white/10" },
    { id: "in_progress", title: "In Progress", color: "bg-blue-500/20 text-blue-400" },
    { id: "completed", title: "Completed", color: "bg-emerald-500/20 text-emerald-400" },
  ];

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    if (taskId && draggedId) {
      const task = tasks.find((t: any) => t.id === taskId);
      if (task && task.status !== status) {
        // Optimistic update
        qc.setQueryData(["tasks"], (old: any) => 
          old.map((t: any) => t.id === taskId ? { ...t, status } : t)
        );
        mutStatus.mutate({ id: taskId, status });
      }
    }
    setDraggedId(null);
  };

  return (
    <div className="space-y-8 flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white font-display">Task Board</h1>
          <p className="text-sm text-white/60 mt-1">Manage operations and track member assignments.</p>
        </div>
        {isCore && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)] transition-all">
                <Plus className="mr-2 h-4 w-4" /> New Task
              </Button>
            </DialogTrigger>
            <TaskDialog profiles={membersData?.profiles ?? []} onClose={() => setOpen(false)} />
          </Dialog>
        )}
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
        {columns.map((col) => {
          const columnTasks = tasks.filter((t: any) => t.status === col.id);
          return (
            <div 
              key={col.id} 
              className="flex flex-col rounded-2xl border border-white/10 bg-white/5 overflow-hidden"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, col.id)}
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${col.id === 'pending' ? 'bg-white/40' : col.id === 'in_progress' ? 'bg-blue-400' : 'bg-emerald-400'}`} />
                  <h3 className="font-semibold text-white">{col.title}</h3>
                </div>
                <Badge variant="secondary" className="bg-white/10 text-white/70">{columnTasks.length}</Badge>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {columnTasks.map((t: any) => (
                  <div 
                    key={t.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("taskId", t.id);
                      setDraggedId(t.id);
                    }}
                    onDragEnd={() => setDraggedId(null)}
                    className={`group relative rounded-xl border border-white/10 bg-[#050B14] p-4 shadow-lg cursor-grab active:cursor-grabbing hover:border-white/20 transition-all ${draggedId === t.id ? 'opacity-50 border-primary border-dashed' : ''}`}
                  >
                    {isCore && (
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-white/40 hover:text-red-400 hover:bg-red-400/10" onClick={() => { if(confirm('Delete task?')) mutDel.mutate(t.id); }}>
                          <Trash className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}

                    <div className="mb-3 pr-8">
                      <h4 className="font-medium text-white leading-snug">{t.title}</h4>
                      {t.description && <p className="text-xs text-white/50 mt-1 line-clamp-2">{t.description}</p>}
                    </div>

                    {t.deadline && (
                      <div className={`flex items-center gap-1.5 text-xs mt-3 px-2 py-1 rounded-md w-fit ${new Date(t.deadline) < new Date() && t.status !== 'completed' ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-white/50'}`}>
                        <Calendar className="h-3 w-3" />
                        {new Date(t.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </div>
                    )}

                    <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 border border-white/10">
                          <AvatarImage src={t.assignee?.avatar_url} />
                          <AvatarFallback className="bg-white/10 text-[10px]">{t.assignee?.full_name?.charAt(0) || '?'}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs text-white/60 truncate max-w-[100px]">{t.assignee?.full_name || 'Unassigned'}</span>
                      </div>
                      
                      <GripVertical className="h-4 w-4 text-white/20 group-hover:text-white/40" />
                    </div>
                  </div>
                ))}
                {columnTasks.length === 0 && (
                  <div className="h-24 border-2 border-dashed border-white/5 rounded-xl flex items-center justify-center text-white/30 text-sm">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TaskDialog({ profiles, onClose }: { profiles: any[]; onClose: () => void }) {
  const qc = useQueryClient();
  const create = useServerFn(createTask);
  const [form, setForm] = useState({
    title: "",
    description: "",
    assignee_id: profiles[0]?.id ?? "",
    deadline: "",
  });

  const mut = useMutation({
    mutationFn: async () => {
      if (!form.title || !form.assignee_id) throw new Error("Title and assignee are required");
      return create({ data: form });
    },
    onSuccess: () => {
      toast.success("Task assigned successfully");
      qc.invalidateQueries({ queryKey: ["tasks"] });
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <DialogContent className="max-w-md bg-[#050B14] border border-white/10 text-white">
      <DialogHeader><DialogTitle>Assign New Task</DialogTitle></DialogHeader>
      <div className="grid gap-4 mt-4">
        <div>
          <Label className="text-white/80">Task Title</Label>
          <Input className="bg-white/5 border-white/10 text-white" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="E.g., Design social media post" />
        </div>
        <div>
          <Label className="text-white/80">Assign To</Label>
          <Select value={form.assignee_id} onValueChange={(v) => setForm({ ...form, assignee_id: v })}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-[#050B14] border-white/10 text-white max-h-64">
              {profiles.map((p) => <SelectItem key={p.id} value={p.id}>{p.full_name} {p.branch_year ? `(${p.branch_year})` : ''}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-white/80">Deadline (Optional)</Label>
          <Input type="datetime-local" className="bg-white/5 border-white/10 text-white [color-scheme:dark]" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
        </div>
        <div>
          <Label className="text-white/80">Description</Label>
          <Textarea rows={3} className="bg-white/5 border-white/10 text-white" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Details about what needs to be done..." />
        </div>
      </div>
      <DialogFooter className="mt-6">
        <Button variant="ghost" className="text-white/70 hover:bg-white/10 hover:text-white" onClick={onClose}>Cancel</Button>
        <Button className="bg-primary hover:bg-primary/90 text-black font-semibold" onClick={() => mut.mutate()} disabled={mut.isPending}>{mut.isPending ? "Assigning…" : "Assign Task"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}