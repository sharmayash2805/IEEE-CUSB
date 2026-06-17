import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Calendar, CheckSquare, QrCode, Ticket, History, MessageSquare, Users, Megaphone, BarChart, FileText, CheckCircle, Clock } from "lucide-react";
import { getMe, getBranchAnalytics } from "@/lib/dashboard.functions";
import { getMyEventPassport, listEventsAdmin } from "@/lib/events.functions";
import { listTasks } from "@/lib/tasks.functions";
import { listAnnouncements, listPendingAnnouncements, approveAnnouncement } from "@/lib/announcements.functions";
import { TextScramble } from "@/components/motion/text-scramble";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/app/")({
  component: DashboardHome,
});

function DashboardHome() {
  const fetchMe = useServerFn(getMe);
  const fetchPassport = useServerFn(getMyEventPassport);
  const fetchTasks = useServerFn(listTasks);
  const fetchAnnouncements = useServerFn(listAnnouncements);
  const fetchPendingAnnouncements = useServerFn(listPendingAnnouncements);
  const approveAnnounce = useServerFn(approveAnnouncement);
  const fetchBranchAnalytics = useServerFn(getBranchAnalytics);
  const fetchAllEvents = useServerFn(listEventsAdmin);
  
  const { data } = useQuery({ queryKey: ["me"], queryFn: () => fetchMe() });
  const { data: passport } = useQuery({ queryKey: ["event-passport"], queryFn: () => fetchPassport() });
  
  const name = data?.profile?.full_name?.split(" ")[0] ?? "there";
  const roles = data?.roles?.map(r => r.role) ?? [];
  const isAdmin = roles.some(r => ["admin", "chair", "vice_chair"].includes(r));
  const isLeadership = roles.some(r => ["admin", "chair", "vice_chair", "secretary", "joint_secretary", "chapter_lead"].includes(r));
  const isSecretary = roles.some(r => ["admin", "chair", "vice_chair", "secretary", "joint_secretary"].includes(r));
  const isCore = roles.some(r => ["admin", "chair", "vice_chair", "secretary", "joint_secretary", "core", "chapter_lead"].includes(r));
  const isVolunteer = roles.some(r => ["admin", "chair", "vice_chair", "secretary", "joint_secretary", "core", "chapter_lead", "volunteer"].includes(r));

  const isSecretaryOnly = roles.some(r => ["secretary"].includes(r)) && !roles.some(r => ["admin", "chair", "vice_chair"].includes(r));
  const isJointSecretaryOnly = roles.some(r => ["joint_secretary"].includes(r)) && !roles.some(r => ["admin", "chair", "vice_chair", "secretary"].includes(r));
  const isViceChairOnly = roles.some(r => ["vice_chair"].includes(r)) && !roles.some(r => ["admin", "chair"].includes(r));
  const isChairOnly = roles.some(r => ["chair"].includes(r)) && !roles.some(r => ["admin"].includes(r));

  // Fetch tasks for volunteers and core members to show on dashboard
  const { data: allTasks = [] } = useQuery({ 
    queryKey: ["tasks"], 
    queryFn: () => fetchTasks(), 
    enabled: (isVolunteer && !isLeadership) || isViceChairOnly || isChairOnly || isAdmin
  });

  // Fetch announcements for Secretary dashboard
  const { data: announcements = [] } = useQuery({
    queryKey: ["announcements"],
    queryFn: () => fetchAnnouncements(),
    enabled: isSecretaryOnly || isJointSecretaryOnly || isChairOnly || isAdmin
  });
  
  const { data: pendingAnnouncements = [], refetch: refetchPending } = useQuery({
    queryKey: ["pendingAnnouncements"],
    queryFn: () => fetchPendingAnnouncements(),
    enabled: isSecretaryOnly || isChairOnly || isAdmin
  });
  
  const { data: branchAnalytics } = useQuery({
    queryKey: ["branchAnalytics"],
    queryFn: () => fetchBranchAnalytics(),
    enabled: isSecretaryOnly || isViceChairOnly || isChairOnly || isAdmin
  });
  
  const { data: allEvents = [] } = useQuery({
    queryKey: ["all-events"],
    queryFn: () => fetchAllEvents(),
    enabled: isViceChairOnly || isChairOnly || isAdmin
  });
  
  const myPendingTasks = allTasks.filter((t: any) => t.assignee_id === data?.profile?.id && t.status !== "completed");
  
  // Vice Chair specific data
  const delegatedTasks = allTasks.filter((t: any) => t.assigned_by === data?.profile?.id && t.status !== "completed").slice(0, 4);
  const upcomingEvents = allEvents.filter((e: any) => new Date(e.starts_at) > new Date() && e.status !== "cancelled").slice(0, 3);

  const tiles = [
    { to: "/app/tasks", label: "My tasks", icon: CheckSquare, desc: "Kanban board for your chapter" },
    { to: "/app/events", label: "Events", icon: Calendar, desc: "Create, RSVP, check-in, reports" },
    { to: "/app/chat", label: "Chat", icon: MessageSquare, desc: "Channels and direct messages" },
    { to: "/app/members", label: "Members", icon: Users, desc: "Branch directory and profiles" },
  ] as const;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white font-display">
          Welcome back, <TextScramble text={name} duration={800} />
        </h1>
        <p className="text-sm text-white/60 mt-2">
          Here's your IEEE CUSB {!isVolunteer ? 'student portal' : (!isCore ? 'volunteer workspace' : (!isSecretary ? 'core operations' : (!isAdmin ? 'branch operations' : 'leadership workspace')))}.
        </p>
      </div>
      
      {!isVolunteer ? (
        // --- STUDENT PORTAL ---
        <div className="grid gap-8 lg:grid-cols-12 relative z-10">
          <div className="lg:col-span-8">
            <SpotlightCard className="border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent p-0 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
              <div className="p-6 sm:p-8 border-b border-white/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                <h3 className="font-bold text-white flex items-center gap-2 text-lg mb-6"><Calendar className="h-5 w-5 text-primary" /> Upcoming RSVPs</h3>
                {passport?.upcomingRsvps.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center bg-black/20 rounded-2xl border border-dashed border-white/10">
                    <Ticket className="h-8 w-8 text-white/20 mb-3" />
                    <p className="text-sm text-white/50">You haven't RSVP'd to any upcoming events.</p>
                    <Link to="/events"><Button variant="link" className="text-primary mt-1">Browse Events</Button></Link>
                  </div>
                ) : (
                  <div className="space-y-4 relative z-10">
                    {passport?.upcomingRsvps.map((e: any) => (
                      <div key={e.id} className="group flex items-center justify-between bg-black/40 hover:bg-white/5 p-4 sm:p-5 rounded-2xl border border-white/5 transition-all hover:border-primary/30 hover:shadow-[0_0_20px_rgba(37,99,235,0.1)]">
                        <div className="flex items-center gap-4">
                          <div className="hidden sm:flex flex-col items-center justify-center w-12 h-12 bg-primary/10 rounded-xl border border-primary/20 shrink-0">
                            <span className="text-xs font-bold text-primary uppercase">{new Date(e.starts_at).toLocaleString('en-US', { month: 'short' })}</span>
                            <span className="text-lg font-black text-white leading-none">{new Date(e.starts_at).getDate()}</span>
                          </div>
                          <div>
                            <div className="font-bold text-white text-lg group-hover:text-primary transition-colors">{e.title}</div>
                            <div className="text-sm text-white/50 mt-1 flex items-center gap-2">
                              <span>{new Date(e.starts_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                              <span>•</span>
                              <span className="truncate max-w-[150px] sm:max-w-[200px]">{e.venue || "TBA"}</span>
                            </div>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10 shadow-[0_0_10px_rgba(37,99,235,0.2)] px-3 py-1">Going</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="p-6 sm:p-8 bg-black/20">
                <h3 className="font-bold text-white flex items-center gap-2 text-lg mb-6"><History className="h-5 w-5 text-emerald-400" /> Past Attendance</h3>
                {passport?.pastCheckins.length === 0 ? (
                  <p className="text-sm text-white/40 italic">Attend events and scan your QR code to build your history!</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {passport?.pastCheckins.map((e: any) => (
                      <div key={e.id} className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5 opacity-80 hover:opacity-100 transition-opacity">
                        <div className="h-10 w-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                          <CheckSquare className="h-5 w-5 text-emerald-400" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-white text-sm truncate">{e.title}</div>
                          <div className="text-xs text-white/40 mt-0.5">{new Date(e.starts_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </SpotlightCard>
          </div>
          
          <div className="lg:col-span-4">
            <SpotlightCard className="border border-white/10 bg-gradient-to-b from-[#050B14] to-primary/10 p-8 text-center rounded-3xl flex flex-col items-center shadow-2xl relative overflow-hidden group h-full justify-center min-h-[400px]">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
               <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-[60px] rounded-full pointer-events-none group-hover:bg-primary/30 transition-colors" />
               
               <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><QrCode className="h-5 w-5 text-primary" /> Digital ID</h3>
               
               <div className="relative mb-6">
                 <div className="absolute inset-0 bg-primary/20 blur-xl rounded-2xl transform group-hover:scale-110 transition-transform duration-500" />
                 <div className="relative h-40 w-40 bg-white rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.1)] p-2">
                   <div className="absolute inset-0 border-2 border-primary/50 rounded-2xl opacity-0 group-hover:opacity-100 group-hover:animate-pulse pointer-events-none" />
                   <div className="absolute top-0 left-0 w-full h-1 bg-primary/50 rounded-full shadow-[0_0_10px_rgba(37,99,235,1)] opacity-0 group-hover:opacity-100 transform -translate-y-full group-hover:translate-y-[160px] transition-transform duration-[2s] ease-linear repeat-infinite pointer-events-none" />
                   <QrCode className="h-full w-full text-black" strokeWidth={1.5} />
                 </div>
               </div>

               <p className="text-sm text-white/60 mb-6 px-4 leading-relaxed">Present this code at the registration desk for instant check-in.</p>
               
               <Link to="/events" className="w-full">
                 <Button className="w-full h-12 bg-primary hover:bg-primary/90 text-black font-bold text-md shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] transition-all">Browse Events</Button>
               </Link>
            </SpotlightCard>
          </div>
        </div>
      ) : (!isCore) ? (
        // --- VOLUNTEER WORKSPACE ---
        <div className="grid gap-8 lg:grid-cols-12 relative z-10">
          <div className="lg:col-span-7 space-y-6">
            <h3 className="font-bold text-white flex items-center gap-2 text-lg"><CheckSquare className="h-5 w-5 text-primary" /> Active Operations</h3>
            {myPendingTasks.length === 0 ? (
              <SpotlightCard className="border border-white/10 bg-white/5 p-8 text-center rounded-2xl">
                 <p className="text-white/50 text-sm">You have no pending tasks. Check the <Link to="/app/chat" className="text-primary hover:underline">Team Chat</Link> for ad-hoc requests!</p>
              </SpotlightCard>
            ) : (
              <div className="grid gap-4">
                {myPendingTasks.map((t: any) => (
                  <SpotlightCard key={t.id} className="border border-white/10 bg-[#050B14]/80 p-5 rounded-2xl flex items-start gap-4">
                     <div className="mt-1.5 h-2 w-2 rounded-full bg-blue-400 shrink-0 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                     <div>
                       <h4 className="font-bold text-white leading-snug">{t.title}</h4>
                       {t.description && <p className="text-sm text-white/50 mt-1 line-clamp-2">{t.description}</p>}
                       <Link to="/app/tasks">
                         <Button variant="link" className="text-primary px-0 h-auto mt-2 text-xs">Open Task Board →</Button>
                       </Link>
                     </div>
                  </SpotlightCard>
                ))}
              </div>
            )}
          </div>
          <div className="lg:col-span-5 space-y-6">
             <SpotlightCard className="border border-white/10 bg-gradient-to-br from-primary/20 to-[#050B14] p-6 rounded-2xl flex flex-col items-center text-center">
               <MessageSquare className="h-8 w-8 text-primary mb-3" />
               <h3 className="font-bold text-white mb-2 text-lg">Team Comms</h3>
               <p className="text-sm text-white/60 mb-6">Coordinate with your chapter and organizers in real-time.</p>
               <Link to="/app/chat" className="w-full"><Button className="w-full bg-primary hover:bg-primary/90 text-black font-semibold">Open Chat</Button></Link>
             </SpotlightCard>
             
             <SpotlightCard className="border border-white/10 bg-white/5 p-6 rounded-2xl text-center">
               <QrCode className="h-12 w-12 text-primary mx-auto mb-3" />
               <h3 className="font-bold text-white mb-1">Digital ID Ready</h3>
               <p className="text-xs text-white/50 mb-4">You are ready for event check-ins.</p>
               <Link to="/events" className="w-full"><Button variant="outline" className="w-full border-white/10 text-white hover:bg-white/10">Browse Events</Button></Link>
             </SpotlightCard>
          </div>
        </div>
      ) : (!isLeadership) ? (
        // --- CORE WORKSPACE ---
        <div className="space-y-8">
          <SpotlightCard className="border border-white/10 bg-[#050B14] p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-bold text-white text-lg">Quick Actions</h3>
              <p className="text-sm text-white/60">Manage your operations efficiently.</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto mt-2 sm:mt-0">
              <Link to="/app/events" className="flex-1 sm:flex-none"><Button variant="outline" className="w-full border-white/10 text-white">Manage Events</Button></Link>
              <Link to="/app/tasks" className="flex-1 sm:flex-none"><Button className="w-full bg-primary text-black">Assign Task</Button></Link>
            </div>
          </SpotlightCard>
          
          <div className="grid gap-8 lg:grid-cols-12 relative z-10">
            <div className="lg:col-span-7 space-y-6">
              <h3 className="font-bold text-white flex items-center gap-2 text-lg"><CheckSquare className="h-5 w-5 text-primary" /> My Pending Tasks</h3>
              {myPendingTasks.length === 0 ? (
                <SpotlightCard className="border border-white/10 bg-white/5 p-8 text-center rounded-2xl">
                   <p className="text-white/50 text-sm">You have no pending tasks assigned to you. Great job!</p>
                </SpotlightCard>
              ) : (
                <div className="grid gap-4">
                  {myPendingTasks.map((t: any) => (
                    <SpotlightCard key={t.id} className="border border-white/10 bg-[#050B14]/80 p-5 rounded-2xl flex items-start gap-4">
                       <div className="mt-1.5 h-2 w-2 rounded-full bg-blue-400 shrink-0 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                       <div>
                         <h4 className="font-bold text-white leading-snug">{t.title}</h4>
                         {t.description && <p className="text-sm text-white/50 mt-1 line-clamp-2">{t.description}</p>}
                         <Link to="/app/tasks">
                           <Button variant="link" className="text-primary px-0 h-auto mt-2 text-xs">Open Task Board →</Button>
                         </Link>
                       </div>
                    </SpotlightCard>
                  ))}
                </div>
              )}
            </div>
            <div className="lg:col-span-5 space-y-6">
               <h3 className="font-bold text-white flex items-center gap-2 text-lg">Workspaces</h3>
               <div className="grid gap-4">
                 {tiles.filter(t => t.to !== '/app/members').map((t) => (
                   <Link key={t.to} to={t.to} className="group">
                     <SpotlightCard className="border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition-colors rounded-2xl">
                       <div className="flex items-center gap-3">
                         <div className="p-2 rounded-lg bg-primary/20 text-primary shrink-0">
                           <t.icon className="h-5 w-5" />
                         </div>
                         <div>
                           <h3 className="font-bold text-white tracking-tight text-sm">{t.label}</h3>
                           <p className="text-xs text-white/60 mt-0.5">{t.desc}</p>
                         </div>
                       </div>
                     </SpotlightCard>
                   </Link>
                 ))}
               </div>
            </div>
          </div>
        </div>
      ) : isViceChairOnly ? (
        // --- VICE CHAIR WORKSPACE ---
        <div className="space-y-8">
          <SpotlightCard className="border border-white/10 bg-[#050B14] p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-bold text-white text-lg">Executive Operations</h3>
              <p className="text-sm text-white/60">Chapter oversight, delegation, and event readiness.</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto mt-2 sm:mt-0">
              <Link to="/app/events" className="flex-1 sm:flex-none"><Button className="w-full bg-primary text-black flex items-center gap-2"><Calendar className="h-4 w-4" /> Oversee Events</Button></Link>
              <Link to="/app/tasks" className="flex-1 sm:flex-none"><Button variant="outline" className="w-full border-white/10 text-white flex items-center gap-2"><CheckSquare className="h-4 w-4" /> Task Board</Button></Link>
            </div>
          </SpotlightCard>
          
          <div className="grid gap-8 lg:grid-cols-12 relative z-10">
            <div className="lg:col-span-7 space-y-6">
              <h3 className="font-bold text-white flex items-center gap-2 text-lg"><BarChart className="h-5 w-5 text-emerald-400" /> Chapter Health</h3>
              <div className="grid grid-cols-2 gap-4">
                <SpotlightCard className="border border-white/10 bg-white/5 p-5 rounded-2xl text-center">
                  <div className="text-3xl font-bold text-white mb-1">{branchAnalytics?.activeMembers ?? 0}</div>
                  <div className="text-xs text-white/50 uppercase tracking-wider">Active Members</div>
                </SpotlightCard>
                <SpotlightCard className="border border-white/10 bg-white/5 p-5 rounded-2xl text-center">
                  <div className="text-3xl font-bold text-emerald-400 mb-1">{branchAnalytics?.taskCompletionRate ?? 0}%</div>
                  <div className="text-xs text-emerald-400/50 uppercase tracking-wider">Task Completion Rate</div>
                </SpotlightCard>
              </div>

              <h3 className="font-bold text-white flex items-center gap-2 text-lg mt-8"><CheckCircle className="h-5 w-5 text-primary" /> Task Delegation Tracker</h3>
              {delegatedTasks.length === 0 ? (
                <SpotlightCard className="border border-white/10 bg-white/5 p-6 text-center rounded-2xl">
                   <p className="text-white/50 text-sm">You haven't delegated any pending tasks.</p>
                </SpotlightCard>
              ) : (
                <div className="grid gap-3">
                  {delegatedTasks.map((t: any) => (
                    <div key={t.id} className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                      <div>
                        <div className="text-sm font-semibold text-white">{t.title}</div>
                        <div className="text-xs text-white/40 mt-1 flex items-center gap-2">
                           <span>Assigned to: {t.assignee?.full_name || 'Unknown'}</span>
                           {t.deadline && <span>• Due: {new Date(t.deadline).toLocaleDateString()}</span>}
                        </div>
                      </div>
                      <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10">{t.status.replace('_', ' ')}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="lg:col-span-5 space-y-6">
              <h3 className="font-bold text-white flex items-center gap-2 text-lg"><Calendar className="h-5 w-5 text-amber-400" /> Upcoming Events Oversight</h3>
              {upcomingEvents.length === 0 ? (
                <SpotlightCard className="border border-white/10 bg-white/5 p-6 text-center rounded-2xl">
                   <p className="text-white/50 text-sm">No upcoming events scheduled.</p>
                </SpotlightCard>
              ) : (
                <div className="grid gap-4">
                  {upcomingEvents.map((e: any) => (
                    <SpotlightCard key={e.id} className="border border-white/10 bg-[#050B14]/80 p-5 rounded-2xl">
                       <div className="flex items-center gap-4">
                         <div className="flex flex-col items-center justify-center w-12 h-12 bg-amber-500/10 rounded-xl border border-amber-500/20 shrink-0">
                           <span className="text-xs font-bold text-amber-500 uppercase">{new Date(e.starts_at).toLocaleString('en-US', { month: 'short' })}</span>
                           <span className="text-lg font-black text-white leading-none">{new Date(e.starts_at).getDate()}</span>
                         </div>
                         <div>
                           <div className="font-bold text-white leading-tight">{e.title}</div>
                           <div className="text-xs text-white/50 mt-1">{e.venue || "TBA"}</div>
                         </div>
                       </div>
                    </SpotlightCard>
                  ))}
                </div>
              )}

               <h3 className="font-bold text-white flex items-center gap-2 text-lg mt-8">Workspaces</h3>
               <div className="grid gap-4">
                 {tiles.map((t) => (
                   <Link key={t.to} to={t.to} className="group">
                     <SpotlightCard className="border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition-colors rounded-2xl">
                       <div className="flex items-center gap-3">
                         <div className="p-2 rounded-lg bg-primary/20 text-primary shrink-0">
                           <t.icon className="h-5 w-5" />
                         </div>
                         <div>
                           <h3 className="font-bold text-white tracking-tight text-sm">{t.label}</h3>
                           <p className="text-xs text-white/60 mt-0.5">{t.desc}</p>
                         </div>
                       </div>
                     </SpotlightCard>
                   </Link>
                 ))}
               </div>
            </div>
          </div>
        </div>
      ) : isJointSecretaryOnly ? (
        // --- JOINT SECRETARY WORKSPACE ---
        <div className="space-y-8">
          <SpotlightCard className="border border-white/10 bg-[#050B14] p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-bold text-white text-lg">Operational Execution</h3>
              <p className="text-sm text-white/60">Manage day-to-day branch activities and drafts.</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto mt-2 sm:mt-0">
              <Link to="/app/announcements" className="flex-1 sm:flex-none"><Button className="w-full bg-primary text-black flex items-center gap-2"><Megaphone className="h-4 w-4" /> Draft Announcement</Button></Link>
              <Link to="/app/members" className="flex-1 sm:flex-none"><Button variant="outline" className="w-full border-white/10 text-white flex items-center gap-2"><Users className="h-4 w-4" /> Members Directory</Button></Link>
            </div>
          </SpotlightCard>
          
          <div className="grid gap-8 lg:grid-cols-12 relative z-10">
            <div className="lg:col-span-7 space-y-6">
              <h3 className="font-bold text-white flex items-center gap-2 text-lg"><CheckSquare className="h-5 w-5 text-emerald-400" /> Action Items & Follow-ups</h3>
              <SpotlightCard className="border border-white/10 bg-white/5 p-6 rounded-2xl">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400"><Calendar className="h-4 w-4" /></div>
                      <div>
                        <div className="text-sm font-semibold text-white">Upcoming Event Check-ins</div>
                        <div className="text-xs text-white/50">Manage RSVPs for the next event</div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="h-8 text-xs">Manage</Button>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400"><Users className="h-4 w-4" /></div>
                      <div>
                        <div className="text-sm font-semibold text-white">Member Onboarding</div>
                        <div className="text-xs text-white/50">3 new members pending orientation</div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="h-8 text-xs">Review</Button>
                  </div>
                </div>
              </SpotlightCard>
              
              <h3 className="font-bold text-white flex items-center gap-2 text-lg mt-8"><History className="h-5 w-5 text-primary" /> Recent Branch Announcements</h3>
              {announcements.length === 0 ? (
                <SpotlightCard className="border border-white/10 bg-white/5 p-8 text-center rounded-2xl">
                   <p className="text-white/50 text-sm">No announcements posted yet.</p>
                </SpotlightCard>
              ) : (
                <div className="grid gap-4">
                  {announcements.slice(0, 2).map((a: any) => (
                    <SpotlightCard key={a.id} className={`border ${a.is_important ? 'border-red-500/30 bg-red-950/20' : 'border-white/10 bg-[#050B14]/80'} p-5 rounded-2xl`}>
                       <div className="flex items-center gap-3 mb-2">
                         <div className={`h-2 w-2 rounded-full ${a.is_important ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-primary shadow-[0_0_8px_rgba(37,99,235,0.8)]'}`} />
                         <h4 className="font-bold text-white leading-snug">{a.title}</h4>
                       </div>
                       <p className="text-sm text-white/60 line-clamp-2 pl-5">{a.content}</p>
                    </SpotlightCard>
                  ))}
                </div>
              )}
            </div>
            
            <div className="lg:col-span-5 space-y-6">
               <h3 className="font-bold text-white flex items-center gap-2 text-lg">Workspaces</h3>
               <div className="grid gap-4">
                 {tiles.map((t) => (
                   <Link key={t.to} to={t.to} className="group">
                     <SpotlightCard className="border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition-colors rounded-2xl">
                       <div className="flex items-center gap-3">
                         <div className="p-2 rounded-lg bg-primary/20 text-primary shrink-0">
                           <t.icon className="h-5 w-5" />
                         </div>
                         <div>
                           <h3 className="font-bold text-white tracking-tight text-sm">{t.label}</h3>
                           <p className="text-xs text-white/60 mt-0.5">{t.desc}</p>
                         </div>
                       </div>
                     </SpotlightCard>
                   </Link>
                 ))}
               </div>
            </div>
          </div>
        </div>
      ) : isSecretaryOnly ? (
        // --- SECRETARY WORKSPACE ---
        <div className="space-y-8">
          <SpotlightCard className="border border-white/10 bg-[#050B14] p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-bold text-white text-lg">Oversight & Reporting</h3>
              <p className="text-sm text-white/60">Branch health, official records, and directory exports.</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto mt-2 sm:mt-0">
              <Link to="/app/announcements" className="flex-1 sm:flex-none"><Button className="w-full bg-primary text-black flex items-center gap-2"><Megaphone className="h-4 w-4" /> Post Announcement</Button></Link>
              <Button variant="outline" className="w-full border-white/10 text-white flex items-center gap-2"><FileText className="h-4 w-4" /> Export Directory</Button>
            </div>
          </SpotlightCard>
          
          <div className="grid gap-8 lg:grid-cols-12 relative z-10">
            <div className="lg:col-span-7 space-y-6">
              
              {pendingAnnouncements.length > 0 && (
                <>
                  <h3 className="font-bold text-white flex items-center gap-2 text-lg"><Clock className="h-5 w-5 text-amber-400" /> Pending Approvals</h3>
                  <div className="grid gap-4">
                    {pendingAnnouncements.map((a: any) => (
                      <SpotlightCard key={a.id} className="border border-amber-500/30 bg-amber-950/20 p-5 rounded-2xl">
                         <div className="flex items-start justify-between gap-4">
                           <div>
                             <div className="flex items-center gap-3 mb-2">
                               <div className="h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                               <h4 className="font-bold text-white leading-snug">{a.title}</h4>
                             </div>
                             <p className="text-sm text-white/60 line-clamp-2 pl-5">{a.content}</p>
                             <div className="pl-5 mt-2 text-xs text-white/40">Drafted by {a.author?.full_name}</div>
                           </div>
                           <Button 
                             size="sm" 
                             className="bg-amber-500 hover:bg-amber-600 text-black shrink-0"
                             onClick={async () => {
                               await approveAnnounce({ data: { id: a.id } });
                               refetchPending();
                             }}
                           >
                             Approve
                           </Button>
                         </div>
                      </SpotlightCard>
                    ))}
                  </div>
                </>
              )}

              <h3 className="font-bold text-white flex items-center gap-2 text-lg"><BarChart className="h-5 w-5 text-primary" /> Branch Analytics</h3>
              <div className="grid grid-cols-2 gap-4">
                <SpotlightCard className="border border-white/10 bg-white/5 p-5 rounded-2xl text-center">
                  <div className="text-3xl font-bold text-white mb-1">{branchAnalytics?.activeMembers ?? 0}</div>
                  <div className="text-xs text-white/50 uppercase tracking-wider">Active Members</div>
                </SpotlightCard>
                <SpotlightCard className="border border-white/10 bg-white/5 p-5 rounded-2xl text-center">
                  <div className="text-3xl font-bold text-emerald-400 mb-1">{branchAnalytics?.taskCompletionRate ?? 0}%</div>
                  <div className="text-xs text-emerald-400/50 uppercase tracking-wider">Task Completion Rate</div>
                </SpotlightCard>
              </div>

              <h3 className="font-bold text-white flex items-center gap-2 text-lg mt-8"><FileText className="h-5 w-5 text-blue-400" /> Official Records / vTools Hub</h3>
              <SpotlightCard className="border border-white/10 bg-white/5 p-6 rounded-2xl">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-red-500/20 flex items-center justify-center text-red-400"><FileText className="h-4 w-4" /></div>
                      <div>
                        <div className="text-sm font-semibold text-white">vTools Event Reporting</div>
                        <div className="text-xs text-white/50">2 events missing official reports</div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="h-8 text-xs border-red-500/30 text-red-400">File Report</Button>
                  </div>
                </div>
              </SpotlightCard>

            </div>
            <div className="lg:col-span-5 space-y-6">
               <h3 className="font-bold text-white flex items-center gap-2 text-lg">Workspaces</h3>
               <div className="grid gap-4">
                 {tiles.map((t) => (
                   <Link key={t.to} to={t.to} className="group">
                     <SpotlightCard className="border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition-colors rounded-2xl">
                       <div className="flex items-center gap-3">
                         <div className="p-2 rounded-lg bg-primary/20 text-primary shrink-0">
                           <t.icon className="h-5 w-5" />
                         </div>
                         <div>
                           <h3 className="font-bold text-white tracking-tight text-sm">{t.label}</h3>
                           <p className="text-xs text-white/60 mt-0.5">{t.desc}</p>
                         </div>
                       </div>
                     </SpotlightCard>
                   </Link>
                 ))}
               </div>
            </div>
          </div>
        </div>
      ) : isChairOnly ? (
        // --- CHAIRPERSON WORKSPACE ---
        <div className="space-y-8">
          <SpotlightCard className="border border-white/10 bg-gradient-to-r from-blue-950/40 to-[#050B14] p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-bold text-white text-xl font-display tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">Executive Summary</h3>
              <p className="text-sm text-white/60">Oversee branch operations and strategic initiatives.</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto mt-2 sm:mt-0">
              <Link to="/app/announcements" className="flex-1 sm:flex-none"><Button className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"><Megaphone className="h-4 w-4" /> Broadcast</Button></Link>
              <Link to="/app/events" className="flex-1 sm:flex-none"><Button variant="outline" className="w-full border-blue-500/30 text-blue-400 hover:bg-blue-500/10 flex items-center gap-2"><Calendar className="h-4 w-4" /> New Event</Button></Link>
            </div>
          </SpotlightCard>

          <div className="grid gap-8 lg:grid-cols-12 relative z-10">
            <div className="lg:col-span-8 space-y-6">
              
              <h3 className="font-bold text-white flex items-center gap-2 text-lg"><BarChart className="h-5 w-5 text-blue-400" /> Executive Metrics</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SpotlightCard className="border border-white/10 bg-white/5 p-5 rounded-2xl relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 h-24 w-24 bg-blue-500/20 blur-[40px] group-hover:bg-blue-500/30 transition-colors" />
                  <Users className="h-6 w-6 text-blue-400 mb-3" />
                  <div className="text-3xl font-bold text-white mb-1 tracking-tight">{branchAnalytics?.activeMembers ?? 0}</div>
                  <div className="text-xs text-white/50 font-medium uppercase tracking-wider">Active Members</div>
                </SpotlightCard>
                
                <SpotlightCard className="border border-white/10 bg-white/5 p-5 rounded-2xl relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 h-24 w-24 bg-emerald-500/20 blur-[40px] group-hover:bg-emerald-500/30 transition-colors" />
                  <CheckCircle className="h-6 w-6 text-emerald-400 mb-3" />
                  <div className="text-3xl font-bold text-emerald-400 mb-1 tracking-tight">{branchAnalytics?.taskCompletionRate ?? 0}%</div>
                  <div className="text-xs text-emerald-400/50 font-medium uppercase tracking-wider">Task Completion</div>
                </SpotlightCard>
                
                <SpotlightCard className="border border-white/10 bg-white/5 p-5 rounded-2xl relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 h-24 w-24 bg-purple-500/20 blur-[40px] group-hover:bg-purple-500/30 transition-colors" />
                  <Calendar className="h-6 w-6 text-purple-400 mb-3" />
                  <div className="text-3xl font-bold text-purple-400 mb-1 tracking-tight">{upcomingEvents.length}</div>
                  <div className="text-xs text-purple-400/50 font-medium uppercase tracking-wider">Upcoming Events</div>
                </SpotlightCard>
              </div>

              {pendingAnnouncements.length > 0 && (
                <>
                  <h3 className="font-bold text-white flex items-center gap-2 text-lg mt-8"><Clock className="h-5 w-5 text-amber-400" /> Executive Approvals</h3>
                  <div className="grid gap-4">
                    {pendingAnnouncements.map((a: any) => (
                      <SpotlightCard key={a.id} className="border border-amber-500/30 bg-amber-950/20 p-5 rounded-2xl">
                         <div className="flex items-start justify-between gap-4">
                           <div>
                             <div className="flex items-center gap-3 mb-2">
                               <div className="h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                               <h4 className="font-bold text-white leading-snug">{a.title}</h4>
                             </div>
                             <p className="text-sm text-white/60 line-clamp-2 pl-5">{a.content}</p>
                             <div className="pl-5 mt-2 text-xs text-white/40">Drafted by {a.author?.full_name}</div>
                           </div>
                           <Button 
                             size="sm" 
                             className="bg-amber-500 hover:bg-amber-600 text-black shrink-0"
                             onClick={async () => {
                               await approveAnnounce({ data: { id: a.id } });
                               refetchPending();
                             }}
                           >
                             Approve
                           </Button>
                         </div>
                      </SpotlightCard>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="lg:col-span-4 space-y-6">
              <h3 className="font-bold text-white flex items-center gap-2 text-lg">Workspaces</h3>
              <div className="grid grid-cols-2 gap-4">
                {tiles.map((t) => (
                  <Link key={t.to} to={t.to} className="group">
                    <SpotlightCard className="h-full border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition-colors rounded-2xl flex flex-col items-center text-center gap-3 justify-center">
                      <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all shadow-[0_0_15px_rgba(59,130,246,0.1)] shrink-0">
                        <t.icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-bold text-white text-sm tracking-tight">{t.label}</h3>
                    </SpotlightCard>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // --- GLOBAL ADMIN WORKSPACE ---
        <div className="space-y-8">
          <SpotlightCard className="border border-white/10 bg-[#050B14] p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-bold text-white text-lg">Command Center</h3>
              <p className="text-sm text-white/60">Manage all branch operations and oversee activities.</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto mt-2 sm:mt-0">
              <Link to="/app/announcements" className="flex-1 sm:flex-none"><Button className="w-full bg-primary text-black flex items-center gap-2"><Megaphone className="h-4 w-4" /> Broadcast</Button></Link>
              <Link to="/app/events" className="flex-1 sm:flex-none"><Button variant="outline" className="w-full border-white/10 text-white flex items-center gap-2"><Calendar className="h-4 w-4" /> New Event</Button></Link>
            </div>
          </SpotlightCard>

          <div className="grid gap-8 lg:grid-cols-12 relative z-10">
            <div className="lg:col-span-7 space-y-6">
              
              <h3 className="font-bold text-white flex items-center gap-2 text-lg"><BarChart className="h-5 w-5 text-primary" /> Branch Overview</h3>
              <div className="grid grid-cols-2 gap-4">
                <SpotlightCard className="border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6 rounded-2xl relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 h-24 w-24 bg-primary/20 blur-[40px] group-hover:bg-primary/30 transition-colors" />
                  <Users className="h-6 w-6 text-primary mb-4" />
                  <div className="text-4xl font-bold text-white mb-1 tracking-tight">{branchAnalytics?.activeMembers ?? 0}</div>
                  <div className="text-sm text-white/50 font-medium">Active Members</div>
                </SpotlightCard>
                
                <SpotlightCard className="border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6 rounded-2xl relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 h-24 w-24 bg-emerald-500/20 blur-[40px] group-hover:bg-emerald-500/30 transition-colors" />
                  <CheckCircle className="h-6 w-6 text-emerald-400 mb-4" />
                  <div className="text-4xl font-bold text-emerald-400 mb-1 tracking-tight">{branchAnalytics?.taskCompletionRate ?? 0}%</div>
                  <div className="text-sm text-emerald-400/50 font-medium">Task Completion</div>
                </SpotlightCard>
              </div>

              {pendingAnnouncements.length > 0 && (
                <>
                  <h3 className="font-bold text-white flex items-center gap-2 text-lg mt-8"><Clock className="h-5 w-5 text-amber-400" /> Pending Approvals</h3>
                  <div className="grid gap-4">
                    {pendingAnnouncements.map((a: any) => (
                      <SpotlightCard key={a.id} className="border border-amber-500/30 bg-amber-950/20 p-5 rounded-2xl">
                         <div className="flex items-start justify-between gap-4">
                           <div>
                             <div className="flex items-center gap-3 mb-2">
                               <div className="h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                               <h4 className="font-bold text-white leading-snug">{a.title}</h4>
                             </div>
                             <p className="text-sm text-white/60 line-clamp-2 pl-5">{a.content}</p>
                             <div className="pl-5 mt-2 text-xs text-white/40">Drafted by {a.author?.full_name}</div>
                           </div>
                           <Button 
                             size="sm" 
                             className="bg-amber-500 hover:bg-amber-600 text-black shrink-0"
                             onClick={async () => {
                               await approveAnnounce({ data: { id: a.id } });
                               refetchPending();
                             }}
                           >
                             Approve
                           </Button>
                         </div>
                      </SpotlightCard>
                    ))}
                  </div>
                </>
              )}

              <h3 className="font-bold text-white flex items-center gap-2 text-lg mt-8"><Calendar className="h-5 w-5 text-blue-400" /> Next Events</h3>
              {upcomingEvents.length === 0 ? (
                <SpotlightCard className="border border-white/10 bg-white/5 p-6 text-center rounded-2xl">
                   <p className="text-white/50 text-sm">No upcoming events scheduled.</p>
                </SpotlightCard>
              ) : (
                <div className="grid gap-4">
                  {upcomingEvents.slice(0, 2).map((e: any) => (
                    <SpotlightCard key={e.id} className="border border-white/10 bg-[#050B14]/80 p-5 rounded-2xl">
                       <div className="flex items-center gap-4">
                         <div className="flex flex-col items-center justify-center w-12 h-12 bg-blue-500/10 rounded-xl border border-blue-500/20 shrink-0">
                           <span className="text-xs font-bold text-blue-400 uppercase">{new Date(e.starts_at).toLocaleString('en-US', { month: 'short' })}</span>
                           <span className="text-lg font-black text-white leading-none">{new Date(e.starts_at).getDate()}</span>
                         </div>
                         <div>
                           <div className="font-bold text-white leading-tight">{e.title}</div>
                           <div className="text-xs text-white/50 mt-1">{e.venue || "TBA"}</div>
                         </div>
                       </div>
                    </SpotlightCard>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <h3 className="font-bold text-white flex items-center gap-2 text-lg">Workspaces</h3>
              <div className="grid grid-cols-2 gap-4">
                {tiles.map((t) => (
                  <Link key={t.to} to={t.to} className="group">
                    <SpotlightCard className="h-full border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition-colors rounded-2xl flex flex-col items-center text-center gap-3 justify-center">
                      <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:scale-110 group-hover:bg-primary/20 transition-all shadow-[0_0_15px_rgba(37,99,235,0.1)] shrink-0">
                        <t.icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-bold text-white text-sm tracking-tight">{t.label}</h3>
                    </SpotlightCard>
                  </Link>
                ))}
              </div>

              <SpotlightCard className="relative overflow-hidden border border-emerald-500/20 bg-emerald-950/20 p-6 rounded-2xl mt-4">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[50px] rounded-full pointer-events-none" />
                <div className="relative z-10 flex items-start gap-4">
                  <div className="mt-1.5 h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)] shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-emerald-400 tracking-tight">System Operational</h3>
                    <p className="mt-1 text-xs text-emerald-400/60 leading-relaxed">
                      All IEEE CUSB microservices, real-time sync, and database clusters are fully live.
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}