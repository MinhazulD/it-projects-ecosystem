/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { SecurityIncident, AuditLog } from "../types";
import { 
  ShieldAlert, 
  Check, 
  Search, 
  MapPin, 
  Calendar, 
  User, 
  Compass, 
  Flame,
  UserCheck, 
  Filter,
  RefreshCw,
  Terminal
} from "lucide-react";

interface AuditTrailProps {
  incidents: SecurityIncident[];
  auditLogs: AuditLog[];
  onResolveIncident: (incidentId: string) => Promise<void>;
  isLoading: boolean;
}

export default function AuditTrail({
  incidents,
  auditLogs,
  onResolveIncident,
  isLoading,
}: AuditTrailProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState<"ALL" | "LOGIN" | "GROUP_CHANGE" | "OAUTH_GRANT" | "ROLE_REASSIGN">("ALL");

  const activeIncidents = incidents.filter((i) => i.status === "ACTIVE");

  const filteredLogs = auditLogs.filter((log) => {
    // search matching
    const searchLow = searchTerm.toLowerCase();
    const matchSearch = 
      log.actor.toLowerCase().includes(searchLow) || 
      log.action.toLowerCase().includes(searchLow) || 
      log.details.toLowerCase().includes(searchLow);
    if (!matchSearch) return false;

    // category filtering
    if (activeCategory !== "ALL" && log.category !== activeCategory) return false;
    return true;
  });

  return (
    <div id="audit-logs-section" className="grid grid-cols-1 gap-6">
      
      {/* ⚠️ HIGH PRIORITY ACTIVE INCIDENTS LIST */}
      {activeIncidents.length > 0 && (
        <div id="active-incidents" className="bg-rose-500/5 border border-rose-500/15 rounded-xl p-5 shadow animate-pulse">
          <h4 className="text-xs font-bold text-rose-400 uppercase tracking-widest flex items-center gap-2 mb-3 font-sans">
            <Flame className="h-4 w-4 text-rose-500 shrink-0" />
            CRITICAL IDENTITY THREAT INCIDENTS ({activeIncidents.length})
          </h4>
          <div className="space-y-3">
            {activeIncidents.map((inc) => (
              <div key={inc.id} className="bg-[#121215] rounded-lg border border-rose-500/20 p-4 transition shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-lg shrink-0 mt-0.5">
                    <ShieldAlert className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white text-sm">{inc.title}</span>
                      <span className="px-2 py-0.5 text-[9px] font-extrabold bg-rose-500/10 text-rose-400 border border-rose-500/20 uppercase rounded">
                        {inc.severity}
                      </span>
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-[#1F1F23] text-gray-400 border border-[#2D2D33] font-mono rounded">
                        {inc.category}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">{inc.description}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-500 font-mono mt-2">
                      <span className="flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-gray-500" /> User: <span className="text-orange-400">{inc.targetUser}</span>
                      </span>
                      {inc.ipAddress && (
                        <span>IP: {inc.ipAddress}</span>
                      )}
                      {inc.location && (
                        <span className="flex items-center gap-0.5">
                          <MapPin className="h-3 my-0.5 text-amber-500" /> Coordinates: {inc.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={async () => {
                    if (window.confirm(`Mark "${inc.title}" as resolved? Admin audit records will register this triage.`)) {
                      await onResolveIncident(inc.id);
                    }
                  }}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-black rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow shrink-0 cursor-pointer"
                >
                  <Check className="h-4 w-4" /> Acknowledge &amp; Mitigate
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 📜 HISTORICAL AUDIT STREAM */}
      <div className="bg-[#121215] rounded-xl border border-[#1F1F23] p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1F1F23] pb-4 mb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Terminal className="h-5 w-5 text-amber-500" />
              Administrative Audit Logs &amp; Evidence Log
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Captured via GSuite Admin Reports API daemon. Retention guaranteed for 365+ days under SOC-2 guidelines.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-gray-500 hidden sm:inline" />
            <select
              value={activeCategory}
              id="select-category"
              onChange={(e) => setActiveCategory(e.target.value as any)}
              className="text-xs bg-[#1F1F23] border border-[#2D2D33] rounded-lg p-2 text-gray-200 outline-none cursor-pointer focus:ring-1 focus:ring-amber-500"
            >
              <option value="ALL" className="bg-[#121215]">All Categories</option>
              <option value="LOGIN" className="bg-[#121215]">Workspace Logins</option>
              <option value="GROUP_CHANGE" className="bg-[#121215]">Group Modifications</option>
              <option value="OAUTH_GRANT" className="bg-[#121215]">OAuth Grants</option>
              <option value="ROLE_REASSIGN" className="bg-[#121215]">Directory Operations</option>
            </select>

            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-500" />
              <input
                type="text"
                id="search-audit-log"
                placeholder="Search audit actors or actions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-[#1C1C21] text-gray-200 border border-[#2D2D33] rounded-lg text-xs outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 w-48 sm:w-64"
              />
            </div>
          </div>
        </div>

        {/* LOG GRID */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#161619] border-b border-[#1F1F23] text-gray-400 font-bold uppercase tracking-wider">
                <th className="p-3">Time / Coordinates</th>
                <th className="p-3">Audit Actor</th>
                <th className="p-3">Event / Operation</th>
                <th className="p-3">Metadata Info</th>
                <th className="p-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F23] font-sans text-gray-300">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500 italic">
                    No matching compliance logs logged on domain stream.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const dateStr = new Date(log.timestamp).toLocaleString("en-US", {
                    month: "short",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  });

                  return (
                    <tr 
                      key={log.id} 
                      className={`hover:bg-[#1C1C20]/45 transition ${
                        log.severe ? "bg-rose-500/5 text-rose-200" : ""
                      }`}
                    >
                      <td className="p-3 whitespace-nowrap">
                        <span className="block font-mono text-gray-300 font-bold">{dateStr}</span>
                        <span className="text-[10px] text-gray-500 flex items-center gap-0.5 mt-0.5">
                          <MapPin className="h-3 w-3 inline text-amber-500" />
                          {log.location}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white block max-w-[170px] truncate" title={log.actor}>
                            {log.actor.split("@")[0]}
                          </span>
                          <span className="text-[9px] text-gray-500 font-mono">@{log.actor.split("@")[1]}</span>
                        </div>
                        <span className="text-[10px] text-gray-500 block font-mono mt-0.5 webkit-font-smoothing-antialiased">IP: {log.ipAddress}</span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase inline-block ${
                          log.severe ? "bg-rose-500/10 text-rose-400 border border-rose-500/25" : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                        }`}>
                          {log.action}
                        </span>
                        <span className="block text-[10px] text-gray-500 mt-1 uppercase font-mono tracking-wider">{log.category}</span>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className="block font-mono text-[10px] text-gray-400">{log.os} / {log.browser}</span>
                        <span className="text-[9px] bg-[#1F1F23] border border-[#2D2D33]/40 text-gray-400 px-1.5 py-0.5 rounded font-mono mt-1 inline-block">ID: {log.id.slice(0, 8)}</span>
                      </td>
                      <td className="p-3 max-w-xs text-right break-words text-[11px] font-mono text-gray-400">
                        {log.details}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
