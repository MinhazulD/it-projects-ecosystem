import React, { useState, useEffect } from "react";
import { TeamMember, Task, Broadcast, SystemLog } from "./types";
import DeadlineTracker from "./components/DeadlineTracker";
import WorkloadDistribution from "./components/WorkloadDistribution";
import WorldBroadcastLine from "./components/WorldBroadcastLine";
import SmartAIPanel from "./components/SmartAIPanel";
import SystemTermLog from "./components/SystemTermLog";
import TaskFormModal from "./components/TaskFormModal";
import MemberFormModal from "./components/MemberFormModal";
import {
  Shield,
  Activity,
  UserPlus,
  Layers,
  Calendar,
  Globe,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  LayoutDashboard,
  Brain,
  MessageSquare,
  Terminal,
  ChevronRight,
  Database
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Database States
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);

  // UI States
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingBroadcast, setIsSubmittingBroadcast] = useState(false);
  const [utcTime, setUtcTime] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "operations" | "workload" | "intel" | "network">("overview");

  // Modals States
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Load and refresh core data
  const fetchData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const [teamRes, tasksRes, broadcastsRes, logsRes] = await Promise.all([
        fetch("/api/team"),
        fetch("/api/tasks"),
        fetch("/api/broadcasts"),
        fetch("/api/logs")
      ]);

      if (teamRes.ok && tasksRes.ok && broadcastsRes.ok && logsRes.ok) {
        const teamData = await teamRes.json();
        const tasksData = await tasksRes.json();
        const broadcastsData = await broadcastsRes.json();
        const logsData = await logsRes.json();

        setTeamMembers(teamData);
        setTasks(tasksData);
        setBroadcasts(broadcastsData);
        setLogs(logsData);
      } else {
        console.error("Failed to fetch node data parameters.");
      }
    } catch (err) {
      console.error("Error connecting to Node server API:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Live tactical clock (UTC ticker for global operations alignment)
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    // Auto-refresh stats silently every 30 seconds for real-time collaboration feel
    const pollInterval = setInterval(() => {
      fetchData(true);
    }, 30000);

    return () => {
      clearInterval(interval);
      clearInterval(pollInterval);
    };
  }, []);

  // 1. Task Operations
  const handleCreateOrUpdateTask = async (taskData: {
    title: string;
    description: string;
    assignee_id: number | null;
    priority: Task["priority"];
    status: Task["status"];
    deadline: string;
    category: string;
  }) => {
    try {
      if (editingTask) {
        // PUT update
        const res = await fetch(`/api/tasks/${editingTask.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(taskData)
        });
        if (res.ok) {
          await fetchData(true);
        }
      } else {
        // POST create
        const res = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(taskData)
        });
        if (res.ok) {
          await fetchData(true);
        }
      }
    } catch (err) {
      console.error("Task submission error:", err);
    } finally {
      setEditingTask(null);
    }
  };

  const handleUpdateTaskStatus = async (id: number, status: Task["status"]) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        await fetchData(true);
      }
    } catch (err) {
      console.error("Quick status update error:", err);
    }
  };

  const handleDeleteTask = async (id: number) => {
    if (!confirm("Are you sure you want to deallocate this task milestone?")) return;
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        await fetchData(true);
      }
    } catch (err) {
      console.error("Task delete error:", err);
    }
  };

  // 2. Member Onboarding Operations
  const handleOnboardMember = async (memberData: {
    name: string;
    email: string;
    role: string;
    timezone: string;
    avatar_color: string;
  }) => {
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(memberData)
      });
      if (res.ok) {
        await fetchData(true);
      }
    } catch (err) {
      console.error("Member onboard error:", err);
    }
  };

  // 3. Broadcast Operations
  const handleAddBroadcast = async (broadcastData: {
    author_name: string;
    author_role: string;
    content: string;
    category: string;
  }) => {
    setIsSubmittingBroadcast(true);
    try {
      const res = await fetch("/api/broadcasts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(broadcastData)
      });
      if (res.ok) {
        await fetchData(true);
      }
    } catch (err) {
      console.error("Broadcast posting error:", err);
    } finally {
      setIsSubmittingBroadcast(false);
    }
  };

  // 4. Gemini AI Call Trigger
  const handleTriggerAIBriefing = async (): Promise<string> => {
    const res = await fetch("/api/ai/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    });
    if (!res.ok) throw new Error("Co-pilot connection failure.");
    const data = await res.json();
    return data.analysis;
  };

  // Compute stats for visual indicators
  const activeTasks = tasks.filter((t) => t.status !== "completed");
  const overdueTasksCount = tasks.filter((t) => {
    if (t.status === "completed") return false;
    if (t.status === "overdue") return true;
    const days = Math.ceil((new Date(t.deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
    return days < 0;
  }).length;

  const completedTasksCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="min-h-screen bg-bento-bg text-slate-100 flex flex-col md:flex-row font-sans antialiased relative overflow-x-hidden">
      {/* LEFT SIDEBAR (Muted Elegant Bento Styling) */}
      <aside className="w-full md:w-64 bg-bento-card border-b md:border-b-0 md:border-r border-bento-border/70 flex flex-col flex-shrink-0 z-30 transition-all duration-300">
        {/* Logo block */}
        <div className="p-5 border-b border-bento-border/40 flex items-center gap-3">
          <div className="w-8.5 h-8.5 rounded-xl bg-bento-accent text-bento-bg font-display font-black flex items-center justify-center shadow-lg shadow-bento-accent/15 select-none">
            AO
          </div>
          <div>
            <h1 className="font-display font-extrabold text-[13.5px] tracking-wider text-slate-100 uppercase leading-none">
              AOTO GLOBAL
            </h1>
            <p className="text-[9px] font-mono text-bento-accent/70 leading-none mt-1 uppercase tracking-widest">
              OPERATIONS NET
            </p>
          </div>
        </div>

        {/* Tab Selection List */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <div className="text-[9px] font-mono text-slate-500 uppercase tracking-widest px-3 mb-2.5 select-none">
            Main Workspace
          </div>

          <button
            onClick={() => setActiveTab("overview")}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-mono transition-all duration-200 cursor-pointer ${
              activeTab === "overview"
                ? "bg-bento-bg border border-bento-border text-bento-accent shadow-sm"
                : "text-slate-400 hover:text-slate-100 hover:bg-bento-bg/50 border border-transparent"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="flex-1 text-left uppercase tracking-wider">OVERVIEW_GRID</span>
            {activeTab === "overview" && <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setActiveTab("operations")}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-mono transition-all duration-200 cursor-pointer ${
              activeTab === "operations"
                ? "bg-bento-bg border border-bento-border text-bento-accent shadow-sm"
                : "text-slate-400 hover:text-slate-100 hover:bg-bento-bg/50 border border-transparent"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span className="flex-1 text-left uppercase tracking-wider">DEADLINES_OPS</span>
            {activeTab === "operations" && <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setActiveTab("workload")}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-mono transition-all duration-200 cursor-pointer ${
              activeTab === "workload"
                ? "bg-bento-bg border border-bento-border text-bento-accent shadow-sm"
                : "text-slate-400 hover:text-slate-100 hover:bg-bento-bg/50 border border-transparent"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="flex-1 text-left uppercase tracking-wider">WORKLOADS</span>
            {activeTab === "workload" && <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setActiveTab("intel")}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-mono transition-all duration-200 cursor-pointer ${
              activeTab === "intel"
                ? "bg-bento-bg border border-bento-border text-bento-accent shadow-sm"
                : "text-slate-400 hover:text-slate-100 hover:bg-bento-bg/50 border border-transparent"
            }`}
          >
            <Brain className="w-4 h-4" />
            <span className="flex-1 text-left uppercase tracking-wider">CO-PILOT AI</span>
            {activeTab === "intel" && <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setActiveTab("network")}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-mono transition-all duration-200 cursor-pointer ${
              activeTab === "network"
                ? "bg-bento-bg border border-bento-border text-bento-accent shadow-sm"
                : "text-slate-400 hover:text-slate-100 hover:bg-bento-bg/50 border border-transparent"
            }`}
          >
            <Globe className="w-4 h-4" />
            <span className="flex-1 text-left uppercase tracking-wider">SYS_NET_FEED</span>
            {activeTab === "network" && <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        </nav>

        {/* Database & Security Info Box */}
        <div className="p-4 border-t border-bento-border/40 space-y-2 select-none">
          <div className="bg-bento-bg/60 border border-bento-border/40 rounded-xl p-3 space-y-1.5 font-mono text-[9px] text-slate-500">
            <div className="flex items-center gap-1.5 text-bento-accent">
              <Database className="w-3 h-3" />
              <span>SQLITE STATE</span>
            </div>
            <div className="flex justify-between">
              <span>LOCAL_STORE:</span>
              <span className="text-slate-300 font-bold">ONLINE</span>
            </div>
            <div className="flex justify-between">
              <span>SYNC_MODE:</span>
              <span className="text-slate-300">AUTO_STABLE</span>
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT CONTENT PANE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP LEVEL HEADER */}
        <header className="sticky top-0 z-20 bg-bento-card/90 border-b border-bento-border/40 backdrop-blur px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Active view name */}
          <div>
            <h2 className="font-display font-black text-slate-100 tracking-wider text-sm flex items-center gap-2 uppercase leading-none">
              <span className="text-bento-accent">■</span>
              <span>{activeTab === "overview" ? "AOTO_GLOBAL_DASHBOARD" : `NODE_VIEW // ${activeTab.toUpperCase()}`}</span>
            </h2>
            <p className="text-[10px] font-mono text-slate-500 leading-none mt-1">
              {activeTab === "overview" ? "DISTRIBUTED SYSTEM ALIGNMENT FEED" : "FILTERED OPERATIONAL STACK NODE"}
            </p>
          </div>

          {/* Clock Ticker / Sync Indicator */}
          <div className="flex items-center gap-3 bg-bento-bg border border-bento-border/70 rounded-xl px-3 py-1.5 flex-wrap sm:flex-nowrap">
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
              <Clock className="w-3.5 h-3.5 text-bento-accent" />
              <span>COORDINATE_UTC:</span>
              <span className="text-bento-accent font-bold tracking-widest bg-bento-card border border-bento-border px-1.5 py-0.5 rounded-md">
                {utcTime || "ALIGNING..."}
              </span>
            </div>
            <div className="hidden sm:block h-3.5 w-[1px] bg-bento-border/40" />
            <button
              onClick={() => fetchData()}
              disabled={isLoading}
              className="text-[10px] font-mono text-slate-400 hover:text-bento-accent flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3 h-3 ${isLoading ? "animate-spin text-bento-accent" : ""}`} />
              <span>SYNC</span>
            </button>
          </div>

          {/* Quick onboarding link */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMemberModalOpen(true)}
              className="bg-bento-accent/10 text-bento-accent border border-bento-accent/20 hover:border-bento-accent/50 hover:bg-bento-accent/15 font-mono text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ ONBOARD_OPERATIVE</span>
            </button>
          </div>
        </header>

        {/* WORKSPACE AREA */}
        <main className="flex-1 p-5 md:p-6 space-y-6 overflow-y-auto">
          {/* TOP LEVEL METRICS RACK */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Active Allocations */}
            <div className="bg-bento-card border border-bento-border rounded-2xl p-4 flex flex-col justify-between shadow-md hover:border-bento-accent/20 transition-all duration-300">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[10px] font-mono uppercase tracking-wider">ACTIVE_OPS</span>
                <Layers className="w-4 h-4 text-bento-accent" />
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl font-display font-extrabold text-slate-100">
                  {activeTasks.length}
                </span>
                <span className="text-[10px] font-mono text-slate-500">Staged</span>
              </div>
              <div className="text-[9.5px] text-slate-400 font-mono mt-2 pt-2 border-t border-bento-border/30">
                {tasks.filter((t) => t.priority === "high" && t.status !== "completed").length} Over SLA response limits
              </div>
            </div>

            {/* SLA Alerts */}
            <div className={`bg-bento-card border rounded-2xl p-4 flex flex-col justify-between shadow-md transition-all duration-300 ${
              overdueTasksCount > 0 ? "border-bento-error/30 hover:border-bento-error/55" : "border-bento-border hover:border-bento-accent/20"
            }`}>
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[10px] font-mono uppercase tracking-wider">OPERATIONAL_ALERTS</span>
                <AlertTriangle className={`w-4 h-4 ${overdueTasksCount > 0 ? "text-bento-error animate-pulse" : "text-slate-500"}`} />
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className={`text-2xl font-display font-extrabold ${overdueTasksCount > 0 ? "text-bento-error animate-pulse" : "text-slate-100"}`}>
                  {overdueTasksCount}
                </span>
                <span className="text-[10px] font-mono text-slate-500">Overdue SLA</span>
              </div>
              <div className="text-[9.5px] text-slate-400 font-mono mt-2 pt-2 border-t border-bento-border/30">
                {overdueTasksCount > 0 ? "Time constraints exceeded" : "All nodes in limits"}
              </div>
            </div>

            {/* Resolved Archive */}
            <div className="bg-bento-card border border-bento-border rounded-2xl p-4 flex flex-col justify-between shadow-md hover:border-bento-accent/20 transition-all duration-300">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[10px] font-mono uppercase tracking-wider">RESOLVED_MILESTONES</span>
                <CheckCircle className="w-4 h-4 text-bento-success" />
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl font-display font-extrabold text-bento-success">
                  {completedTasksCount}
                </span>
                <span className="text-[10px] font-mono text-slate-500">Completed</span>
              </div>
              <div className="text-[9.5px] text-slate-400 font-mono mt-2 pt-2 border-t border-bento-border/30">
                Success rate: {tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 100}% of signals
              </div>
            </div>

            {/* Distributed Nodes */}
            <div className="bg-bento-card border border-bento-border rounded-2xl p-4 flex flex-col justify-between shadow-md hover:border-bento-accent/20 transition-all duration-300">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[10px] font-mono uppercase tracking-wider">DISTRIBUTED_NODES</span>
                <Globe className="w-4 h-4 text-bento-accent" />
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl font-display font-extrabold text-bento-accent">
                  {teamMembers.length}
                </span>
                <span className="text-[10px] font-mono text-slate-500">Operatives</span>
              </div>
              <div className="text-[9.5px] text-slate-400 font-mono mt-2 pt-2 border-t border-bento-border/30">
                Across {new Set(teamMembers.map(m => m.timezone.split(" ")[0])).size} key regional sectors
              </div>
            </div>
          </section>

          {/* DYNAMIC BENTO GRID LAYOUT */}
          {isLoading ? (
            <div className="py-24 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <RefreshCw className="w-8 h-8 text-bento-accent animate-spin" />
                <span className="absolute -inset-2 rounded-full border border-dashed border-bento-accent/25 animate-pulse" />
              </div>
              <p className="font-mono text-xs text-bento-accent uppercase tracking-widest animate-pulse">
                Synchronizing distributed SQLite registers...
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {/* Active Tab rendering */}
              {activeTab === "overview" && (
                <motion.div
                  key="overview-tab"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Deadline Tracker (col-span-7) */}
                    <div className="lg:col-span-7 flex flex-col">
                      <DeadlineTracker
                        tasks={tasks}
                        teamMembers={teamMembers}
                        onUpdateTaskStatus={handleUpdateTaskStatus}
                        onDeleteTask={handleDeleteTask}
                        onSelectEditTask={(task) => {
                          setEditingTask(task);
                          setIsTaskModalOpen(true);
                        }}
                        onOpenNewTaskModal={() => {
                          setEditingTask(null);
                          setIsTaskModalOpen(true);
                        }}
                      />
                    </div>

                    {/* Right Bento column: Workload, AI Panel, and Broadcast lines (col-span-5) */}
                    <div className="lg:col-span-5 flex flex-col space-y-6">
                      <WorkloadDistribution tasks={tasks} teamMembers={teamMembers} />
                      <SmartAIPanel onTriggerAnalysis={handleTriggerAIBriefing} />
                      <WorldBroadcastLine
                        broadcasts={broadcasts}
                        teamMembers={teamMembers}
                        onAddBroadcast={handleAddBroadcast}
                        isSubmitting={isSubmittingBroadcast}
                      />
                    </div>
                  </div>

                  {/* Logs terminal */}
                  <div className="pt-2">
                    <SystemTermLog
                      logs={logs}
                      onRefresh={() => fetchData(true)}
                      isLoading={isLoading}
                    />
                  </div>
                </motion.div>
              )}

              {activeTab === "operations" && (
                <motion.div
                  key="operations-tab"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <DeadlineTracker
                    tasks={tasks}
                    teamMembers={teamMembers}
                    onUpdateTaskStatus={handleUpdateTaskStatus}
                    onDeleteTask={handleDeleteTask}
                    onSelectEditTask={(task) => {
                      setEditingTask(task);
                      setIsTaskModalOpen(true);
                    }}
                    onOpenNewTaskModal={() => {
                      setEditingTask(null);
                      setIsTaskModalOpen(true);
                    }}
                  />
                </motion.div>
              )}

              {activeTab === "workload" && (
                <motion.div
                  key="workload-tab"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <WorkloadDistribution tasks={tasks} teamMembers={teamMembers} />
                </motion.div>
              )}

              {activeTab === "intel" && (
                <motion.div
                  key="intel-tab"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <SmartAIPanel onTriggerAnalysis={handleTriggerAIBriefing} />
                </motion.div>
              )}

              {activeTab === "network" && (
                <motion.div
                  key="network-tab"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  <div className="lg:col-span-5">
                    <WorldBroadcastLine
                      broadcasts={broadcasts}
                      teamMembers={teamMembers}
                      onAddBroadcast={handleAddBroadcast}
                      isSubmitting={isSubmittingBroadcast}
                    />
                  </div>
                  <div className="lg:col-span-7">
                    <SystemTermLog
                      logs={logs}
                      onRefresh={() => fetchData(true)}
                      isLoading={isLoading}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </main>

        {/* FOOTER METADATA RAIL */}
        <footer className="bg-bento-card/40 border-t border-bento-border/40 py-4 px-6 text-center select-none">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 font-mono text-[9px] text-slate-500">
            <div>
              &copy; 2026 AOTO STREAMLINED OPERATIONS NODE NET. ALL WORKSPACES VERIFIED.
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-bento-success animate-pulse" />
              <span>SECURE PROTOCOL INTERCEPT LINK: VERIFIED</span>
            </div>
          </div>
        </footer>
      </div>

      {/* ALL MODALS SUITE */}
      <AnimatePresence>
        {isTaskModalOpen && (
          <TaskFormModal
            isOpen={isTaskModalOpen}
            onClose={() => {
              setIsTaskModalOpen(false);
              setEditingTask(null);
            }}
            onSubmit={handleCreateOrUpdateTask}
            teamMembers={teamMembers}
            editingTask={editingTask}
          />
        )}

        {isMemberModalOpen && (
          <MemberFormModal
            isOpen={isMemberModalOpen}
            onClose={() => setIsMemberModalOpen(false)}
            onSubmit={handleOnboardMember}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
