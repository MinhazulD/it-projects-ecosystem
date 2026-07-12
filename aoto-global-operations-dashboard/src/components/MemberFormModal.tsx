import React, { useState } from "react";
import { X, Globe, User, Briefcase, Mail } from "lucide-react";
import { motion } from "motion/react";

interface MemberFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (memberData: {
    name: string;
    email: string;
    role: string;
    timezone: string;
    avatar_color: string;
  }) => Promise<void>;
}

export default function MemberFormModal({ isOpen, onClose, onSubmit }: MemberFormModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [timezone, setTimezone] = useState("Europe/London (UTC+1)");
  const [avatarColor, setAvatarColor] = useState("from-cyan-500 to-blue-500");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !role.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        name,
        email,
        role,
        timezone,
        avatar_color: avatarColor,
      });
      // Clear values on success
      setName("");
      setEmail("");
      setRole("");
      setTimezone("Europe/London (UTC+1)");
      setAvatarColor("from-cyan-500 to-blue-500");
      onClose();
    } catch (err) {
      console.error("Submit member error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const timezones = [
    { label: "London (UTC+1 / BST)", value: "Europe/London (UTC+1)" },
    { label: "New York (UTC-4 / EDT)", value: "America/New_York (UTC-4)" },
    { label: "Singapore (UTC+8 / SGT)", value: "Asia/Singapore (UTC+8)" },
    { label: "Seoul / Tokyo (UTC+9 / KST)", value: "Asia/Seoul (UTC+9)" },
    { label: "São Paulo (UTC-3 / BRT)", value: "America/Sao_Paulo (UTC-3)" },
    { label: "San Francisco (UTC-7 / PDT)", value: "America/Los_Angeles (UTC-7)" },
    { label: "Sydney (UTC+10 / AEST)", value: "Australia/Sydney (UTC+10)" },
    { label: "Bangalore (UTC+5.5 / IST)", value: "Asia/Kolkata (UTC+5.5)" },
  ];

  const colors = [
    { name: "Cyan Teal", value: "from-cyan-500 to-blue-500" },
    { name: "Neon Emerald", value: "from-teal-400 to-emerald-500" },
    { name: "Vapor Purple", value: "from-purple-500 to-indigo-600" },
    { name: "Amber Orange", value: "from-amber-400 to-orange-500" },
    { name: "Cosmic Rose", value: "from-pink-500 to-rose-500" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bento-bg/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-bento-card border border-bento-border rounded-2xl overflow-hidden shadow-2xl shadow-black/40"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-bento-border/40 px-5 py-4 bg-bento-bg/40">
          <div className="flex items-center gap-2">
            <span className="text-bento-accent font-bold font-mono text-xs select-none">■</span>
            <h2 className="font-display font-bold text-slate-100 text-sm tracking-wide uppercase">
              ONBOARD_REMOTE_OPERATIVE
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
          {/* Operative Name */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
              Full Name *
            </label>
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jane Doe"
                required
                className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-200 transition-colors placeholder-slate-700 font-sans"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
              Email Node Address *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@aoto.global"
              required
              className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-200 transition-colors placeholder-slate-700 font-sans"
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
              Operative Role *
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Senior Security Specialist"
              required
              className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-200 transition-colors placeholder-slate-700 font-sans"
            />
          </div>

          {/* Timezone Zone */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
              Primary Regional Timezone *
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full bg-bento-bg border border-bento-border focus:border-bento-accent focus:outline-none hover:border-bento-accent/30 rounded-lg px-3 py-2 text-xs text-slate-300 font-sans cursor-pointer"
            >
              {timezones.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>

          {/* Avatar Color */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2">
              Grid Beacon Accent / Color Gradient
            </label>
            <div className="flex gap-2">
              {colors.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setAvatarColor(color.value)}
                  className={`w-7 h-7 rounded-full bg-gradient-to-br ${
                    color.value
                  } relative transition-all duration-200 hover:scale-110 flex items-center justify-center cursor-pointer border ${
                    avatarColor === color.value
                      ? "border-bento-accent ring-2 ring-bento-bg scale-105"
                      : "border-bento-border"
                  }`}
                  title={color.name}
                >
                  {avatarColor === color.value && (
                    <span className="w-1.5 h-1.5 bg-white rounded-full" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="border-t border-bento-border/40 pt-4 flex items-center justify-end gap-3 bg-bento-bg/10 -mx-5 -mb-5 p-5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-bento-bg border border-bento-border hover:border-bento-accent/30 rounded-lg text-xs text-slate-400 font-mono transition-colors cursor-pointer"
            >
              ABORT_ONBOARDING
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim() || !email.trim() || !role.trim()}
              className="bg-bento-accent hover:bg-bento-accent/80 text-bento-bg font-mono text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1"
            >
              {isSubmitting ? (
                <span>ONBOARDING...</span>
              ) : (
                <span>PROCEED_ONBOARD</span>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
