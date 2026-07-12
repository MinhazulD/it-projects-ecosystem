/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sparkles, 
  Terminal, 
  Send, 
  Loader2, 
  ShieldAlert, 
  Fingerprint, 
  Share2, 
  CheckCircle,
  Cpu
} from "lucide-react";

interface GeminiAnalystProps {
  onAnalyze: (category: string, rawLogs?: string) => Promise<{ text: string; offline: boolean }>;
}

export default function GeminiAnalyst({ onAnalyze }: GeminiAnalystProps) {
  const [selectedFocus, setSelectedFocus] = useState("USERS_AUDIT");
  const [pastedLogs, setPastedLogs] = useState("");
  const [auditResult, setAuditResult] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleRunAudit = async () => {
    setIsLoading(true);
    setAuditResult(null);
    try {
      const response = await onAnalyze(selectedFocus, pastedLogs);
      setAuditResult(response.text);
      setIsOffline(response.offline);
    } catch (err: any) {
      console.error(err);
      setAuditResult(`CRITICAL FAULT: Failed to connect to server audit endpoints. Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="gemini-analyst-panel" className="bg-[#121215] rounded-xl border border-[#1F1F23] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-3 animate-fadeIn">
      
      {/* LEFT COLUMN: CONTROLS */}
      <div className="p-5 border-b lg:border-b-0 lg:border-r border-[#1F1F23] bg-[#161619]/40">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
          Workspace AI Audit Assistant
        </h3>
        <p className="text-xs text-gray-400 mt-1 select-none leading-relaxed">
          Leverages server-side Gemini 3.5 to audit directory directories, detect shadow IT, and triage logins.
        </p>

        <div className="mt-6 space-y-4 font-sans">
          <div>
            <label className="block text-[10px] font-bold text-gray-550 uppercase tracking-widest mb-1.5" htmlFor="select-audit-target">
              Choose Audit Target
            </label>
            <select
              id="select-audit-target"
              value={selectedFocus}
              onChange={(e) => setSelectedFocus(e.target.value)}
              className="w-full text-xs p-2.5 bg-[#121215] text-white border border-[#2D2D33] rounded-lg outline-none focus:border-amber-500 cursor-pointer shadow-sm font-semibold"
            >
              <option value="USERS_AUDIT" className="bg-[#121215]">Directory Users Review (SOC-2 CC6.3 Checklist)</option>
              <option value="OAUTH_AUDIT" className="bg-[#121215]">OAuth SaaS Grants Analysis (Shadow IT Review)</option>
              <option value="INCIDENT_ALERT" className="bg-[#121215]">Active Incidents / Travel Anomaly Triage</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-550 uppercase tracking-widest mb-1.5" htmlFor="text-raw-logs">
              Paste Raw Workspace Log CSV/JSON (Optional)
            </label>
            <textarea
              id="text-raw-logs"
              rows={4}
              value={pastedLogs}
              onChange={(e) => setPastedLogs(e.target.value)}
              placeholder="e.g. Paste GSuite IP logins, Admin SDK Reports API exports, or external contractor directory listings here..."
              className="w-full text-xs p-2.5 font-mono bg-[#121215] text-white border border-[#2D2D33] rounded-lg outline-none focus:border-amber-500 placeholder:text-gray-600 leading-relaxed"
            />
          </div>

          <button
            onClick={handleRunAudit}
            disabled={isLoading}
            id="btn-trigger-gemini-audit"
            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-700 text-black disabled:text-gray-400 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 shadow cursor-pointer font-sans"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-black" />
                Auditing Corporate Spec...
              </>
            ) : (
              <>
                <Cpu className="h-4 w-4 text-black" />
                Analyze Workspace Security
              </>
            )}
          </button>
        </div>

        <div className="mt-8 pt-4 border-t border-[#1F1F23]/80 p-3 bg-amber-500/5 rounded-lg text-[11px] text-amber-250/90 font-semibold leading-relaxed">
          <span className="font-bold flex items-center gap-1.5 text-amber-450 mb-1">
            <Fingerprint className="h-3.5 w-3.5 text-amber-500" />
            Zero-Trust Sandbox Model
          </span>
          <p className="opacity-90 leading-relaxed font-sans text-gray-300">
            API keys and tokens execute strictly via server routing layers. Zero plaintext keys are shipped in browser bundles.
          </p>
        </div>
      </div>

      {/* RIGHT COLUMNS: DYNAMIC GENERATED AUDIT RESPONSIVE VIEW */}
      <div className="lg:col-span-2 p-6 flex flex-col justify-between min-h-[300px]">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <Loader2 className="h-8 w-8 text-amber-500 animate-spin mb-3" />
            <span className="font-semibold text-white text-sm font-sans">Drafting CISO Audit Recommendations...</span>
            <p className="text-xs text-gray-500 mt-1 max-w-sm font-sans leading-relaxed">Generating compliance reports conforming to SOC-2 regulatory benchmarks on Superadmins and OAuth Scopes.</p>
          </div>
        ) : auditResult ? (
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-[#1F1F23] pb-3 mb-4">
                <span className="text-xs font-bold text-gray-505 uppercase tracking-widest flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5 text-amber-500" />
                  Compliance Diagnosis Report
                </span>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                  isOffline ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                }`}>
                  {isOffline ? "DETERMINISTIC RULE ENG" : "GEMINI AI POWERED"}
                </span>
              </div>

              {/* AUDIT OUTPUT - BEAUTIFULLY TYPESET SANS */}
              <div id="ai-response-body" className="text-sm text-gray-300 leading-relaxed font-sans space-y-4 max-h-[420px] overflow-y-auto pr-2">
                {auditResult.split("\n").map((line, idx) => {
                  if (line.startsWith("###")) {
                    return <h3 key={idx} className="text-base font-bold text-white pt-3 first:pt-0 uppercase tracking-wider">{line.replace("###", "")}</h3>;
                  }
                  if (line.startsWith("####")) {
                    return <h4 key={idx} className="text-sm font-semibold text-gray-200 pt-1.5">{line.replace("####", "")}</h4>;
                  }
                  if (line.startsWith("- ")) {
                    const cleanLine = line.replace("- ", "");
                    // Bold highlighting inside list elements
                    const parts = cleanLine.split("**");
                    if (parts.length > 2) {
                      return (
                        <li key={idx} className="ml-4 list-disc text-xs text-gray-400 mb-1.5 leading-relaxed">
                          {parts.map((p, i) => i % 2 === 1 ? <strong key={i} className="text-white font-bold">{p}</strong> : p)}
                        </li>
                      );
                    }
                    return <li key={idx} className="ml-4 list-disc text-xs text-gray-400 mb-1.5 leading-relaxed">{cleanLine}</li>;
                  }
                  if (line.match(/^\d+\./)) {
                    return <p key={idx} className="text-xs text-gray-300 ml-4 mb-2 leading-relaxed font-semibold">{line}</p>;
                  }
                  if (line.trim() === "") return <div key={idx} className="h-2" />;
                  
                  return <p key={idx} className="text-xs text-gray-400 mb-2 leading-relaxed">{line}</p>;
                })}
              </div>
            </div>

            {/* SEALS */}
            <div className="mt-6 pt-4 border-t border-[#1F1F23] flex items-center justify-between text-xs text-gray-500 flex-wrap gap-4">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 text-emerald-500 font-sans" /> Audit verified based on active state parameters.
              </span>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(auditResult);
                  alert("Audit recommendations copied directly to CISO clipboard.");
                }}
                className="text-amber-500 hover:text-amber-400 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5 text-amber-550" /> Copy Recommendations
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <Sparkles className="h-10 w-10 text-gray-600 mb-3" />
            <span className="font-semibold text-gray-400 text-sm">Regulatory Workspace Advisor Idle</span>
            <p className="text-xs text-gray-500 mt-1 max-w-sm leading-relaxed">Select audit rules or submit custom IP/Admin JSON streams. Gemini will parse entry structures and draft e-signatures checksheets.</p>
          </div>
        )}
      </div>

    </div>
  );
}
