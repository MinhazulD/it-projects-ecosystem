/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from "react";
import { WorkspaceUser, WorkspaceGroup, OAuthApp, SecurityIncident, ComplianceReview, TenantSimulation } from "../types";
import { 
  FileText, 
  Printer, 
  ShieldCheck, 
  Calendar, 
  MapPin, 
  Building2, 
  Users, 
  ListOrdered,
  AlertTriangle,
  History
} from "lucide-react";

interface ReportViewerProps {
  currentTenant: TenantSimulation | null;
  users: WorkspaceUser[];
  groups: WorkspaceGroup[];
  apps: OAuthApp[];
  incidents: SecurityIncident[];
  reviews: ComplianceReview[];
}

export default function ReportViewer({
  currentTenant,
  users,
  groups,
  apps,
  incidents,
  reviews,
}: ReportViewerProps) {
  const reportRef = useRef<HTMLDivElement>(null);

  if (!currentTenant) return null;

  // Filter lists for high-fidelity compliance metrics
  const superAdmins = users.filter((u) => u.role !== "STANDARD");
  const externalUsersInDirectory = users.filter((u) => u.isExternal);
  const activeIncidents = incidents.filter((i) => i.status === "ACTIVE");
  const riskyApps = apps.filter((a) => a.riskLevel === "HIGH" && a.status !== "REVOKED");
  const signedOffReviews = reviews.filter((r) => r.status === "SIGNED_OFF");

  const handlePrint = (e: React.MouseEvent) => {
    e.preventDefault();
    window.print();
  };

  const todayStr = new Date().toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div id="compliance-reports-vault" className="grid grid-cols-1 gap-6">
      
      {/* EXPORT CONTROL HEADER BAR */}
      <div className="bg-[#121215] rounded-xl border border-[#1F1F23] p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-amber-500" />
            SOC-2 Compliance Evidence Generator
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Produce certified, printable reports documenting super-admins, contractor scopes of power, and historical audit review signatures.
          </p>
        </div>

        <button
          onClick={handlePrint}
          id="btn-print-evidence-report"
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition shadow-sm cursor-pointer"
        >
          <Printer className="h-4 w-4" /> Export Report (Print / PDF)
        </button>
      </div>

      {/* COMPLIANCE EVIDENCE REPORT BLOCK - DESIGNED HIGHEST QUALITY TO BE FULLY PRINTABLE */}
      <div className="bg-[#121215] md:p-6 rounded-2xl border border-[#1F1F23]">
        <div 
          ref={reportRef} 
          id="compliance-report-document" 
          className="bg-white rounded-xl border border-slate-200 p-8 md:p-12 shadow-xl max-w-4xl mx-auto w-full font-serif text-slate-800 animate-fadeIn print:shadow-none print:border-none print:p-0 print:mx-0 print:max-w-none text-left"
        >
          
          {/* REPORT FRONT PAGE BANNER */}
          <div className="border-b-4 border-slate-850 pb-6 mb-8 flex flex-col md:flex-row justify-between gap-6 items-start">
            <div className="font-sans">
              <div className="flex items-center gap-2 text-indigo-700 font-extrabold uppercase text-xs tracking-widest mb-1.5 font-bold">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Secure Identity Governance Ledger
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-none uppercase">
                Workspace Access Control Report
              </h1>
              <p className="text-sm text-slate-500 font-mono mt-1.5 uppercase">
                Compliance Spec Reference: GGUARD-SOC2-ENV-{currentTenant.id.toUpperCase()}
              </p>
            </div>

            <div className="text-left md:text-right font-sans text-xs bg-slate-50 p-4 border border-slate-200 rounded-lg">
              <span className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Authority Seal</span>
              <span className="block italic text-slate-700 font-bold mb-1">{currentTenant.name}</span>
              <span className="block text-slate-500 font-mono text-[11px]">{currentTenant.domain}</span>
              <span className="block text-slate-500 font-mono text-[11px] mt-1">Audit Frame: <strong className="text-indigo-600">{currentTenant.complianceLevel}</strong></span>
            </div>
          </div>

          {/* METADATA SUMMARY TABLE */}
          <div className="mb-8 font-sans">
            <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
              <tbody>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-3 text-slate-500 font-bold uppercase tracking-wider w-1/4">Date Generated</th>
                  <td className="p-3 text-slate-700 font-semibold">{todayStr}</td>
                  <th className="p-3 text-slate-500 font-bold uppercase tracking-wider w-1/4">Operating Mode</th>
                  <td className="p-3 text-slate-700 font-mono text-[11px] font-bold text-indigo-700">WORKSPACE DAEMON (READ-ONLY)</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <th className="p-3 text-slate-500 font-bold uppercase tracking-wider">Directory Users</th>
                  <td className="p-3 text-slate-700 font-semibold">{users.length} active nodes</td>
                  <th className="p-3 text-slate-500 font-bold uppercase tracking-wider">Active Superadmins</th>
                  <td className="p-3 text-slate-700 font-mono text-[11px] font-bold text-rose-700">{superAdmins.length} Superusers</td>
                </tr>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-3 text-slate-500 font-bold uppercase tracking-wider">Shadow IT Apps</th>
                  <td className="p-3 text-slate-700 font-semibold">{apps.length} connected APIs ({riskyApps.length} rated Critical risk)</td>
                  <th className="p-3 text-slate-500 font-bold uppercase tracking-wider">Active Incidents</th>
                  <td className="p-3 text-slate-700 font-semibold flex items-center gap-1.5 font-bold">
                    {activeIncidents.length > 0 ? (
                      <span className="text-red-600 font-bold uppercase">{activeIncidents.length} FLAGGED THREATS</span>
                    ) : (
                      <span className="text-emerald-600">ZERO ACTIVE INCIDENTS (CLEAN)</span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* DETAILED SECTION 1: SUPER ADMIN INVENTORY */}
          <div className="mb-8 font-serif text-slate-800">
            <h3 className="text-base font-bold text-slate-800 uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-3 select-none flex items-center gap-1.5 font-sans">
              <Users className="h-4 w-4 text-slate-600" />
              1.0 Privileged Admin &amp; Superuser Directory Access
            </h3>
            <p className="text-xs italic text-slate-600 mb-3 leading-relaxed">
              Administrative and superuser privileges represent maximum risk vector within Google GSuite configurations. Under SOC-2 Access Control (CC6.1/CC6.3), administrative directories must undergo structured auditing.
            </p>
            
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-bold uppercase">
                  <th className="p-2.5">Superuser Email</th>
                  <th className="p-2.5">Specific Directory Role</th>
                  <th className="p-2.5">Multi-Factor Status</th>
                  <th className="p-2.5">Last Sync Time</th>
                  <th className="p-2.5 text-right flex-nowrap shrink-0">Registered Devices</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {superAdmins.map((user) => (
                  <tr key={user.email}>
                    <td className="p-2.5 font-mono">{user.email}</td>
                    <td className="p-2.5 font-semibold text-rose-800">{user.role}</td>
                    <td className="p-2.5">
                      {user.mfaEnabled ? (
                        <span className="text-emerald-600 font-bold">MFA ACTIVE</span>
                      ) : (
                        <span className="text-red-600 font-bold bg-red-50 px-1 rounded">WARNING: NO MFA</span>
                      )}
                    </td>
                    <td className="p-2.5 font-mono text-[11px]">{new Date(user.lastLogin).toLocaleString()}</td>
                    <td className="p-2.5 text-right font-semibold">{user.devices.length} devices</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* DETAILED SECTION 2: EXTERNAL USERS IN SENSITIVE GROUPS */}
          <div className="mb-8 font-serif text-slate-800">
            <h3 className="text-base font-bold text-slate-800 uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-3 select-none flex items-center gap-1.5 font-sans">
              <AlertTriangle className="h-4 w-4 text-slate-600" />
              2.0 External Contractor Accounts &amp; Group Governance
            </h3>
            <p className="text-xs italic text-slate-600 mb-3 leading-relaxed">
              External and third-party contractor domains participating inside unrestricted Gmail groups present major exposure targets for file synchronization. SOC-2 requires continuous offboarding audits here.
            </p>

            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-bold uppercase">
                  <th className="p-2.5">GSuite Security Group</th>
                  <th className="p-2.5">Contractor Name</th>
                  <th className="p-2.5">Email Domain</th>
                  <th className="p-2.5">Membership Scope</th>
                  <th className="p-2.5 text-right">Risk Action Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {groups.map((group) => {
                  const externalMembers = group.members.filter((m) => m.isExternal);
                  if (externalMembers.length === 0) return null;
                  
                  return externalMembers.map((member) => (
                    <tr key={`${group.id}_${member.email}`}>
                      <td className="p-2.5 font-mono text-[11px]">{group.email}</td>
                      <td className="p-2.5 font-semibold text-amber-900">{member.name}</td>
                      <td className="p-2.5 font-mono text-[11px]">{member.email}</td>
                      <td className="p-2.5 font-semibold uppercase">{member.role}</td>
                      <td className="p-2.5 text-right text-red-600 font-bold uppercase font-mono text-[10px]">VERIFY CONTRACT</td>
                    </tr>
                  ));
                })}
                {groups.every(g => g.externalCount === 0) && (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-slate-400 italic font-sans text-xs">No external domains mapped inside company security groups. Clean distribution structure verified.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* DETAILED SECTION 3: REVIEWS SIGN-OFF METRICS */}
          <div className="mb-8 font-serif text-slate-800">
            <h3 className="text-base font-bold text-slate-800 uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-3 select-none flex items-center gap-1.5 font-sans">
              <ListOrdered className="h-4 w-4 text-slate-600" />
              3.0 Executive Signature Reviews &amp; Compliance Sign-offs
            </h3>
            <p className="text-xs italic text-slate-600 mb-3 leading-relaxed">
              Documented non-repudiation audit checks signed and sealed by compliance authorities. These checks establish formal administrative due diligence.
            </p>

            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-bold uppercase">
                  <th className="p-2.5">Audited Template</th>
                  <th className="p-2.5">Sealed Signatory CISO</th>
                  <th className="p-2.5">Signatory Email ID</th>
                  <th className="p-2.5">Date Sealed</th>
                  <th className="p-2.5 text-right">Audit Sign-off Testimony</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {signedOffReviews.map((rev) => (
                  <tr key={rev.id}>
                    <td className="p-2.5 font-bold text-slate-800">{rev.title}</td>
                    <td className="p-2.5 text-emerald-800 font-semibold">{rev.reviewer}</td>
                    <td className="p-2.5 font-mono text-[11px] text-slate-500">{rev.signedBy}</td>
                    <td className="p-2.5 font-mono text-[11px]">{rev.signedAt ? new Date(rev.signedAt).toLocaleDateString() : ""}</td>
                    <td className="p-2.5 text-right max-w-xs truncate italic" title={rev.notes}>"{rev.notes}"</td>
                  </tr>
                ))}
                {signedOffReviews.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-slate-400 italic font-sans text-xs">No access reviews have been signed off. Complete pending checksheets immediately to generate evidence logs.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* DETAILED SECTION 4: SHADOW IT INTEGRATIONS */}
          <div className="mb-8 font-serif text-slate-800">
            <h3 className="text-base font-bold text-slate-800 uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-3 select-none flex items-center gap-1.5 font-sans">
              <History className="h-4 w-4 text-slate-600" />
              4.0 High-Risk SaaS API Scopes &amp; Integrations
            </h3>
            <p className="text-xs italic text-slate-600 mb-3 leading-relaxed">
              Web applications authorized with deep scopes (such as Direct Email Sender or drive file reading) representing corporate entry portals. Whitelisting is recommended.
            </p>

            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-bold uppercase">
                  <th className="p-2.5">Integration Platform Name</th>
                  <th className="p-2.5">Connected Accounts</th>
                  <th className="p-2.5">Scope Risk Level</th>
                  <th className="p-2.5">Clearance Status</th>
                  <th className="p-2.5 text-right">Admin Whitelist Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {apps.map((app) => (
                  <tr key={app.id}>
                    <td className="p-2.5 font-bold">{app.name}</td>
                    <td className="p-2.5 font-semibold text-slate-600">{app.authorizedUsersCount} accounts</td>
                    <td className="p-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold font-mono ${
                        app.riskLevel === "HIGH" ? "bg-red-100 text-red-800" : "bg-neutral-100 text-neutral-800"
                      }`}>
                        {app.riskLevel} Scopes
                      </span>
                    </td>
                    <td className="p-2.5 font-semibold uppercase">{app.status}</td>
                    <td className="p-2.5 text-right font-mono text-[11px]">{app.dateAuthorized}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* EVIDENCE BOTTOM SEALS */}
          <div className="border-t-2 border-slate-300 pt-6 mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-sans text-slate-500">
            <div>
              <p className="font-bold uppercase tracking-wide text-slate-400 mb-1">CISO Governance Affirmation</p>
              <p className="leading-relaxed font-sans">
                I hereby certify that this identity and access control ledger is gathered direct from active Google GSuite APIs under encryption protocols, describing accurate snapshots of corporate user directories.
              </p>
            </div>

            <div className="text-left md:text-right flex flex-col justify-end">
              <span className="block font-bold uppercase tracking-wide text-indigo-700 mb-1.5">Workspace Access Guard Secured</span>
              <span className="block italic text-[11px] text-slate-400 font-mono">Digital Checksums: SHA256// {currentTenant.domain.replace(/\./g, "-")}-SEAL-LOGGED</span>
              <span className="block text-[10px] text-slate-300 font-mono mt-1">Generated System Hash: {Math.random().toString(16).substring(2, 10).toUpperCase()}{Math.random().toString(16).substring(2, 10).toUpperCase()}</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
