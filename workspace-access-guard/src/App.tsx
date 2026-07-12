/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  WorkspaceUser, 
  WorkspaceGroup, 
  OAuthApp, 
  SecurityIncident, 
  ComplianceReview, 
  AuditLog, 
  TenantSimulation,
  UserRole
} from "./types";

import WorkspaceSelector from "./components/WorkspaceSelector";
import UserGrid from "./components/UserGrid";
import GroupsList from "./components/GroupsList";
import OAuthApps from "./components/OAuthApps";
import AuditTrail from "./components/AuditTrail";
import AccessReview from "./components/AccessReview";
import ReportViewer from "./components/ReportViewer";
import GeminiAnalyst from "./components/GeminiAnalyst";

import { 
  ShieldCheck, 
  Users, 
  FolderLock, 
  AppWindow, 
  Terminal, 
  FileCheck2, 
  FileText, 
  Sparkles,
  LayoutDashboard,
  ShieldAlert,
  Loader2,
  CheckCircle,
  XCircle,
  Globe,
  Fingerprint,
  RefreshCw,
  Flame,
  UserSquare2
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"DASHBOARD" | "USERS" | "GROUPS" | "OAUTH" | "AUDITS" | "REVIEWS" | "REPORTS" | "GEMINI">("DASHBOARD");
  
  // App data states
  const [currentTenant, setCurrentTenant] = useState<TenantSimulation | null>(null);
  const [allTenants, setAllTenants] = useState<TenantSimulation[]>([]);
  const [users, setUsers] = useState<WorkspaceUser[]>([]);
  const [groups, setGroups] = useState<WorkspaceGroup[]>([]);
  const [apps, setApps] = useState<OAuthApp[]>([]);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [reviews, setReviews] = useState<ComplianceReview[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [errorString, setErrorString] = useState<string | null>(null);

  // Sync state parameters from backend Express APIs
  const fetchStateData = async () => {
    setIsLoading(true);
    setErrorString(null);
    try {
      // 1. Fetch tenancy profiles
      const tenantRes = await fetch("/api/tenant");
      if (!tenantRes.ok) throw new Error("Connection failed to identity profile databases");
      const tenantJson = await tenantRes.json();
      setCurrentTenant(tenantJson.current);
      setAllTenants(tenantJson.all);

      // 2. Fetch users directory
      const usersRes = await fetch("/api/users");
      setUsers(await usersRes.json());

      // 3. Fetch groups directory
      const groupsRes = await fetch("/api/groups");
      setGroups(await groupsRes.json());

      // 4. Fetch OAuth clearances
      const oauthRes = await fetch("/api/oauth");
      setApps(await oauthRes.json());

      // 5. Fetch incident alarms
      const incidentsRes = await fetch("/api/incidents");
      setIncidents(await incidentsRes.json());

      // 6. Fetch audits checksheets
      const reviewsRes = await fetch("/api/reviews");
      setReviews(await reviewsRes.json());

      // 7. Fetch audit-trail log chronologies
      const auditsRes = await fetch("/api/audit-trail");
      setAuditLogs(await auditsRes.json());
    } catch (err: any) {
      console.error(err);
      setErrorString(`Failed to load Workspace security metrics: ${err.message}. Ensure backend endpoints are active.`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStateData();
  }, []);

  // API mutations triggers
  const handleTenantSwitch = async (tenantId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/tenant/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId }),
      });
      if (res.ok) {
        await fetchStateData();
      }
    } catch (err: any) {
      alert(`Tenant switch failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveDevice = async (userId: string, deviceId: string) => {
    try {
      const res = await fetch("/api/users/remove-device", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, deviceId }),
      });
      if (res.ok) {
        // Optimistically reload users state
        const usersRes = await fetch("/api/users");
        setUsers(await usersRes.json());
        // Reload logs
        const auditsRes = await fetch("/api/audit-trail");
        setAuditLogs(await auditsRes.json());
      }
    } catch (err) {
      alert(`Revoke hardware operation failed: ${err}`);
    }
  };

  const handleAddUser = async (userPayload: { name: string; email: string; role: UserRole; mfaEnabled: boolean; departments: string[] }) => {
    try {
      const res = await fetch("/api/users/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userPayload),
      });
      if (res.ok) {
        const usersRes = await fetch("/api/users");
        setUsers(await usersRes.json());
        // Reload logs
        const auditsRes = await fetch("/api/audit-trail");
        setAuditLogs(await auditsRes.json());
      }
    } catch (err) {
      alert(`Add employee profile failed: ${err}`);
    }
  };

  const handleAddGroupMember = async (groupId: string, memberPayload: any) => {
    try {
      const res = await fetch("/api/groups/add-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, ...memberPayload }),
      });
      if (res.ok) {
        const groupsRes = await fetch("/api/groups");
        setGroups(await groupsRes.json());
        // Reload logs
        const auditsRes = await fetch("/api/audit-trail");
        setAuditLogs(await auditsRes.json());
      }
    } catch (err) {
      alert(`Add group member failed: ${err}`);
    }
  };

  const handleRemoveGroupMember = async (groupId: string, email: string) => {
    try {
      const res = await fetch("/api/groups/remove-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, email }),
      });
      if (res.ok) {
        const groupsRes = await fetch("/api/groups");
        setGroups(await groupsRes.json());
        // Reload logs
        const auditsRes = await fetch("/api/audit-trail");
        setAuditLogs(await auditsRes.json());
      }
    } catch (err) {
      alert(`Remove group member failed: ${err}`);
    }
  };

  const handleRevokeApp = async (appId: string) => {
    try {
      const res = await fetch("/api/oauth/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appId }),
      });
      if (res.ok) {
        const oauthRes = await fetch("/api/oauth");
        setApps(await oauthRes.json());
        // Reload logs
        const auditsRes = await fetch("/api/audit-trail");
        setAuditLogs(await auditsRes.json());
      }
    } catch (err) {
      alert(`Revoke OAuth application failed: ${err}`);
    }
  };

  const handleResolveIncident = async (incidentId: string) => {
    try {
      const res = await fetch("/api/incidents/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidentId }),
      });
      if (res.ok) {
        const incidentsRes = await fetch("/api/incidents");
        setIncidents(await incidentsRes.json());
        // Reload logs
        const auditsRes = await fetch("/api/audit-trail");
        setAuditLogs(await auditsRes.json());
      }
    } catch (err) {
      alert(`Triage incident failed: ${err}`);
    }
  };

  const handleCheckReviewItem = async (reviewId: string, itemId: string, checked: boolean) => {
    try {
      const res = await fetch("/api/reviews/check-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, itemId, checked }),
      });
      if (res.ok) {
        const reviewsRes = await fetch("/api/reviews");
        setReviews(await reviewsRes.json());
      }
    } catch (err) {
      alert(`Toggle checksheets checkbox failed: ${err}`);
    }
  };

  const handleSignOffReview = async (reviewId: string, reviewerName: string, notes: string) => {
    try {
      const res = await fetch("/api/reviews/sign-off", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, reviewerName, notes }),
      });
      if (res.ok) {
        const reviewsRes = await fetch("/api/reviews");
        setReviews(await reviewsRes.json());
        // Reload logs
        const auditsRes = await fetch("/api/audit-trail");
        setAuditLogs(await auditsRes.json());
      }
    } catch (err) {
      alert(`Sign off access audit review failed: ${err}`);
    }
  };

  const handleGeminiAuditAnalyze = async (category: string, rawLogs?: string) => {
    const res = await fetch("/api/analyze-audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, customLogText: rawLogs }),
    });
    return await res.json();
  };

  // ----------------------------------------------------
  // DASHBOARD CALCULATED METRICS
  // ----------------------------------------------------
  const activeIncidentsCount = incidents.filter(i => i.status === "ACTIVE").length;
  
  // MFA Coverage metrics
  const totalMfaCount = users.filter(u => u.mfaEnabled).length;
  const mfaRatio = users.length > 0 ? Math.round((totalMfaCount / users.length) * 100) : 100;
  
  // Dormant Super Admins
  const dormantAdminsList = users.filter(u => u.role !== UserRole.STANDARD && u.isDormant);
  
  // Risky high scope applications
  const activeRiskyApps = apps.filter(a => a.riskLevel === "HIGH" && a.status !== "REVOKED");

  // External contractor count
  const externalUsersList = users.filter(u => u.isExternal);

  // Overall Compliance Health Level (calculated)
  let healthScore = 100;
  if (mfaRatio < 100) healthScore -= (100 - mfaRatio) * 0.3; // loose weight on MFA gaps
  healthScore -= activeIncidentsCount * 15; // penalize heavily on active logs threats
  healthScore -= dormantAdminsList.length * 10; // penalize for dormant admins
  healthScore -= activeRiskyApps.length * 12; // shadow IT integrations trigger penalty
  healthScore -= externalUsersList.length * 5; // contractor exposures without NDA templates
  healthScore = Math.max(10, Math.min(100, Math.round(healthScore)));

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-gray-300 flex flex-col md:flex-row antialiased font-sans">
      
      {/* SIDEBAR NAVIGATION PANEL */}
      <aside id="ciso-navigation-rail" className="w-full md:w-64 bg-[#121215] border-r border-[#1F1F23] shrink-0 flex flex-col justify-between print:hidden">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-[#1F1F23] flex items-center gap-3">
            <div className="h-8.5 w-8.5 bg-amber-500 text-black rounded-lg flex items-center justify-center font-bold text-lg shadow-md shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight font-sans uppercase text-white">
                Access Guard
              </h1>
              <span className="text-[10px] text-amber-500 font-semibold font-mono tracking-wide uppercase">
                gsuite governance
              </span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition border ${
                activeTab === "DASHBOARD" 
                  ? "bg-[#1F1F23] text-white border-[#2D2D33] shadow" 
                  : "text-gray-400 border-transparent hover:bg-[#1F1F23]/50 hover:text-white"
              }`}
            >
              <LayoutDashboard className={`h-4 w-4 shrink-0 ${activeTab === "DASHBOARD" ? "text-amber-500" : "text-gray-500"}`} />
              Administrative Overview
            </button>

            <button
              onClick={() => setActiveTab("USERS")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition border ${
                activeTab === "USERS" 
                  ? "bg-[#1F1F23] text-white border-[#2D2D33] shadow" 
                  : "text-gray-400 border-transparent hover:bg-[#1F1F23]/50 hover:text-white"
              }`}
            >
              <Users className={`h-4 w-4 shrink-0 ${activeTab === "USERS" ? "text-amber-500" : "text-gray-500"}`} />
              Identity Directory
              {users.filter(u => !u.mfaEnabled || u.isDormant).length > 0 && (
                <span className="ml-auto text-[9px] font-bold font-mono px-1.5 py-0.5 bg-rose-500 text-white rounded-full">
                  {users.filter(u => !u.mfaEnabled || u.isDormant).length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("GROUPS")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition border ${
                activeTab === "GROUPS" 
                  ? "bg-[#1F1F23] text-white border-[#2D2D33] shadow" 
                  : "text-gray-400 border-transparent hover:bg-[#1F1F23]/50 hover:text-white"
              }`}
            >
              <FolderLock className={`h-4 w-4 shrink-0 ${activeTab === "GROUPS" ? "text-amber-500" : "text-gray-500"}`} />
              Distribution Groups
              {groups.filter(g => g.externalCount > 0).length > 0 && (
                <span className="ml-auto text-[9px] font-bold font-mono px-1.5 py-0.5 bg-amber-500 text-slate-900 rounded-full">
                  EX
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("OAUTH")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition border ${
                activeTab === "OAUTH" 
                  ? "bg-[#1F1F23] text-white border-[#2D2D33] shadow" 
                  : "text-gray-400 border-transparent hover:bg-[#1F1F23]/50 hover:text-white"
              }`}
            >
              <AppWindow className={`h-4 w-4 shrink-0 ${activeTab === "OAUTH" ? "text-amber-500" : "text-gray-500"}`} />
              OAuth / Shadow IT
              {activeRiskyApps.length > 0 && (
                <span className="ml-auto text-[9px] font-bold font-mono px-1.5 py-0.5 bg-amber-500 text-slate-900 rounded-full">
                  {activeRiskyApps.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("AUDITS")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition border ${
                activeTab === "AUDITS" 
                  ? "bg-[#1F1F23] text-white border-[#2D2D33] shadow" 
                  : "text-gray-400 border-transparent hover:bg-[#1F1F23]/50 hover:text-white"
              }`}
            >
              <Terminal className={`h-4 w-4 shrink-0 ${activeTab === "AUDITS" ? "text-amber-500" : "text-gray-500"}`} />
              Audit Trail &amp; Alerts
              {activeIncidentsCount > 0 && (
                <span className="ml-auto text-[9px] font-bold font-mono px-1.5 py-0.5 bg-rose-600 text-white rounded-full animate-bounce">
                  {activeIncidentsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("REVIEWS")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition border ${
                activeTab === "REVIEWS" 
                  ? "bg-[#1F1F23] text-white border-[#2D2D33] shadow" 
                  : "text-gray-400 border-transparent hover:bg-[#1F1F23]/50 hover:text-white"
              }`}
            >
              <FileCheck2 className={`h-4 w-4 shrink-0 ${activeTab === "REVIEWS" ? "text-amber-500" : "text-gray-500"}`} />
              SOC-2 Checks Reviews
              {reviews.filter(r => r.status === "PENDING").length > 0 && (
                <span className="ml-auto text-[9px] font-bold font-mono px-1.5 py-0.5 bg-amber-500 text-slate-900 rounded-full">
                  {reviews.filter(r => r.status === "PENDING").length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("REPORTS")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition border ${
                activeTab === "REPORTS" 
                  ? "bg-[#1F1F23] text-white border-[#2D2D33] shadow" 
                  : "text-gray-400 border-transparent hover:bg-[#1F1F23]/50 hover:text-white"
              }`}
            >
              <FileText className={`h-4 w-4 shrink-0 ${activeTab === "REPORTS" ? "text-amber-500" : "text-gray-500"}`} />
              Evidence Report PDF
            </button>

            <button
              onClick={() => setActiveTab("GEMINI")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition border ${
                activeTab === "GEMINI" 
                  ? "bg-[#1F1F23] text-white border-[#2D2D33] shadow" 
                  : "text-gray-400 border-transparent hover:bg-[#1F1F23]/50 hover:text-white"
              }`}
            >
              <Sparkles className={`h-4 w-4 shrink-0 ${activeTab === "GEMINI" ? "text-amber-500" : "text-gray-550"}`} />
              Gemini AI Advisor
            </button>
          </nav>
        </div>

        {/* Footer info stats */}
        <div className="p-6 border-t border-[#1F1F23] text-[10px] text-gray-500 space-y-2">
          <p>Logged Admin profile:</p>
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 bg-[#2D2D33] text-gray-300 flex items-center justify-center font-bold rounded-full">S</div>
            <div>
              <span className="block font-bold text-gray-300">Sarah Jenkins</span>
              <span className="block font-mono text-[9px]">sarah.jenkins@gguard</span>
            </div>
          </div>
          <button
            onClick={() => fetchStateData()}
            className="w-full mt-3 p-1.5 border border-[#1F1F23] bg-[#1F1F23] hover:bg-[#2D2D33] rounded text-[9px] font-bold text-gray-400 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" /> Sync Admin SDK Log
          </button>
        </div>
      </aside>

      {/* RENDERED APP BODY CONTAINER */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full print:p-0 print:overflow-visible">
        
        {/* Error Boundary Notice */}
        {errorString && (
          <div className="p-4 bg-red-100 text-red-950 border border-red-300 rounded-xl flex items-center gap-3 text-xs shadow-sm font-sans">
            <ShieldAlert className="h-5 w-5 text-red-600 shrink-0" />
            <div>
              <strong>Database Ingress Error:</strong> {errorString}
            </div>
          </div>
        )}

        {/* TOP INTERACTIVE ENVIRONMENT INVENTORY SELECTOR (always visible except in PDF printing) */}
        <div className="print:hidden">
          <WorkspaceSelector
            currentTenant={currentTenant}
            allTenants={allTenants}
            onTenantSwitch={handleTenantSwitch}
            isLoading={isLoading}
          />
        </div>

        {/* PRIMARY VIEW RENDERING ROUTER CONTAINER */}
        <div className="space-y-6">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === "DASHBOARD" && currentTenant && (
            <div id="ciso-dashboard-view" className="grid grid-cols-1 gap-6 animate-fadeIn">
              
              {/* COMPLIANCE TELEMETRY BAR DIALS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Visual health Score */}
                <div className="bg-[#121215] rounded-xl border border-[#1F1F23] p-5 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-500 block tracking-wider">Workspace Safety Rating</span>
                    <h3 className="text-3xl font-black font-mono text-white mt-1">{healthScore}%</h3>
                    <p className="text-xs text-gray-400 mt-1">Weighted standard audit rating</p>
                  </div>
                  <div className="relative h-16 w-16 shrink-0">
                    {/* Ring score */}
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-[#1F1F23]"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className={healthScore >= 80 ? "text-amber-500" : healthScore >= 60 ? "text-amber-500" : "text-rose-500"}
                        strokeDasharray={`${healthScore}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                  </div>
                </div>

                {/* MFA coverage */}
                <div className="bg-[#121215] rounded-xl border border-[#1F1F23] p-5 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-500 block tracking-wider">Administrative MFA Coverage</span>
                    <h3 className="text-3xl font-black font-mono text-white mt-1">{mfaRatio}%</h3>
                    <p className="text-xs text-gray-400 mt-1">{totalMfaCount} of {users.length} users secure</p>
                  </div>
                  <div className={`p-4 rounded-xl shrink-0 ${mfaRatio === 100 ? "bg-amber-500/10 text-amber-500" : "bg-rose-500/10 text-rose-500"}`}>
                    <Fingerprint className="h-7 w-7" />
                  </div>
                </div>

                {/* Active Incident alarms count */}
                <div className="bg-[#121215] rounded-xl border border-[#1F1F23] p-5 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-500 block tracking-wider">Unchecked Core Incidents Alerts</span>
                    <h3 className={`text-3xl font-black font-mono mt-1 ${activeIncidentsCount > 0 ? "text-rose-500 animate-pulse" : "text-white"}`}>
                      {activeIncidentsCount} ALARMS
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">Requires immediate administrative triage</p>
                  </div>
                  <div className={`p-4 rounded-xl shrink-0 ${activeIncidentsCount > 0 ? "bg-rose-500/10 text-rose-500 animate-pulse" : "bg-[#1F1F23] text-gray-500"}`}>
                    <ShieldAlert className="h-7 w-7" />
                  </div>
                </div>

              </div>

              {/* BENTO ANOMALIES & AUDIT THREADS SUMMARY */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 🔴 SENSITIVE SECURITY RISK TELEMETRY */}
                <div className="bg-[#121215] border border-[#1F1F23] p-5 rounded-xl shadow-sm">
                  <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#F59E0B] mb-4">Domain Compliance Breaches</h4>
                  
                  <div className="space-y-4 font-sans text-xs">
                    
                    {/* Dormant Super Admin row */}
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-orange-500/5 border border-orange-500/10 animate-fadeIn">
                      <div className="p-2 bg-orange-500/10 text-orange-500 rounded-lg shrink-0">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="text-white">Dormant Super Administrator accounts:</strong>
                          <span className={`px-1.5 rounded font-mono font-bold ${dormantAdminsList.length > 0 ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/10 text-emerald-400"}`}>
                            {dormantAdminsList.length} Accounts
                          </span>
                        </div>
                        <p className="text-gray-400 mt-1">Super Admin keys idle for &gt;90 days must be disabled to prevent credential leakage (SOC-2 Access Controls).</p>
                        {dormantAdminsList.length > 0 && (
                          <div className="mt-2 text-amber-500 hover:text-amber-400 font-bold underline cursor-pointer" onClick={() => setActiveTab("USERS")}>
                            Deactivate redundant keys inside directory →
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Risky OAuth apps row */}
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-red-500/5 border border-red-500/10 animate-fadeIn">
                      <div className="p-2 bg-red-500/10 text-red-500 rounded-lg shrink-0">
                        <AppWindow className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="text-white">Unauthorized high-scope integrations:</strong>
                          <span className={`px-1.5 rounded font-mono font-bold ${activeRiskyApps.length > 0 ? "bg-rose-500/20 text-rose-300 animate-pulse" : "bg-[#1F1F23] text-gray-400"}`}>
                            {activeRiskyApps.length} Apps
                          </span>
                        </div>
                        <p className="text-gray-400 mt-1">Connected tools requesting global calendar edits or raw email writing scopes bypass GSuite MFA challenges.</p>
                        {activeRiskyApps.length > 0 && (
                          <div className="mt-2 text-amber-500 hover:text-amber-400 font-bold underline cursor-pointer" onClick={() => setActiveTab("OAUTH")}>
                            Revoke shadow IT app scopes globally →
                          </div>
                        )}
                      </div>
                    </div>

                    {/* External contractors row */}
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-500/5 border border-blue-500/10 animate-fadeIn">
                      <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg shrink-0">
                        <Globe className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="text-white">External domains inside directory groups:</strong>
                          <span className={`px-1.5 rounded font-mono font-bold ${externalUsersList.length > 0 ? "bg-blue-500/20 text-blue-300" : "bg-[#1F1F23] text-gray-400"}`}>
                            {externalUsersList.length} Contacts
                          </span>
                        </div>
                        <p className="text-gray-400 mt-1">Third-party external Gmail mappings inside RESTRICTED financial distribution lists represent privilege creep.</p>
                        {externalUsersList.length > 0 && (
                          <div className="mt-2 text-amber-500 hover:text-amber-400 font-bold underline cursor-pointer" onClick={() => setActiveTab("GROUPS")}>
                            Evict contractor mappings inside security lists →
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

                {/* ACTIVE COMPLIANCE TASK SHEETS */}
                <div className="bg-[#121215] border border-[#1F1F23] p-5 rounded-xl shadow-sm flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#F59E0B] mb-4 font-sans">Active Compliance Schedule</h4>
                    
                    <div className="divide-y divide-[#1F1F23]">
                      {reviews.map((rev) => {
                        const progress = Math.round(
                           (rev.checklist.filter((i) => i.checked).length / rev.checklist.length) * 100
                        );
                        return (
                          <div key={rev.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs font-sans">
                            <div>
                              <span className="font-bold text-white block">{rev.title}</span>
                              <span className="text-[10px] text-gray-500 font-mono">Framework: {currentTenant.complianceLevel}</span>
                            </div>
                            <div className="text-right">
                              <span className={`px-2 py-0.5 rounded font-bold text-[10px] tracking-wide block uppercase ${
                                rev.status === "PENDING" ? "bg-amber-500/15 text-amber-500 border border-amber-500/25" : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-extrabold"
                              }`}>
                                {rev.status === "PENDING" ? `In Progress (${progress}%)` : "Signed Off"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#1F1F23] flex items-center justify-end">
                    <button
                      onClick={() => setActiveTab("REVIEWS")}
                      className="px-3.5 py-1.5 bg-[#1F1F23] border border-[#2D2D33] hover:bg-[#2D2D33] text-white rounded-lg text-xs font-semibold hover:text-amber-500 transition shadow-sm cursor-pointer"
                    >
                      Audit Access Checksheets →
                    </button>
                  </div>
                </div>

              </div>

              {/* QUICK THREAT TRACE STREAM (LAST 3 ENTRIES) */}
              <div className="bg-[#121215] border border-[#1F1F23] p-5 rounded-xl shadow-sm">
                <div className="flex items-center justify-between mb-4 border-b border-[#2D2D33] pb-3">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest font-sans">Active Compliance Live Audit Trail</span>
                  <button onClick={() => setActiveTab("AUDITS")} className="text-xs text-amber-500 hover:text-amber-400 font-semibold underline cursor-pointer">
                    Browse full log timeline →
                  </button>
                </div>
                
                <div className="divide-y divide-[#1F1F23] font-sans text-xs">
                  {auditLogs.slice(0, 3).map((log) => (
                    <div key={log.id} className="py-3.5 flex items-start gap-3 justify-between">
                      <div className="flex items-start gap-2.5">
                        <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${log.severe ? "bg-rose-500/10 text-rose-500" : "bg-[#1F1F23] text-gray-400"}`}>
                          <Terminal className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <p className="text-gray-300">
                            User <strong className="font-semibold text-white">{log.actor}</strong> triggered <strong className="bg-[#1F1F23] border border-[#2D2D33] text-amber-500 px-1.5 rounded">{log.action}</strong>
                          </p>
                          <p className="text-gray-500 mt-1 font-mono text-[10px]">Trace metadata: {log.details}</p>
                        </div>
                      </div>

                      <div className="text-right whitespace-nowrap shrink-0 text-gray-500 font-mono text-[10px] self-center">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: USER GRID */}
          {activeTab === "USERS" && (
            <div className="animate-fadeIn">
              <UserGrid
                users={users}
                onRemoveDevice={handleRemoveDevice}
                onAddUser={handleAddUser}
              />
            </div>
          )}

          {/* TAB 3: GROUPS LIST */}
          {activeTab === "GROUPS" && (
            <div className="animate-fadeIn">
              <GroupsList
                groups={groups}
                onAddMember={handleAddGroupMember}
                onRemoveMember={handleRemoveGroupMember}
              />
            </div>
          )}

          {/* TAB 4: OAUTH CLEARANCES */}
          {activeTab === "OAUTH" && (
            <div className="animate-fadeIn">
              <OAuthApps
                apps={apps}
                onRevokeApp={handleRevokeApp}
              />
            </div>
          )}

          {/* TAB 5: AUDITS & TRIAGE */}
          {activeTab === "AUDITS" && (
            <div className="animate-fadeIn">
              <AuditTrail
                incidents={incidents}
                auditLogs={auditLogs}
                onResolveIncident={handleResolveIncident}
                isLoading={isLoading}
              />
            </div>
          )}

          {/* TAB 6: ACCESS REVIEWS */}
          {activeTab === "REVIEWS" && (
            <div className="animate-fadeIn">
              <AccessReview
                reviews={reviews}
                onCheckItem={handleCheckReviewItem}
                onSignOff={handleSignOffReview}
                isLoading={isLoading}
              />
            </div>
          )}

          {/* TAB 7: EVIDENCE PDF GENERATOR */}
          {activeTab === "REPORTS" && (
            <div className="animate-fadeIn">
              <ReportViewer
                currentTenant={currentTenant}
                users={users}
                groups={groups}
                apps={apps}
                incidents={incidents}
                reviews={reviews}
              />
            </div>
          )}

          {/* TAB 8: GEMINI AI ADVISOR AUDITOR */}
          {activeTab === "GEMINI" && (
            <div className="animate-fadeIn">
              <GeminiAnalyst
                onAnalyze={handleGeminiAuditAnalyze}
              />
            </div>
          )}

        </div>

      </main>

    </div>
  );
}
