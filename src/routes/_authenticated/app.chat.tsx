import { createFileRoute, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Hash, Lock, Send, Plus, Search, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { listChannels, listMessages, sendMessage, createChannel } from "@/lib/chat.functions";
import { getMe } from "@/lib/dashboard.functions";
import { supabase } from "@/integrations/supabase/client";
import { ShieldAlert } from "lucide-react";

const VOLUNTEER_ROLES = new Set(["admin", "chair", "vice_chair", "secretary", "core", "chapter_lead", "volunteer"]);

export const Route = createFileRoute("/_authenticated/app/chat")({
  beforeLoad: ({ context }) => {
    // @ts-expect-error context type inference
    if (!context.isVolunteer) throw redirect({ to: "/app" });
  },
  component: ChatApp,
});

function ChatApp() {
  const qc = useQueryClient();
  const fetchMe = useServerFn(getMe);
  const fetchChannels = useServerFn(listChannels);
  const fetchMessages = useServerFn(listMessages);
  const sendMsg = useServerFn(sendMessage);

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: () => fetchMe() });
  const { data: channels = [], isLoading: channelsLoading, error: channelsError } = useQuery({ queryKey: ["chat-channels"], queryFn: () => fetchChannels() });

  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const isVolunteer = me?.roles?.some(r => VOLUNTEER_ROLES.has(r.role)) ?? false;

  if (me && !isVolunteer) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <ShieldAlert className="h-16 w-16 text-red-500/50 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-white/40 max-w-md">
          Team Chat is restricted to official volunteers and core team members.
        </p>
      </div>
    );
  }

  // Auto-select first channel
  useEffect(() => {
    if (!activeChannelId && channels.length > 0) {
      setActiveChannelId(channels[0].id);
    }
  }, [channels, activeChannelId]);

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["chat-messages", activeChannelId],
    queryFn: () => fetchMessages({ data: { channelId: activeChannelId! } }),
    enabled: !!activeChannelId,
  });

  // Real-time Subscription
  useEffect(() => {
    if (!activeChannelId) return;

    const channel = supabase
      .channel('public:messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `channel_id=eq.${activeChannelId}` },
        (payload) => {
          // If I sent it, React Query might already have it or I just invalidate
          qc.invalidateQueries({ queryKey: ["chat-messages", activeChannelId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeChannelId, qc]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const mutSend = useMutation({
    mutationFn: () => sendMsg({ data: { channelId: activeChannelId!, content } }),
    onSuccess: () => setContent(""),
    onError: (e: Error) => toast.error(e.message),
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !activeChannelId) return;
    mutSend.mutate();
  };

  const activeChannel = channels.find((c) => c.id === activeChannelId);

  return (
    <div className="flex h-[calc(100vh-8rem)] rounded-2xl border border-white/10 bg-[#050B14] overflow-hidden shadow-2xl">
      {/* Sidebar */}
      <div className="w-64 border-r border-white/10 bg-white/[0.02] flex flex-col hidden md:flex">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <MessageSquare className="h-4 w-4" /> Channels
          </h2>
          <CreateChannelDialog onCreated={(id) => setActiveChannelId(id)} />
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {channelsLoading ? (
            <p className="text-xs text-white/40 p-2">Loading channels...</p>
          ) : channelsError ? (
            <p className="text-xs text-red-400 p-2 break-words">Error: {channelsError.message}</p>
          ) : channels.length === 0 ? (
            <p className="text-xs text-white/40 p-2">No channels available.</p>
          ) : (
            channels.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveChannelId(c.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left ${activeChannelId === c.id ? 'bg-primary/20 text-primary font-medium' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                {c.is_private ? <Lock className="h-3.5 w-3.5 opacity-70" /> : <Hash className="h-3.5 w-3.5 opacity-70" />}
                <span className="truncate">{c.name}</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-transparent relative">
        {activeChannel ? (
          <>
            {/* Header */}
            <div className="h-14 border-b border-white/10 flex items-center px-6 bg-white/[0.01]">
              <div>
                <h3 className="font-semibold text-white flex items-center gap-2">
                  {activeChannel.is_private ? <Lock className="h-4 w-4 text-white/40" /> : <Hash className="h-4 w-4 text-white/40" />}
                  {activeChannel.name}
                </h3>
                {activeChannel.description && <p className="text-xs text-white/40 truncate">{activeChannel.description}</p>}
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
              {messagesLoading ? (
                <div className="flex h-full items-center justify-center text-white/40 text-sm">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center space-y-3">
                  <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center">
                    <MessageSquare className="h-5 w-5 text-white/40" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Welcome to #{activeChannel.name}!</h4>
                    <p className="text-sm text-white/40 mt-1">This is the start of the conversation.</p>
                  </div>
                </div>
              ) : (
                messages.map((m: any, i: number) => {
                  const showHeader = i === 0 || messages[i - 1].user_id !== m.user_id || new Date(m.created_at).getTime() - new Date(messages[i - 1].created_at).getTime() > 300000;
                  const isMe = m.user_id === me?.profile?.id;
                  
                  return (
                    <div key={m.id} className={`flex gap-4 ${showHeader ? 'mt-6' : 'mt-1'}`}>
                      {showHeader ? (
                        <Avatar className="h-9 w-9 border border-white/10 shrink-0">
                          <AvatarImage src={m.author?.avatar_url} />
                          <AvatarFallback className="bg-white/10 text-xs">{m.author?.full_name?.charAt(0) || '?'}</AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="w-9 shrink-0" />
                      )}
                      
                      <div className="flex-1 min-w-0">
                        {showHeader && (
                          <div className="flex items-baseline gap-2 mb-1">
                            <span className={`text-sm font-medium ${isMe ? 'text-primary' : 'text-white'}`}>{m.author?.full_name || 'Unknown User'}</span>
                            <span className="text-[10px] text-white/30">{new Date(m.created_at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>
                          </div>
                        )}
                        <p className="text-sm text-white/80 whitespace-pre-wrap leading-relaxed">{m.content}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input Box */}
            <div className="p-4 bg-white/[0.02] border-t border-white/10">
              <form onSubmit={handleSend} className="relative flex items-center">
                <Input
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={`Message #${activeChannel.name}...`}
                  className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/30 pl-4 pr-12 h-12 rounded-xl focus-visible:ring-primary/50"
                  autoComplete="off"
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  variant="ghost" 
                  className={`absolute right-2 h-8 w-8 rounded-lg ${content.trim() ? 'bg-primary text-black hover:bg-primary/90' : 'text-white/20 hover:text-white/40 hover:bg-white/5'}`}
                  disabled={!content.trim() || mutSend.isPending}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-white/40 text-sm">Select a channel to start messaging.</div>
        )}
      </div>
    </div>
  );
}

function CreateChannelDialog({ onCreated }: { onCreated: (id: string) => void }) {
  const qc = useQueryClient();
  const create = useServerFn(createChannel);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", isPrivate: false });

  const mut = useMutation({
    mutationFn: async () => {
      if (!form.name) throw new Error("Channel name is required");
      return create({ data: form });
    },
    onSuccess: (data) => {
      toast.success("Channel created");
      qc.invalidateQueries({ queryKey: ["chat-channels"] });
      setOpen(false);
      setForm({ name: "", description: "", isPrivate: false });
      if (data?.id) onCreated(data.id);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6 text-white/40 hover:text-white hover:bg-white/10 rounded-md">
          <Plus className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm bg-[#050B14] border border-white/10 text-white">
        <DialogHeader><DialogTitle>Create Channel</DialogTitle></DialogHeader>
        <div className="grid gap-4 mt-4">
          <div>
            <Label className="text-white/80">Channel Name</Label>
            <div className="relative mt-2">
              <Hash className="absolute left-3 top-2.5 h-4 w-4 text-white/30" />
              <Input className="pl-9 bg-white/5 border-white/10 text-white" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} placeholder="e.g. project-alpha" />
            </div>
          </div>
          <div>
            <Label className="text-white/80">Description</Label>
            <Input className="mt-2 bg-white/5 border-white/10 text-white" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What's this channel about?" />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <Switch checked={form.isPrivate} onCheckedChange={(v) => setForm({ ...form, isPrivate: v })} />
            <div>
              <Label className="text-white/80">Private Channel</Label>
              <p className="text-[10px] text-white/40">Only invited members can view this channel.</p>
            </div>
          </div>
        </div>
        <DialogFooter className="mt-6">
          <Button variant="ghost" className="text-white/70 hover:bg-white/10 hover:text-white" onClick={() => setOpen(false)}>Cancel</Button>
          <Button className="bg-primary hover:bg-primary/90 text-black font-semibold" onClick={() => mut.mutate()} disabled={mut.isPending}>{mut.isPending ? "Creating…" : "Create"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}