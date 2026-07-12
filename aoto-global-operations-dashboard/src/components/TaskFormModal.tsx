import React, { useState, useEffect } from "react";
import { Task, TeamMember } from "../types";
import { X, Calendar, User, AlignLeft, Shield, AlertTriangle, CheckSquare } from "lucide-react";
import { motion } from "motion/react";

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (taskData: {
    title: string;
    description: string;
    assignee_id: number | null;
    priority: Task["priority"];
    status: Task["status"];
    deadline: string;
    category: string;
  }) => Promise<void>;
  teamMembers: TeamMember[];
  editingTask: Task | null;
}

export default function TaskFormModal({
  isOpen,
  onClose,
  onSubmit,
  teamMembers,
  editingTask,
}: TaskFormModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [status, setStatus] = useState<Task["status"]>("todo");
  const [deadline, setDeadline] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync state with editingTask on load
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || "");
      setAssigneeId(editingTask.assignee_id ? editingTask.assignee_id.toString() : "");
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setDeadline(editingTask.deadline);
      setCategory(editingTask.category);
    } else {
      // Default reset
      setTitle("");
      setDescription("");
      setAssigneeId("");
      setPriority("medium");
      setStatus("todo");
      // Set tomorrow's date as default
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 3);
      setDeadline(tomorrow.toISOString().split("T")[0]);
      setCategory("Frontend");
    }
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        title,
        description,
        assignee_id: assigneeId ? parseInt(assigneeId) : null,
        priority,
        status,
        deadline,
        category,
      });
      onClose();
    } catch (err) {
      console.error("Submit task error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = ["Frontend", "Backend", "Design", "DevOps", "Management", "General"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bento-bg/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-bento-card border border-bento-border rounded-2xl overflow-hidden shadow-2xl shadow-black/40"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-bento-border/40 px-5 py-4 bg-bento-bg/40">
          <div className="flex items-center gap-2">
            <span className="text-bento-accent font-bold font-mono text-xs select-none">■</span>
            <h2 className="font-display font-bold text-slate-100 text-sm tracking-wide uppercase">
              {editingTask ? "EDIT_TASK_SPECIFICATION" : "ALLOCATE_NEW_TASK"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-bento-accent transition-colors p-1 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Task Title */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
              Task Title / Operation Identifier *
            </label>
            <div className="relative">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Optimize Global Edge APIs"
                required
                className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-200 transition-colors placeholder-slate-700 font-sans"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
              Operational Specification / description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide dense requirements or handover specifications..."
              rows={3}
              className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg p-3 text-xs text-slate-200 transition-colors placeholder-slate-700 resize-none font-sans"
            />
          </div>

          {/* Group 1: Assignee and Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                Assignee Operative Node
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-300 font-sans cursor-pointer"
              >
                <option value="">-- Unassigned (Pool Status) --</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role.split(" ").slice(-2).join(" ")})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                Mission Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-300 font-sans cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Group 2: Priority, Status, Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                Priority Index
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Task["priority"])}
                className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-300 font-sans cursor-pointer"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High SLA Impact</option>
              </select>
            </div>

            {editingTask ? (
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                  Operation Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Task["status"])}
                  className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-300 font-sans cursor-pointer"
                >
                  <option value="todo">To-Do / Staged</option>
                  <option value="in_progress">Active / In Progress</option>
                  <option value="completed">Completed Archive</option>
                  <option value="overdue">Overdue Warning</option>
                </select>
              </div>
            ) : (
              <div className="opacity-40">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                  Operation Status
                </label>
                <div className="w-full bg-bento-bg border border-bento-border rounded-lg px-3 py-2 text-xs text-slate-500 font-mono select-none">
                  STAGED [TODO]
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                SLA Deadline *
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
                className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono cursor-pointer"
              />
            </div>
          </div>

          {/* Form Actions Footer */}
          <div className="border-t border-bento-border/40 pt-4 flex items-center justify-end gap-3 bg-bento-bg/10 -mx-5 -mb-5 p-5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-bento-bg border border-bento-border hover:border-bento-accent/30 rounded-lg text-xs text-slate-400 font-mono transition-colors cursor-pointer"
            >
              CANCEL_OPS
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="bg-bento-accent hover:bg-bento-accent/80 text-bento-bg font-mono text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1"
            >
              {isSubmitting ? (
                <span>SAVING_DATA...</span>
              ) : (
                <span>{editingTask ? "APPLY_CHANGES" : "DEPLOY_TASK"}</span>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
