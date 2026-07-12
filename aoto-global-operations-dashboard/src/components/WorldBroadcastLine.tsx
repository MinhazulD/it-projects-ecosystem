import React, { useState } from "react";
import { Broadcast, TeamMember } from "../types";
import { Send, Globe, MessageSquare, Lightbulb, Database, Sparkles, User } from "lucide-react";
import { motion } from "motion/react";

interface WorldBroadcastLineProps {
  broadcasts: Broadcast[];
  teamMembers: TeamMember[];
  onAddBroadcast: (broadcast: {
    author_name: string;
    author_role: string;
    content: string;
    category: string;
  }) => Promise<void>;
  isSubmitting: boolean;
}

export default function WorldBroadcastLine({
  broadcasts,
  teamMembers,
  onAddBroadcast,
  isSubmitting,
}: WorldBroadcastLineProps) {
  const [authorId, setAuthorId] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Idea");

  // Custom author logic for custom guest if needed
  const [customAuthor, setCustomAuthor] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [useCustomAuthor, setUseCustomAuthor] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (useCustomAuthor) {
      if (!customAuthor.trim() || !content.trim()) return;
      await onAddBroadcast({
        author_name: customAuthor,
        author_role: customRole || "Operative",
        content,
        category,
      });
    } else {
      const selectedMember = teamMembers.find((m) => m.id === parseInt(authorId));
      if (!selectedMember || !content.trim()) return;
      await onAddBroadcast({
        author_name: selectedMember.name,
        author_role: selectedMember.role,
        content,
        category,
      });
    }

    setContent("");
    // Keep author selected for consecutive messages
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "Announcement":
        return <Globe className="w-3.5 h-3.5 text-bento-accent" />;
      case "Technical":
        return <Database className="w-3.5 h-3.5 text-purple-400" />;
      case "Idea":
        return <Lightbulb className="w-3.5 h-3.5 text-bento-warning" />;
      default:
        return <MessageSquare className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const getCategoryBadgeClass = (cat: string) => {
    switch (cat) {
      case "Announcement":
        return "bg-bento-accent/10 text-bento-accent border-bento-accent/20";
      case "Technical":
        return "bg-purple-950/20 text-purple-400 border-purple-800/20";
      case "Idea":
        return "bg-bento-warning/10 text-bento-warning border-bento-warning/20";
      default:
        return "bg-bento-bg text-slate-400 border-bento-border";
    }
  };

  return (
    <div className="bg-bento-card border border-bento-border hover:border-bento-accent/25 rounded-2xl p-5 flex flex-col h-full shadow-xl transition-all duration-300">
      {/* Title */}
      <div className="flex items-center gap-2 border-b border-bento-border/40 pb-3 mb-4">
        <span className="text-bento-accent font-bold text-xs select-none">■</span>
        <h2 className="font-display font-bold text-slate-100 tracking-wide text-sm flex items-center gap-1.5 uppercase">
          WORLD_BROADCAST_LINE
        </h2>
        <span className="text-[10px] text-slate-400 font-mono ml-auto hidden sm:inline">
          GLOBAL COMMUNICATION NET
        </span>
      </div>

      {/* Broadcast Stream */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 max-h-[350px] min-h-[220px] scrollbar-thin">
        {broadcasts.length === 0 ? (
          <div className="text-slate-500 italic text-center py-10 text-xs font-mono">
            No broadcast signals received on global line.
          </div>
        ) : (
          broadcasts.map((bc, index) => (
            <motion.div
              key={bc.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(index * 0.05, 0.25) }}
              className="bg-bento-bg/40 border border-bento-border/50 rounded-xl p-3.5 font-sans text-xs relative group hover:border-bento-accent/30 transition-all duration-200"
            >
              {/* Category Tag */}
              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                <span
                  className={`text-[9px] font-mono px-2 py-0.5 rounded-md border ${getCategoryBadgeClass(
                    bc.category
                  )} flex items-center gap-1 font-medium`}
                >
                  {getCategoryIcon(bc.category)}
                  {bc.category.toUpperCase()}
                </span>
              </div>

              {/* Author info */}
              <div className="flex items-center gap-2 mb-1.5">
                <div className="font-mono text-bento-accent font-medium hover:underline text-[11px] cursor-pointer flex items-center gap-1">
                  &lt;@{bc.author_name}&gt;
                </div>
                <div className="text-[9px] text-slate-400 font-mono">
                  {bc.author_role}
                </div>
              </div>

              {/* Message Content */}
              <p className="text-slate-300 leading-relaxed text-[11.5px] pr-20 break-words">
                {bc.content}
              </p>

              {/* Footer Timestamp */}
              <div className="mt-2 text-[9px] text-slate-500 font-mono">
                {new Date(bc.timestamp).toLocaleString()}
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Broadcast Submission Form */}
      <form onSubmit={handleSubmit} className="border-t border-bento-border/40 pt-4 mt-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
          {/* Author Selector */}
          <div>
            {!useCustomAuthor ? (
              <select
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                required
                className="w-full bg-bento-bg border border-bento-border hover:border-bento-accent/40 rounded-lg px-2.5 py-1.5 font-mono text-xs text-slate-300 focus:outline-none focus:border-bento-accent"
              >
                <option value="">-- Choose Node Operative --</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={customAuthor}
                  onChange={(e) => setCustomAuthor(e.target.value)}
                  required
                  className="w-1/2 bg-bento-bg border border-bento-border rounded-lg px-2.5 py-1.5 font-mono text-xs text-slate-300 focus:outline-none focus:border-bento-accent"
                />
                <input
                  type="text"
                  placeholder="Your Role"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className="w-1/2 bg-bento-bg border border-bento-border rounded-lg px-2.5 py-1.5 font-mono text-xs text-slate-300 focus:outline-none focus:border-bento-accent"
                />
              </div>
            )}
          </div>

          {/* Category Selector */}
          <div className="flex items-center gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex-1 bg-bento-bg border border-bento-border hover:border-bento-accent/40 rounded-lg px-2.5 py-1.5 font-mono text-xs text-slate-300 focus:outline-none focus:border-bento-accent"
            >
              <option value="Idea">💡 Idea / Innovation</option>
              <option value="Announcement">📢 Global Update</option>
              <option value="Technical">⚙️ Technical Spec</option>
            </select>

            <button
              type="button"
              onClick={() => setUseCustomAuthor(!useCustomAuthor)}
              className="px-2.5 py-1.5 bg-bento-bg text-bento-accent border border-bento-border hover:border-bento-accent/30 rounded-lg text-[9px] font-mono whitespace-nowrap transition-colors cursor-pointer"
            >
              {useCustomAuthor ? "Use List" : "Set Custom"}
            </button>
          </div>
        </div>

        {/* Message Input & Send */}
        <div className="relative">
          <textarea
            placeholder="Share thoughts or project ideas globally with the team..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={2}
            className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/40 rounded-xl p-2.5 text-xs text-slate-200 placeholder-slate-600 resize-none font-sans"
          />
          <button
            type="submit"
            disabled={isSubmitting || (!authorId && !useCustomAuthor) || !content.trim()}
            className="absolute bottom-2.5 right-2.5 bg-bento-accent hover:bg-bento-accent/80 disabled:bg-bento-bg disabled:text-slate-600 text-bento-bg p-2 rounded-xl transition-all cursor-pointer shadow-md"
          >
            <Send className="w-3.5 h-3.5 font-bold" />
          </button>
        </div>
      </form>
    </div>
  );
}
