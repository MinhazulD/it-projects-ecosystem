/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { OAuthApp } from "../types";
import { 
  AppWindow, 
  ShieldAlert, 
  Trash2, 
  Calendar, 
  AlertCircle, 
  User, 
  Check, 
  LockKeyhole
} from "lucide-react";

interface OAuthAppsProps {
  apps: OAuthApp[];
  onRevokeApp: (appId: string) => Promise<void>;
}

export default function OAuthApps({ apps, onRevokeApp }: OAuthAppsProps) {
  return (
    <div className="bg-[#121215] rounded-xl border border-[#1F1F23] shadow-sm" id="oauth-apps-section">
      <div className="p-5 border-b border-[#1F1F23] flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2" id="oauth-title">
            <AppWindow className="h-5 w-5 text-amber-500" />
            OAuth &amp; Third-Party Integrations
          </h3>
          <p className="text-xs text-gray-400 mt-1" id="oauth-desc">
            Monitor browser extensions and APIs accessing your Google Workspace. Revoke anomalous or high-risk permissions instantly.
          </p>
        </div>
      </div>

      <div className="p-5 divide-y divide-[#1F1F23]">
        {apps.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-6 italic">
            Zero third-party integrations connected with active workspace scopes.
          </p>
        ) : (
          apps.map((app) => {
            const isHigh = app.riskLevel === "HIGH";
            const isRevoked = app.status === "REVOKED";

            return (
              <div key={app.id} className={`py-5 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-start gap-6 justify-between transition ${
                isRevoked ? "opacity-50" : ""
              }`}>
                
                {/* Visual Metadata & App summary */}
                <div className="max-w-md">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 text-xl font-bold bg-[#1F1F23] rounded-lg flex items-center justify-center border border-[#2D2D33] shadow-sm shrink-0 text-white">
                      {app.logo}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm">{app.name}</span>
                        {isRevoked ? (
                          <span className="text-[9px] font-bold uppercase bg-[#1F1F23] text-gray-500 px-2 py-0.5 rounded border border-[#2D2D33]">
                            REVOKED GLOBALLY
                          </span>
                        ) : app.status === "UNDER_REVIEW" ? (
                          <span className="text-[9px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded animate-pulse">
                            UNDER COMPLIANCE REVIEW
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                            ACTIVE &amp; APPROVED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1 italic">
                        "{app.description}"
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 text-gray-500 text-xs font-sans">
                    <span className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-gray-500" />
                      Authorized by: <code className="text-amber-500 bg-[#1F1F23] px-1.5 py-0.5 rounded border border-[#2D2D33]/30 font-mono">{app.authorizedBy}</code>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <LockKeyhole className="h-3.5 w-3.5 text-gray-500" />
                      Clients connected: <strong className="text-gray-300 font-bold">{app.authorizedUsersCount} accounts</strong>
                    </span>
                  </div>
                </div>

                {/* Scopes grid */}
                <div className="flex-1 max-w-xl w-full">
                  <span className="text-[10px] uppercase font-bold text-gray-500 block mb-2 tracking-widest font-sans">Granted permission scopes</span>
                  {isRevoked ? (
                    <div className="p-3 bg-[#161619] text-gray-500 rounded-lg border border-dashed border-[#2D2D33] text-xs text-center italic">
                      Scope permissions disabled. This application can no longer retrieve GSuite endpoint details.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {app.scopes.map((scopeItem) => {
                        const scoreRisk = scopeItem.riskLevel === "HIGH";
                        const isMed = scopeItem.riskLevel === "MEDIUM";
                        return (
                          <div 
                            key={scopeItem.scope} 
                            className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 ${
                              scoreRisk ? "bg-rose-500/5 border-rose-500/10 text-rose-300" : isMed ? "bg-amber-500/5 border-amber-500/10 text-amber-300" : "bg-[#1C1C21] border-[#2D2D33] text-gray-400"
                            }`}
                          >
                            <AlertCircle className={`h-4 w-4 shrink-0 mt-0.5 ${scoreRisk ? "text-rose-500" : isMed ? "text-amber-500" : "text-gray-550"}`} />
                            <div>
                              <code className="block font-mono text-[10px] break-all mb-0.5 select-all text-white">{scopeItem.scope}</code>
                              <span className="text-xs opacity-90 leading-relaxed">{scopeItem.description}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Risk Gauge and revoke Button */}
                <div className="flex flex-col items-end gap-3 justify-center text-xs shrink-0 self-center">
                  {!isRevoked && (
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-gray-500 block tracking-wide">Scope Risk Score</span>
                      <span className={`text-xl font-extrabold font-mono block ${isHigh ? "text-rose-500 animate-pulse" : "text-amber-500"}`}>
                        {app.riskScore}/100
                      </span>
                    </div>
                  )}

                  {!isRevoked ? (
                    <button
                      onClick={async () => {
                        if (window.confirm(`Formally revoke all GSuite access clearances for ${app.name}? This operation terminates existing OAuth credentials for all internal employees immediately.`)) {
                          await onRevokeApp(app.id);
                        }
                      }}
                      className="px-3 py-2 bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 hover:text-rose-300 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" /> Revoke Grant
                    </button>
                  ) : (
                    <span className="text-gray-400 font-bold flex items-center gap-1.5 bg-[#1C1C21] border border-[#2D2D33] px-3 py-2 rounded-lg text-xs">
                      <Check className="h-4 w-4 text-emerald-400" /> Fully Blocked
                    </span>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
