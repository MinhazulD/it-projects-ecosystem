/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { WorkspaceUser, UserRole } from "../types";
import { 
  Users, 
  Search, 
  ShieldAlert, 
  Laptop, 
  Smartphone, 
  CheckCircle, 
  XCircle, 
  UserMinus, 
  UserPlus, 
  Terminal,
  CircleAlert
} from "lucide-react";

interface UserGridProps {
  users: WorkspaceUser[];
  onRemoveDevice: (userId: string, deviceId: string) => Promise<void>;
  onAddUser: (userPayload: { name: string; email: string; role: UserRole; mfaEnabled: boolean; departments: string[] }) => Promise<void>;
}

export default function UserGrid({ users, onRemoveDevice, onAddUser }: UserGridProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<"ALL" | "ADMIN" | "EXTERNAL" | "DORMANT" | "NO_MFA">("ALL");
  const [expandedUser, setExpandedUser] = useState<string | null>(null);

  // New user modal/form simple inputs
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>(UserRole.STANDARD);
  const [newUserMfa, setNewUserMfa] = useState(true);
  const [newUserDept, setNewUserDept] = useState("Engineering");

  // Filtering users
  const filteredUsers = users.filter((u) => {
    // Search matching
    const searchLow = searchTerm.toLowerCase();
    const matchesSearch = u.name.toLowerCase().includes(searchLow) || u.email.toLowerCase().includes(searchLow);
    if (!matchesSearch) return false;

    // Attribute filters
    if (activeFilter === "ADMIN") return u.role !== UserRole.STANDARD;
    if (activeFilter === "EXTERNAL") return u.isExternal;
    if (activeFilter === "DORMANT") return u.isDormant;
    if (activeFilter === "NO_MFA") return !u.mfaEnabled;
    return true;
  });

  const handleSubmitUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) return;
    await onAddUser({
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      mfaEnabled: newUserMfa,
      departments: [newUserDept],
    });
    // Reset state
    setNewUserName("");
    setNewUserEmail("");
    setNewUserRole(UserRole.STANDARD);
    setShowAddForm(false);
  };

  const toggleExpand = (userId: string) => {
    setExpandedUser(expandedUser === userId ? null : userId);
  };

  return (
    <div className="bg-[#121215] rounded-xl border border-[#1F1F23] shadow-sm" id="user-grid-section">
      {/* Header controls */}
      <div className="p-5 border-b border-[#1F1F23] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2" id="user-grid-title">
            <Users className="h-5 w-5 text-amber-500" />
            Identity and Access Inventory
          </h3>
          <p className="text-xs text-gray-400 mt-1" id="user-grid-desc">
            Directly synced from GSuite Directory API. Evaluate administrative privilege levels and user credentials.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          id="btn-trigger-add-user"
          className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold rounded-lg flex items-center gap-2 transition cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          {showAddForm ? "Close Form" : "Create User Link"}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmitUser} className="p-5 bg-[#161619] border-b border-[#1F1F23] grid grid-cols-1 md:grid-cols-4 gap-4" id="form-add-user">
          <div>
            <label htmlFor="new-user-name" className="block text-xs font-semibold text-gray-400 mb-1">Full Name</label>
            <input
              type="text"
              id="new-user-name"
              required
              value={newUserName}
              placeholder="Liam Foster"
              onChange={(e) => setNewUserName(e.target.value)}
              className="w-full text-xs p-2.5 bg-[#1C1C21] text-white border border-[#2D2D33] rounded-lg outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <div>
            <label htmlFor="new-user-email" className="block text-xs font-semibold text-gray-400 mb-1">Email <span className="text-gray-500 font-normal">(external tags automatically)</span></label>
            <input
              type="email"
              id="new-user-email"
              required
              value={newUserEmail}
              placeholder="liam@domain.com"
              onChange={(e) => setNewUserEmail(e.target.value)}
              className="w-full text-xs p-2.5 bg-[#1C1C21] text-white border border-[#2D2D33] rounded-lg outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <div>
            <label htmlFor="new-user-role" className="block text-xs font-semibold text-gray-400 mb-1">Directory Role</label>
            <select
              id="new-user-role"
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as UserRole)}
              className="w-full text-xs p-2.5 bg-[#1C1C21] text-white border border-[#2D2D33] rounded-lg outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value={UserRole.STANDARD} className="bg-[#121215]">Standard User</option>
              <option value={UserRole.SUPER_ADMIN} className="bg-[#121215]">Super Admin (Restricting!)</option>
              <option value={UserRole.GROUP_ADMIN} className="bg-[#121215]">Group Admin Account</option>
              <option value={UserRole.USER_ADMIN} className="bg-[#121215]">User Administrator</option>
            </select>
          </div>
          <div className="flex flex-col justify-end">
            <div className="flex items-center gap-4 mb-2">
              <label htmlFor="new-user-mfa" className="text-xs font-semibold text-gray-400 flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  id="new-user-mfa"
                  checked={newUserMfa}
                  onChange={(e) => setNewUserMfa(e.target.checked)}
                  className="rounded border-[#2D2D33] bg-[#1C1C21] text-amber-500 focus:ring-amber-500"
                />
                Enforced MFA Enabled
              </label>
            </div>
            <button
              type="submit"
              id="btn-submit-user"
              className="w-full p-2 bg-[#2D2D33] hover:bg-[#3A3A42] border border-[#3A3A42]/50 text-white rounded-lg text-xs font-bold transition cursor-pointer"
            >
              Authorize Directory Sync
            </button>
          </div>
        </form>
      )}

      {/* User Quick Filters */}
      <div className="p-4 bg-[#161619] border-b border-[#1F1F23] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5" id="user-filter-bar">
          <button
            onClick={() => setActiveFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeFilter === "ALL" 
                ? "bg-[#252529] text-white border border-[#2D2D33] shadow" 
                : "text-gray-400 hover:text-white hover:bg-[#121215]/50"
            }`}
          >
            All Members ({users.length})
          </button>
          <button
            onClick={() => setActiveFilter("ADMIN")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeFilter === "ADMIN" 
                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow" 
                : "text-gray-400 hover:text-white hover:bg-[#121215]/50"
            }`}
          >
            Admins ({users.filter(u => u.role !== UserRole.STANDARD).length})
          </button>
          <button
            onClick={() => setActiveFilter("EXTERNAL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeFilter === "EXTERNAL" 
                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow" 
                : "text-gray-400 hover:text-white hover:bg-[#121215]/50"
            }`}
          >
            External Mail ({users.filter(u => u.isExternal).length})
          </button>
          <button
            onClick={() => setActiveFilter("DORMANT")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeFilter === "DORMANT" 
                ? "bg-[#2D2D33] text-gray-200 border border-[#3A3A40] shadow" 
                : "text-gray-400 hover:text-white hover:bg-[#121215]/50"
            }`}
          >
            Dormant &gt;90d ({users.filter(u => u.isDormant).length})
          </button>
          <button
            onClick={() => setActiveFilter("NO_MFA")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeFilter === "NO_MFA" 
                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow" 
                : "text-gray-400 hover:text-white hover:bg-[#121215]/50"
            }`}
          >
            MFA Disabled ({users.filter(u => !u.mfaEnabled).length})
          </button>
        </div>

        <div className="relative w-full sm:w-64" id="user-search-wrapper">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search email or directory..."
            value={searchTerm}
            id="input-user-search"
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-[#1C1C21] text-gray-200 border border-[#2D2D33] rounded-lg text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Grid List */}
      <div className="divide-y divide-[#1F1F23]" id="users-items-list">
        {filteredUsers.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm italic">
            No Workspace personnel matched active filters.
          </div>
        ) : (
          filteredUsers.map((user) => {
            const isSuper = user.role === UserRole.SUPER_ADMIN;
            const isHighRisk = user.riskScore >= 60;
            
            return (
              <div key={user.id} className="p-4 hover:bg-[#161619]/40 transition">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  
                  {/* General Profile Info */}
                  <div className="flex items-center gap-3">
                    <img 
                      src={user.avatar} 
                      alt={user.name} 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`;
                      }}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full border border-[#2D2D33] object-cover bg-[#1C1C21]" 
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm">{user.name}</span>
                        {isSuper && (
                          <span className="px-1.5 py-0.5 bg-rose-500/10 text-rose-400 font-mono text-[10px] uppercase font-bold rounded border border-rose-500/25">
                            Super Admin
                          </span>
                        )}
                        {user.isExternal && (
                          <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-400 font-semibold text-[10px] rounded border border-amber-500/20">
                            External Contractor
                          </span>
                        )}
                        {user.isDormant && (
                          <span className="px-1.5 py-0.5 bg-[#2D2D33] text-gray-400 font-semibold text-[10px] rounded border border-[#3A3A40]">
                            Dormant
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">{user.email}</p>
                    </div>
                  </div>

                  {/* Attributes and Specs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 items-center gap-4 text-xs">
                    {/* Role / Dept */}
                    <div>
                      <span className="text-gray-500 block mb-0.5 text-[10px] uppercase font-bold">Group Role</span>
                      <span className="font-semibold text-gray-200">
                        {user.role === UserRole.STANDARD ? "Standard Employee" : user.role.replace("_", " ")}
                      </span>
                    </div>

                    {/* MFA Security */}
                    <div>
                      <span className="text-gray-500 block mb-0.5 text-[10px] uppercase font-bold">MFA Status</span>
                      <span className="flex items-center gap-1 font-semibold">
                        {user.mfaEnabled ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" /> 2FA Active
                          </span>
                        ) : (
                          <span className="text-rose-400 flex items-center gap-1 font-bold">
                            <XCircle className="h-3.5 w-3.5" /> Disabled!
                          </span>
                        )}
                      </span>
                    </div>

                    {/* Risk Rating */}
                    <div>
                      <span className="text-gray-500 block mb-0.5 text-[10px] uppercase font-bold">Compliance Risk</span>
                      <span className="flex items-center gap-1.5">
                        <div className="w-12 bg-[#2D2D33] rounded-full h-2 overflow-hidden">
                          <div 
                            className={`h-full ${isHighRisk ? "bg-rose-500" : user.riskScore > 20 ? "bg-amber-500" : "bg-emerald-500"}`}
                            style={{ width: `${user.riskScore}%` }}
                          ></div>
                        </div>
                        <span className={`font-mono font-bold ${isHighRisk ? "text-rose-400" : "text-gray-400"}`}>
                          {user.riskScore}
                        </span>
                      </span>
                    </div>

                    {/* Devices & Toggle button */}
                    <div className="text-right sm:text-left">
                      <span className="text-gray-500 block mb-0.5 text-[10px] uppercase font-bold">Device Auditing</span>
                      <button
                        onClick={() => toggleExpand(user.id)}
                        className="text-[11px] font-semibold text-amber-500 hover:text-amber-400 underline cursor-pointer"
                      >
                        {user.devices.length} registered ({user.devices.filter(d => d.status === "STALE" || d.status === "SUSPICIOUS" || d.status === "UNMANAGED").length} hazardous)
                      </button>
                    </div>
                  </div>

                </div>

                {/* Sub-Panel: Hardware Devices list */}
                {expandedUser === user.id && (
                  <div className="mt-4 p-4 bg-[#161619] rounded-lg border border-[#2D2D33] text-xs text-gray-300 animate-fadeIn">
                    <div className="flex items-center justify-between mb-3 border-b border-[#2D2D33] pb-1.5">
                      <span className="font-bold text-gray-200 flex items-center gap-1.5">
                        <Terminal className="h-4 w-4 text-amber-500" />
                        GSuite Mobile &amp; Endpoint Security Records for {user.name}
                      </span>
                      <span className="text-gray-500 text-[10px]">Audit Log Trace Code: GWD-302</span>
                    </div>
                    {user.devices.length === 0 ? (
                      <p className="p-3 text-gray-500 text-center bg-[#121215] rounded border border-dashed border-[#2D2D33]">
                        No registered laptop hardware or mobile devices detected. Users authenticate only via web sessions.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {user.devices.map((dev) => {
                          const isMobile = dev.os.toLowerCase().includes("ios") || dev.os.toLowerCase().includes("android");
                          const isRisky = dev.status === "STALE" || dev.status === "UNMANAGED" || dev.status === "SUSPICIOUS";
                          
                          return (
                            <div key={dev.id} className="bg-[#121215] p-3 rounded border border-[#2D2D33] flex items-center justify-between gap-4">
                              <div className="flex items-center gap-2.5">
                                <div className="p-2 bg-[#1C1C21] text-gray-400 rounded">
                                  {isMobile ? <Smartphone className="h-4 w-4" /> : <Laptop className="h-4 w-4" />}
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-semibold text-white">{dev.name}</span>
                                    {isRisky && (
                                      <span className="px-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/25 font-bold text-[9px] uppercase rounded">
                                        {dev.status}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-gray-500 font-mono">OS: {dev.os} | Sync: {dev.lastActive.replace("T", " ")}</p>
                                </div>
                              </div>

                              <button
                                onClick={async () => {
                                  if (window.confirm(`Formally revoke access policy for ${dev.name}? This will invalidate active Workspace session cookies on this terminal.`)) {
                                    await onRemoveDevice(user.id, dev.id);
                                  }
                                }}
                                className="p-1 px-2.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 rounded text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                              >
                                <UserMinus className="h-3 w-3" /> Revoke Token
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
