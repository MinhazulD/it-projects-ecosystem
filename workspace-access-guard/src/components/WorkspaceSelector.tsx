/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { TenantSimulation } from "../types";
import { Building2, ShieldCheck, Fingerprint, Layers } from "lucide-react";

interface WorkspaceSelectorProps {
  currentTenant: TenantSimulation | null;
  allTenants: TenantSimulation[];
  onTenantSwitch: (tenantId: string) => void;
  isLoading: boolean;
}

export default function WorkspaceSelector({
  currentTenant,
  allTenants,
  onTenantSwitch,
  isLoading,
}: WorkspaceSelectorProps) {
  if (!currentTenant) return null;

  return (
    <div id="workspace-selector-card" className="bg-[#121215] rounded-xl border border-[#1F1F23] p-5 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 bg-[#1F1F23] text-amber-500 rounded-lg shrink-0 mt-0.5">
            <Building2 className="h-6 w-6" id="tenant-icon" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight" id="current-tenant-name">
                {currentTenant.name}
              </h2>
              <span className="px-2 py-0.5 text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full" id="tenant-industry">
                {currentTenant.industry}
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-0.5" id="tenant-domain-desc">
              Connected Domain: <code className="text-amber-500 font-mono text-xs bg-[#1F1F23] px-1.5 py-0.5 rounded border border-[#2D2D33]/40">{currentTenant.domain}</code>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-6 bg-[#1A1A1E] px-4 py-2 rounded-lg border border-[#1F1F23] text-xs text-gray-400">
            <div className="text-center">
              <span className="block text-xs font-mono font-bold text-white" id="stat-employee-count">
                {currentTenant.employeeCount}
              </span>
              <span className="text-gray-500">GSuite Users</span>
            </div>
            <div className="h-6 w-px bg-[#1F1F23]"></div>
            <div className="text-center">
              <span className="block text-xs font-mono font-bold text-emerald-400 flex items-center gap-1 shrink-0" id="stat-compliance">
                <ShieldCheck className="h-3.5 w-3.5" />
                {currentTenant.complianceLevel.split(" & ")[0]}
              </span>
              <span className="text-gray-500">Target Spec</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="tenant-switch-select" className="text-xs font-semibold text-gray-400 hidden sm:inline">
              Active Environment:
            </label>
            <select
              id="tenant-switch-select"
              value={currentTenant.id}
              disabled={isLoading}
              onChange={(e) => onTenantSwitch(e.target.value)}
              className="text-xs font-medium bg-[#1F1F23] text-gray-200 border border-[#2D2D33] rounded-lg p-2 focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none shadow-sm cursor-pointer disabled:opacity-60"
            >
              {allTenants.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#121215] text-gray-200">
                  {t.name} ({t.complianceLevel})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#1F1F23] flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-500">
        <span className="flex items-center gap-1.5" id="bullet-read-only">
          <Fingerprint className="h-3.5 w-3.5 text-emerald-500" />
          Read-Only Audit Credentials Mode
        </span>
        <span className="flex items-center gap-1.5" id="bullet-real-time">
          <Layers className="h-3.5 w-3.5 text-amber-500" />
          Active Event Stream Listening (Admin SDK Reports API)
        </span>
      </div>
    </div>
  );
}
