import React, { useState } from "react";
import { SystemLog } from "../types";
import { Terminal, Activity, RefreshCw, Server, Cpu, Layers } from "lucide-react";
import { motion } from "motion/react";

interface SystemTermLogProps {
  logs: SystemLog[];
  onRefresh: () => void;
  isLoading: boolean;
}

export default function SystemTermLog({ logs, onRefresh, isLoading }: SystemTermLogProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredLogs = logs.filter((log) =>
    log.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-bento-card border border-bento-border hover:border-bento-accent/25 rounded-2xl p-5 font-mono text-xs text-slate-300 shadow-xl transition-all duration-300">
      {/* Terminal Header */}
      <div className="flex items-center justify-between border-b border-bento-border/40 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-bento-accent animate-pulse" />
          <span className="font-bold text-bento-accent uppercase tracking-wider text-[11px]">
            &gt;_ A.O.T.O. SYSTEM_TERM_LOG
          </span>
          <span className="bg-bento-accent/10 text-bento-accent px-1.5 py-0.5 rounded-md text-[9px] font-bold border border-bento-accent/20">
            SECURE_NODE_01
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="text-slate-400 hover:text-bento-accent transition-colors cursor-pointer"
            title="Reload System Logs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-bento-accent" : ""}`} />
          </button>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-bento-success animate-ping" />
            <span className="text-[10px] text-bento-success font-bold tracking-widest uppercase">
              ONLINE
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Diagnostic Metadata Rail (matches both images) */}
        <div className="lg:col-span-1 bg-bento-bg/40 border border-bento-border/50 rounded-xl p-3.5 space-y-2 text-[10px] text-slate-400">
          <div className="text-bento-accent/80 font-bold border-b border-bento-border/30 pb-1.5 mb-1.5 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-bento-accent" />
            <span>DIAG_METRICS</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">ENGINE_DB:</span>
            <span className="text-bento-warning font-bold">SQLITE_V3</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">HOST_INGRESS:</span>
            <span className="text-bento-accent">PORT_3000</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">PROTO_BIND:</span>
            <span className="text-slate-300">AOTO-T1</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">CACHE_MOCK:</span>
            <span className="text-slate-300">FALSE</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">SANDBOX_LOCK:</span>
            <span className="text-bento-success font-bold">VERIFIED</span>
          </div>

          <div className="pt-2 mt-2 border-t border-bento-border/30 space-y-1">
            <div className="text-bento-accent/60 font-bold mb-1 flex items-center gap-1">
              <Server className="w-3 h-3 text-bento-accent" />
              <span>STAGING_STORES</span>
            </div>
            <div className="flex items-center gap-1 text-[9px] text-slate-500">
              <Cpu className="w-2.5 h-2.5" />
              <span>local_database.db</span>
            </div>
            <div className="flex items-center gap-1 text-[9px] text-slate-500">
              <Layers className="w-2.5 h-2.5" />
              <span>tasks_allocation_matrix</span>
            </div>
          </div>
        </div>

        {/* Live Terminal Log Stream */}
        <div className="lg:col-span-3 flex flex-col">
          <div className="mb-2">
            <input
              type="text"
              placeholder="Search operative term logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-bento-bg border border-bento-border hover:border-bento-accent/40 focus:border-bento-accent focus:outline-none rounded-lg px-2.5 py-1.5 text-xs text-bento-accent placeholder-slate-600 transition-colors font-mono"
            />
          </div>

          <div className="bg-bento-bg/40 border border-bento-border/50 rounded-xl p-3 h-[145px] overflow-y-auto font-mono text-[10px] space-y-1.5 scrollbar-thin">
            {filteredLogs.length === 0 ? (
              <div className="text-slate-600 italic">No log entries found matching filter query.</div>
            ) : (
              filteredLogs.map((log, index) => {
                const isSystem = log.message.startsWith("SYS_INIT") || log.message.startsWith("SYS_TASKS") || log.message.startsWith("SYS_BROADCAST");
                const isAlloc = log.message.includes("SYS_TASK_ALLOCATED") || log.message.includes("SYS_TEAM");
                const isUpdate = log.message.includes("SYS_TASK_UPDATED") || log.message.includes("SYS_TASK_REMOVED");

                let textClass = "text-slate-400";
                if (isSystem) textClass = "text-bento-success";
                else if (isAlloc) textClass = "text-bento-accent";
                else if (isUpdate) textClass = "text-bento-warning";

                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.15, delay: Math.min(index * 0.02, 0.2) }}
                    className="flex items-start gap-1.5 py-0.5 border-b border-bento-border/20 hover:bg-bento-accent/10 transition-colors"
                  >
                    <span className="text-slate-500 select-none">
                      [{new Date(log.timestamp).toLocaleTimeString()}]
                    </span>
                    <span className={textClass}>{log.message}</span>
                  </motion.div>
                );
              })
            )}
            <div className="text-bento-accent/40 cursor-pulse text-[9px] pt-1">
              &gt; OPERATIVE STACK LIVE_STREAMS ACTIVE <span className="cursor-pulse">▋</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
