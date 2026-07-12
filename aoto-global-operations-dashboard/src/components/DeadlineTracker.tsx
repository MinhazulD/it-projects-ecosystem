import React, { useState } from "react";
import { Task, TeamMember } from "../types";
import { Calendar, AlertCircle, Clock, CheckCircle2, Circle, Edit3, Trash2, ArrowRight, Layers, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DeadlineTrackerProps {
  tasks: Task[];
  teamMembers: TeamMember[];
  onUpdateTaskStatus: (id: number, status: Task["status"]) => Promise<void>;
  onDeleteTask: (id: number) => Promise<void>;
  onSelectEditTask: (task: Task) => void;
  onOpenNewTaskModal: () => void;
}

export default function DeadlineTracker({
  tasks,
  teamMembers,
  onUpdateTaskStatus,
  onDeleteTask,
  onSelectEditTask,
  onOpenNewTaskModal,
}: DeadlineTrackerProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all_active");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");

  const getDaysRemaining = (deadlineStr: string) => {
    const deadline = new Date(deadlineStr);
    const today = new Date();
    // Zero out hours
    deadline.setHours(0,0,0,0);
    today.setHours(0,0,0,0);

    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getUrgencyGroup = (task: Task) => {
    if (task.status === "completed") return "Completed";
    const days = getDaysRemaining(task.deadline);
    if (days < 0 || task.status === "overdue") return "Overdue";
    if (days <= 3) return "Urgent (< 3 days)";
    if (days <= 7) return "Upcoming Week";
    return "Standard Timeline";
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    // Status filter
    if (statusFilter === "all_active" && task.status === "completed") return false;
    if (statusFilter !== "all" && statusFilter !== "all_active" && task.status !== statusFilter) return false;

    // Priority filter
    if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;

    // Assignee filter
    if (assigneeFilter !== "all") {
      if (assigneeFilter === "unassigned" && task.assignee_id !== null) return false;
      if (assigneeFilter !== "unassigned" && task.assignee_id !== parseInt(assigneeFilter)) return false;
    }

    return true;
  });

  const getPriorityBadgeClass = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-rose-950/20 text-rose-400 border-rose-500/20";
      case "medium":
        return "bg-bento-warning/10 text-bento-warning border-bento-warning/20";
      case "low":
        return "bg-bento-bg text-slate-400 border-bento-border/50";
      default:
        return "";
    }
  };

  const getStatusIcon = (status: string, daysRemaining: number) => {
    if (status === "completed") {
      return <CheckCircle2 className="w-4 h-4 text-bento-success" />;
    }
    if (status === "overdue" || daysRemaining < 0) {
      return <AlertCircle className="w-4 h-4 text-rose-500 animate-pulse" />;
    }
    if (status === "in_progress") {
      return <Clock className="w-4 h-4 text-bento-accent animate-spin" style={{ animationDuration: "3s" }} />;
    }
    return <Circle className="w-4 h-4 text-slate-500" />;
  };

  return (
    <div className="bg-bento-card border border-bento-border hover:border-bento-accent/25 rounded-2xl p-5 shadow-xl flex flex-col h-full transition-all duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-bento-border/40 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-bento-accent font-bold text-xs select-none">■</span>
          <h2 className="font-display font-bold text-slate-100 tracking-wide text-sm uppercase flex items-center gap-2">
            DEADLINE_TRACKER &amp; TIMELINES
          </h2>
        </div>
        <button
          onClick={onOpenNewTaskModal}
          className="bg-bento-accent hover:bg-bento-accent/80 text-bento-bg font-mono text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1 cursor-pointer self-start sm:self-auto shadow-md"
        >
          <span>+ ALLOCATE_TASK</span>
        </button>
      </div>

      {/* Interactive Filters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 bg-bento-bg/40 p-3 rounded-xl border border-bento-border/50">
        <div>
          <label className="block text-[9px] font-mono text-slate-400 uppercase mb-1">Status Focus</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-bento-bg border border-bento-border hover:border-bento-accent/40 rounded-lg px-2 py-1.5 text-xs text-slate-200 font-sans focus:outline-none focus:border-bento-accent"
          >
            <option value="all_active">All Active Operations</option>
            <option value="todo">To-Do / Staged</option>
            <option value="in_progress">Active / In Progress</option>
            <option value="overdue">Overdue Warnings</option>
            <option value="completed">Completed Archive</option>
            <option value="all">Display All Operations</option>
          </select>
        </div>

        <div>
          <label className="block text-[9px] font-mono text-slate-400 uppercase mb-1">Priority filter</label>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-full bg-bento-bg border border-bento-border hover:border-bento-accent/40 rounded-lg px-2 py-1.5 text-xs text-slate-200 font-sans focus:outline-none focus:border-bento-accent"
          >
            <option value="all">All Priority Indexes</option>
            <option value="high">High SLA Impact</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>

        <div>
          <label className="block text-[9px] font-mono text-slate-400 uppercase mb-1">Node assignee</label>
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="w-full bg-bento-bg border border-bento-border hover:border-bento-accent/40 rounded-lg px-2 py-1.5 text-xs text-slate-200 font-sans focus:outline-none focus:border-bento-accent"
          >
            <option value="all">All Global Operatives</option>
            <option value="unassigned">Unassigned Nodes</option>
            {teamMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.role.split(" ").pop()})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 max-h-[460px] scrollbar-thin">
        {filteredTasks.length === 0 ? (
          <div className="text-slate-500 italic text-center py-16 text-xs font-mono">
            No active milestones matched search filter specifications.
          </div>
        ) : (
          /* Group tasks by urgency groups dynamically to provide superior structural rhythm */
          ["Overdue", "Urgent (< 3 days)", "Upcoming Week", "Standard Timeline", "Completed"].map((groupName) => {
            const groupTasks = filteredTasks.filter((t) => getUrgencyGroup(t) === groupName);
            if (groupTasks.length === 0) return null;

            return (
              <div key={groupName} className="space-y-2">
                {/* Urgency Group Header */}
                <div className="flex items-center gap-2 py-1 text-[10px] font-mono tracking-wider font-bold border-b border-bento-border/30">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      groupName === "Overdue"
                        ? "bg-rose-500 animate-ping"
                        : groupName.includes("Urgent")
                        ? "bg-bento-warning"
                        : groupName === "Completed"
                        ? "bg-bento-success"
                        : "bg-bento-accent"
                    }`}
                  />
                  <span
                    className={
                      groupName === "Overdue"
                        ? "text-rose-400 animate-pulse font-bold"
                        : groupName.includes("Urgent")
                        ? "text-bento-warning font-bold"
                        : groupName === "Completed"
                        ? "text-bento-success"
                        : "text-slate-400"
                    }
                  >
                    {groupName.toUpperCase()} ({groupTasks.length})
                  </span>
                </div>

                {/* Group Tasks */}
                <div className="space-y-2">
                  {groupTasks.map((task) => {
                    const daysRemaining = getDaysRemaining(task.deadline);

                    return (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-bento-bg/40 border border-bento-border/50 hover:border-bento-accent/30 rounded-xl p-3.5 transition-all duration-200 group flex flex-col md:flex-row md:items-center justify-between gap-3 relative overflow-hidden"
                      >
                        {/* Task content info */}
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-md border uppercase font-bold ${getPriorityBadgeClass(task.priority)}`}>
                              {task.priority}
                            </span>
                            <span className="text-[9px] font-mono bg-bento-accent/10 text-bento-accent border border-bento-accent/20 px-1.5 py-0.5 rounded-md uppercase font-medium">
                              {task.category}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-500" />
                              SLA: {task.deadline}
                            </span>
                          </div>

                          <h3 className="font-display font-bold text-slate-100 group-hover:text-bento-accent transition-colors text-[13px] tracking-wide break-words">
                            {task.title}
                          </h3>

                          {task.description && (
                            <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                              {task.description}
                            </p>
                          )}

                          {/* Quick Assignee details */}
                          <div className="flex items-center gap-2 pt-1">
                            {task.assignee_id ? (
                              <div className="flex items-center gap-1.5">
                                <div className={`w-4 h-4 rounded bg-gradient-to-br ${task.avatar_color || "from-bento-accent to-blue-500"} text-white flex items-center justify-center font-mono text-[8px] font-bold`}>
                                  {task.avatar_initials || "OP"}
                                </div>
                                <span className="text-[10.5px] text-slate-300 font-mono">
                                  @{task.assignee_name}
                                </span>
                                <span className="text-[9px] text-slate-500 font-sans italic">
                                  ({task.assignee_role})
                                </span>
                              </div>
                            ) : (
                              <span className="text-[10px] font-mono text-rose-400/85 italic flex items-center gap-1 bg-rose-950/10 border border-rose-900/30 px-1.5 py-0.5 rounded-md">
                                <AlertCircle className="w-3 h-3 text-rose-500" /> Unallocated Operative Node
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Status timeline widget */}
                        <div className="flex md:flex-col items-start md:items-end justify-between md:justify-center border-t md:border-t-0 border-bento-border/20 pt-2.5 md:pt-0 gap-2.5">
                          {/* Days remaining badge */}
                          <div className="text-right font-mono text-[10.5px]">
                            {task.status === "completed" ? (
                              <span className="text-bento-success font-bold bg-bento-success/10 border border-bento-success/20 px-2 py-0.5 rounded-md">✓ COMPLETED</span>
                            ) : daysRemaining < 0 ? (
                              <span className="text-rose-400 font-bold animate-pulse bg-rose-950/30 border border-rose-500/20 px-2 py-0.5 rounded-md">⚠️ OVERDUE ({Math.abs(daysRemaining)}d)</span>
                            ) : daysRemaining === 0 ? (
                              <span className="text-bento-warning font-bold animate-pulse bg-bento-warning/10 border border-bento-warning/20 px-2 py-0.5 rounded-md">⏰ DUE TODAY</span>
                            ) : daysRemaining <= 3 ? (
                              <span className="text-bento-warning font-bold bg-bento-warning/5 border border-bento-warning/15 px-2 py-0.5 rounded-md">⏳ {daysRemaining} days remaining</span>
                            ) : (
                              <span className="text-slate-300 bg-bento-bg/60 border border-bento-border/40 px-2 py-0.5 rounded-md">{daysRemaining} days left</span>
                            )}
                          </div>

                          {/* Quick Interactive Status Toggle + Action suite */}
                          <div className="flex items-center gap-2">
                            {/* Toggle select */}
                            <select
                              value={task.status}
                              onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as Task["status"])}
                              className="bg-bento-bg border border-bento-border hover:border-bento-accent/50 focus:border-bento-accent rounded-lg px-2 py-1 font-mono text-[10px] text-bento-accent focus:outline-none cursor-pointer"
                            >
                              <option value="todo">TODO / STAGED</option>
                              <option value="in_progress">IN PROGRESS</option>
                              <option value="completed">COMPLETED</option>
                              <option value="overdue">OVERDUE</option>
                            </select>

                            {/* Edit & Delete Actions */}
                            <div className="flex items-center gap-1 ml-1.5 border-l border-bento-border/30 pl-1.5">
                              <button
                                onClick={() => onSelectEditTask(task)}
                                className="p-1 hover:bg-bento-bg text-slate-400 hover:text-bento-accent rounded transition-colors cursor-pointer"
                                title="Edit Operational Spec"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onDeleteTask(task.id)}
                                className="p-1 hover:bg-rose-950/20 text-slate-400 hover:text-rose-400 rounded transition-colors cursor-pointer"
                                title="Deallocate Task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
