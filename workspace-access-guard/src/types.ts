/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  GROUP_ADMIN = "GROUP_ADMIN",
  USER_ADMIN = "USER_ADMIN",
  STANDARD = "STANDARD",
}

export interface UserDevice {
  id: string;
  name: string;
  os: string;
  status: "ACTIVE" | "STALE" | "UNMANAGED" | "SUSPICIOUS";
  lastActive: string;
}

export interface WorkspaceUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  isDormant: boolean;
  isExternal: boolean;
  lastLogin: string;
  mfaEnabled: boolean;
  riskScore: number;
  departments: string[];
  devices: UserDevice[];
}

export interface GroupMember {
  email: string;
  name: string;
  isExternal: boolean;
  role: "OWNER" | "MANAGER" | "MEMBER";
}

export interface WorkspaceGroup {
  id: string;
  name: string;
  email: string;
  description: string;
  membersCount: number;
  externalCount: number;
  isSensitive: boolean;
  riskLevel: "HIGH" | "MEDIUM" | "LOW";
  members: GroupMember[];
}

export interface OAuthScope {
  scope: string;
  description: string;
  riskLevel: "HIGH" | "MEDIUM" | "LOW";
}

export interface OAuthApp {
  id: string;
  name: string;
  description: string;
  logo: string;
  scopes: OAuthScope[];
  status: "APPROVED" | "REVOKED" | "UNDER_REVIEW";
  riskScore: number; // 0-100
  riskLevel: "HIGH" | "MEDIUM" | "LOW";
  authorizedUsersCount: number;
  authorizedBy: string;
  dateAuthorized: string;
}

export interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  status: "ACTIVE" | "RESOLVED" | "DISMISSED";
  category: "IMPOSSIBLE_TRAVEL" | "FAILED_LOGIN" | "PRIVILEGE_ESCALATION" | "SUSPICIOUS_MFA" | "OAUTH_ABUSE";
  timestamp: string;
  location?: string;
  ipAddress?: string;
  targetUser?: string;
}

export interface ReviewItem {
  id: string;
  text: string;
  checked: boolean;
  checkedBy?: string;
}

export interface ComplianceReview {
  id: string;
  title: string;
  type: "ADMIN_REVIEW" | "EXTERNAL_USER_REVIEW" | "DORMANT_USER_REVIEW" | "OAUTH_APP_REVIEW";
  status: "PENDING" | "SIGNED_OFF";
  reviewer: string;
  dueDate: string;
  signedAt?: string;
  signedBy?: string;
  notes?: string;
  checklist: ReviewItem[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  category: "LOGIN" | "ADMIN_RECOVERY" | "GROUP_CHANGE" | "OAUTH_GRANT" | "ROLE_REASSIGN" | "DEVICE_ACTIVITY";
  ipAddress: string;
  location: string;
  severe: boolean;
  os: string;
  browser: string;
  details: string;
}

export interface TenantSimulation {
  id: string;
  name: string;
  employeeCount: number;
  industry: string;
  complianceLevel: string;
  domain: string;
}
