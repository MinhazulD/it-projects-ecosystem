import React, { useState } from "react";
import { Sparkles, BrainCircuit, RefreshCw, Cpu, CheckCircle2, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

interface SmartAIPanelProps {
  onTriggerAnalysis: () => Promise<string>;
}

export default function SmartAIPanel({ onTriggerAnalysis }: SmartAIPanelProps) {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestAnalysis = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const responseText = await onTriggerAnalysis();
      setAnalysis(responseText);
    } catch (err: any) {
      setError("AI core handshake timeout. Please check your network connection.");
    } finally {
      setIsLoading(false);
    }
  };

  // Basic customized Markdown rendering for clean layout
  const renderBriefing = (text: string) => {
    return text.split("\n").map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={index} className="h-2" />;

      // Header H3
      if (trimmed.startsWith("###")) {
        return (
          <h4 key={index} className="font-display font-bold text-bento-accent text-xs tracking-wider uppercase mt-4 mb-2 flex items-center gap-1.5 border-b border-bento-border/40 pb-1">
            <BrainCircuit className="w-4 h-4 text-bento-accent" />
            {trimmed.replace("###", "").trim()}
          </h4>
        );
      }

      // Header H2 / H1
      if (trimmed.startsWith("##") || trimmed.startsWith("#")) {
        return (
          <h3 key={index} className="font-display font-bold text-slate-100 text-sm tracking-wider uppercase mt-5 mb-2.5 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-bento-accent" />
            {trimmed.replace(/^#+\s*/, "").trim()}
          </h3>
        );
      }

      // Bullet points
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        const itemContent = trimmed.replace(/^[-*]\s*/, "");
        // Bold parsing inside bullet point
        const boldParts = itemContent.split("**");
        return (
          <li key={index} className="ml-4 list-disc text-slate-300 text-xs leading-relaxed py-0.5 font-sans">
            {boldParts.map((part, i) => (i % 2 === 1 ? <strong key={i} className="text-bento-accent font-bold">{part}</strong> : part))}
          </li>
        );
      }

      // Bold parts in standard lines
      const boldParts = trimmed.split("**");
      return (
        <p key={index} className="text-slate-300 text-xs leading-relaxed font-sans py-1">
          {boldParts.map((part, i) => (i % 2 === 1 ? <strong key={i} className="text-bento-accent font-bold">{part}</strong> : part))}
        </p>
      );
    });
  };

  return (
    <div className="bg-bento-card border border-bento-border hover:border-bento-accent/25 rounded-2xl p-5 shadow-xl flex flex-col h-full transition-all duration-300">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-bento-border/40 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-bento-accent animate-pulse" />
          <h2 className="font-display font-bold text-slate-100 tracking-wide text-sm uppercase flex items-center gap-2">
            AOTO_AI OPERATIONS BRIEFING
          </h2>
        </div>
        <span className="text-[9px] font-mono text-bento-accent bg-bento-accent/10 border border-bento-accent/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
          GEMINI_CO-PILOT
        </span>
      </div>

      {/* Main content body */}
      <div className="flex-1 flex flex-col justify-between">
        {!analysis && !isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-10 h-10 rounded-full bg-bento-accent/10 border border-bento-accent/20 flex items-center justify-center text-bento-accent">
              <BrainCircuit className="w-5 h-5 animate-pulse" />
            </div>
            <div className="space-y-1.5 max-w-sm">
              <h3 className="font-display font-bold text-slate-200 text-xs uppercase">
                CO-PILOT INTEL RETRIEVAL STANDBY
              </h3>
              <p className="text-slate-400 font-sans text-xs leading-relaxed">
                Unlock real-time timeline auditing, workload balancing insights, and timezone-optimized cooperative action recommendations with one-click.
              </p>
            </div>
            <button
              onClick={handleRequestAnalysis}
              className="bg-bento-accent hover:bg-bento-accent/80 text-bento-bg font-mono text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-2"
            >
              <Cpu className="w-4 h-4" />
              <span>&gt;_ RETRIEVE_BRIEFING</span>
            </button>
          </div>
        ) : isLoading ? (
          <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
            {/* Cyber retro processing loading spinner */}
            <div className="relative flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border border-bento-border flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-bento-accent animate-spin" />
              </div>
              <span className="absolute w-14 h-14 rounded-full border border-dashed border-bento-accent/30 animate-pulse" />
            </div>
            <div className="space-y-1">
              <span className="font-mono text-[10px] text-bento-accent tracking-wider uppercase cursor-pulse">
                &gt; HANDSHAKING CO-PILOT INTEL CORES...
              </span>
              <p className="font-mono text-[9px] text-slate-500">
                AUDITING DEADLINE VECTORS &amp; TEAM MATRIX STORES
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full justify-between">
            {/* Analysis Briefing Display screen */}
            <div className="bg-bento-bg/40 border border-bento-border/50 rounded-xl p-4 overflow-y-auto max-h-[380px] min-h-[180px] scrollbar-thin">
              <div className="font-mono text-[10px] text-slate-500 border-b border-bento-border/30 pb-2 mb-3 flex items-center justify-between">
                <span>SECURE CO-PILOT DECODE (SSL_v3)</span>
                <span>STATUS: STABLE</span>
              </div>
              <div className="space-y-1 scrollbar-thin">
                {analysis && renderBriefing(analysis)}
              </div>
            </div>

            {/* Recalculate panel footer */}
            <div className="mt-4 pt-3 border-t border-bento-border/30 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-bento-success" />
                <span className="font-mono text-[9px] text-slate-500">
                  Data state synchronized with SQLite local storage
                </span>
              </div>
              <button
                onClick={handleRequestAnalysis}
                className="bg-bento-bg/80 border border-bento-border hover:border-bento-accent/50 hover:bg-bento-bg text-bento-accent font-mono text-[10.5px] font-bold px-3.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>RE-DECODE INTEL</span>
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-3 bg-rose-950/20 border border-rose-900/30 text-rose-400 p-2.5 rounded-xl font-mono text-[10px] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 animate-bounce" />
            <span>ERROR: {error}</span>
          </div>
        )}
      </div>
    </div>
  );
}
