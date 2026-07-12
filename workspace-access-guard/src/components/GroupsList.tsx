/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { WorkspaceGroup, GroupMember } from "../types";
import { 
  FolderLock, 
  CircleAlert, 
  UserPlus, 
  X, 
  ShieldAlert, 
  UserCheck, 
  Trash2,
  Mail,
  Users
} from "lucide-react";

interface GroupsListProps {
  groups: WorkspaceGroup[];
  onAddMember: (groupId: string, memberPayload: GroupMember) => Promise<void>;
  onRemoveMember: (groupId: string, email: string) => Promise<void>;
}

export default function GroupsList({ groups, onAddMember, onRemoveMember }: GroupsListProps) {
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  
  // Member additions simple controls
  const [addingToGroupId, setAddingToGroupId] = useState<string | null>(null);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberExternal, setNewMemberExternal] = useState(false);
  const [newMemberRole, setNewMemberRole] = useState<"MEMBER" | "MANAGER">("MEMBER");

  const toggleExpand = (groupId: string) => {
    setExpandedGroup(expandedGroup === groupId ? null : groupId);
    setAddingToGroupId(null);
  };

  const handleAddMemberSubmit = async (e: React.FormEvent, groupId: string) => {
    e.preventDefault();
    if (!newMemberEmail || !newMemberName) return;

    await onAddMember(groupId, {
      name: newMemberName,
      email: newMemberEmail,
      isExternal: newMemberExternal,
      role: newMemberRole,
    });

    // Reset inputs
    setNewMemberName("");
    setNewMemberEmail("");
    setNewMemberExternal(false);
    setAddingToGroupId(null);
  };

  return (
    <div className="bg-[#121215] rounded-xl border border-[#1F1F23]" id="groups-list-section">
      <div className="p-5 border-b border-[#1F1F23]">
        <h3 className="text-lg font-bold text-white flex items-center gap-2" id="groups-title">
          <FolderLock className="h-5 w-5 text-amber-500" />
          Workspace Distribution &amp; Security Groups
        </h3>
        <p className="text-xs text-gray-400 mt-1" id="groups-desc">
          Monitor access to strict, domain-restricted accounts. External accounts sharing administrative endpoints violate SOC-2 guidelines.
        </p>
      </div>

      <div className="divide-y divide-[#1F1F23]" id="groups-expansion-grid">
        {groups.map((group) => {
          const isHighRisk = group.riskLevel === "HIGH" || group.externalCount > 0;
          const isExpanded = expandedGroup === group.id;

          return (
            <div key={group.id} className="p-5 hover:bg-[#161619]/30 transition animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Left meta info */}
                <div className="max-w-md">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-bold text-white">{group.name}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isHighRisk ? "bg-rose-500/10 text-rose-400 border-rose-500/25" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                    }`}>
                      {group.riskLevel} RISK
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-mono mt-0.5 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 inline text-amber-500" />
                    {group.email}
                  </p>
                  <p className="text-xs text-gray-400 mt-2 italic">
                    "{group.description}"
                  </p>
                </div>

                {/* Right stats and controls */}
                <div className="flex items-center gap-4 shrink-0 justify-between md:justify-end">
                  <div className="flex items-center gap-5 text-xs text-gray-400">
                    <div className="text-center">
                      <span className="block font-mono font-bold text-white text-sm">{group.membersCount}</span>
                      <span className="text-gray-500 text-[10px] uppercase font-bold">Total Members</span>
                    </div>
                    <div className="h-5 w-px bg-[#1F1F23]"></div>
                    <div className="text-center">
                      <span className={`block font-mono font-bold text-sm ${group.externalCount > 0 ? "text-amber-500 animate-pulse" : "text-gray-400"}`}>
                        {group.externalCount}
                      </span>
                      <span className="text-gray-500 text-[10px] uppercase font-bold">External domains</span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleExpand(group.id)}
                    className="p-1 px-3 border border-[#2D2D33] bg-[#1F1F23] hover:bg-[#2D2D33] text-gray-300 hover:text-white hover:border-amber-500 text-xs font-semibold rounded-lg shadow-sm transition cursor-pointer"
                  >
                    {isExpanded ? "Collapse Audit" : "Audit Access"}
                  </button>
                </div>
              </div>

              {/* Expand panel (Audits) */}
              {isExpanded && (
                <div className="mt-4 p-5 bg-[#161619] rounded-lg border border-[#2D2D33] animate-slideDown text-gray-300">
                  <div className="flex items-center justify-between border-b border-[#2D2D33] pb-2 mb-3">
                    <span className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-gray-400" />
                      Security Signatories List
                    </span>
                    <button
                      onClick={() => setAddingToGroupId(addingToGroupId === group.id ? null : group.id)}
                      className="text-xs text-amber-500 hover:text-amber-400 font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5" /> Direct Enroll member
                    </button>
                  </div>

                  {/* Add direct enroll forms */}
                  {addingToGroupId === group.id && (
                    <form onSubmit={(e) => handleAddMemberSubmit(e, group.id)} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-[#1C1C21] p-4 rounded-lg border border-[#2D2D33] shadow-sm mb-4">
                      <div>
                        <label htmlFor="new-member-name" className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Worker Name</label>
                        <input
                          type="text"
                          required
                          id="new-member-name"
                          placeholder="Alice Chen"
                          value={newMemberName}
                          onChange={(e) => setNewMemberName(e.target.value)}
                          className="w-full text-xs p-2 bg-[#121215] border border-[#2D2D33] rounded outline-none focus:border-amber-500 text-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="new-member-email" className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Email <span className="text-gray-500 font-normal">(external tags automatically)</span></label>
                        <input
                          type="email"
                          required
                          id="new-member-email"
                          placeholder="alice@gmail.com"
                          value={newMemberEmail}
                          onChange={(e) => {
                            setNewMemberEmail(e.target.value);
                            setNewMemberExternal(!e.target.value.endsWith("@" + group.email.split("@")[1]));
                          }}
                          className="w-full text-xs p-2 bg-[#121215] border border-[#2D2D33] rounded outline-none focus:border-amber-500 text-white"
                        />
                      </div>
                      <div className="flex items-center gap-4 py-2">
                        <label htmlFor="chk-member-external" className="flex items-center gap-1.5 text-xs text-gray-400 font-semibold mt-3.5 cursor-pointer">
                          <input
                            type="checkbox"
                            id="chk-member-external"
                            checked={newMemberExternal}
                            onChange={(e) => setNewMemberExternal(e.target.checked)}
                            className="rounded border-[#2D2D33] bg-[#121215] text-amber-500 focus:ring-amber-500"
                          />
                          Is External contractor
                        </label>
                      </div>
                      <div className="flex items-end">
                        <button
                          type="submit"
                          id="btn-confirm-add-group-member"
                          className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-black rounded text-xs font-bold transition shadow cursor-pointer"
                        >
                          Enroll Member
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List members */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {group.members.map((member) => (
                      <div key={member.email} className={`p-3 rounded bg-[#121215] border flex items-center justify-between gap-4 ${
                        member.isExternal ? "border-amber-500/20 hover:bg-amber-500/5" : "border-[#2D2D33] hover:bg-white/5"
                      }`}>
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded ${member.isExternal ? "bg-amber-500/10 text-amber-500" : "bg-[#1F1F23] text-gray-200"}`}>
                            {member.role === "OWNER" ? <UserCheck className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-white text-xs">{member.name}</span>
                              <span className="text-[10px] bg-[#1F1F23] text-gray-400 font-mono px-1.5 py-0.5 rounded uppercase border border-[#2D2D33]">
                                {member.role}
                              </span>
                              {member.isExternal && (
                                <span className="px-1.5 py-0.5 bg-rose-500/15 text-rose-400 font-bold text-[9px] uppercase rounded animate-pulse border border-rose-500/25">
                                  EXTERNAL RISK
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500 font-mono mt-0.5">{member.email}</p>
                          </div>
                        </div>

                        <button
                          onClick={async () => {
                            if (window.confirm(`Formally remove ${member.name} from direct access distribution list for ${group.name}?`)) {
                              await onRemoveMember(group.id, member.email);
                            }
                          }}
                          className="p-1.5 text-gray-500 hover:text-rose-400 rounded transition cursor-pointer"
                          title="Evict Member list"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {group.externalCount > 0 && (
                    <div className="mt-4 p-3 bg-rose-500/5 text-rose-200 rounded border border-rose-500/15 text-xs flex items-start gap-2">
                      <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5 animate-bounce" />
                      <div>
                        <strong>SOC-2 Access Controls Warning:</strong> External collaborator emails identified. Ensure non-disclosures (NDAs) are actively logged. Access reviews must occur at minimum quarterly interval.
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
