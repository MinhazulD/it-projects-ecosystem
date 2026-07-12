/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { 
  WorkspaceUser, 
  WorkspaceGroup, 
  OAuthApp, 
  SecurityIncident, 
  ComplianceReview, 
  AuditLog, 
  UserRole,
  TenantSimulation
} from "./src/types.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client to prevent crash if key is missing
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      geminiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return geminiClient;
}

// Tenancies data definitions and simulations
const TENANTS: Record<string, TenantSimulation> = {
  "biopharma": {
    id: "biopharma",
    name: "BioPharma Tech Corp",
    employeeCount: 45,
    industry: "Biotech & Pharmaceuticals",
    complianceLevel: "HIPAA & SOC 2",
    domain: "biopharmatech.co",
  },
  "horizon": {
    id: "horizon",
    name: "Horizon Alpha Capital",
    employeeCount: 18,
    industry: "FINTECH & Venture Hedge",
    complianceLevel: "ISO 27001 & SOC 2",
    domain: "horizon-hedge.com",
  },
  "pinnacle": {
    id: "pinnacle",
    name: "Pinnacle Tax & Law Associates",
    employeeCount: 75,
    industry: "Professional Legal & Financial",
    complianceLevel: "FTC Safeguards & SOC 2",
    domain: "pinnaclepartners.corp",
  },
};

// Current active tenant ID
let currentTenantId = "biopharma";

// In-Memory Database initialized dynamically per tenant
interface TenantState {
  users: WorkspaceUser[];
  groups: WorkspaceGroup[];
  oauthApps: OAuthApp[];
  incidents: SecurityIncident[];
  reviews: ComplianceReview[];
  auditLogs: AuditLog[];
}

const tenantStates: Record<string, TenantState> = {
  "biopharma": {
    users: [
      {
        id: "usr1",
        name: "Sarah Jenkins",
        email: "sarah.jenkins@biopharmatech.co",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
        role: UserRole.SUPER_ADMIN,
        isDormant: false,
        isExternal: false,
        lastLogin: "2026-06-20T18:45:00-07:00",
        mfaEnabled: true,
        riskScore: 12,
        departments: ["IT", "Security", "Operations"],
        devices: [
          { id: "dev1", name: "Sarah's MacBook Pro 16", os: "macOS 14.1", status: "ACTIVE", lastActive: "2026-06-20T18:45:00" },
          { id: "dev2", name: "iPhone 15 Pro", os: "iOS 17.2", status: "ACTIVE", lastActive: "2026-06-20T18:32:00" },
        ],
      },
      {
        id: "usr2",
        name: "Marcus Zhao",
        email: "marcus.zhao@biopharmatech.co",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
        role: UserRole.SUPER_ADMIN,
        isDormant: true, // RISK: Dormant Admin!
        isExternal: false,
        lastLogin: "2026-02-12T09:15:00-07:00",
        mfaEnabled: true,
        riskScore: 78,
        departments: ["Research & Dev", "Clinical"],
        devices: [
          { id: "dev3", name: "Marcus Windows Workstation", os: "Windows 10 Pro", status: "STALE", lastActive: "2026-02-12T09:15:00" },
        ],
      },
      {
        id: "usr3",
        name: "Dave Miller (Contractor)",
        email: "dave.miller.external@gmail.com", // RISK: External Admin or user in core groups
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
        role: UserRole.STANDARD,
        isDormant: false,
        isExternal: true,
        lastLogin: "2026-06-20T20:10:00-07:00",
        mfaEnabled: false, // RISK: MFA disabled for external user!
        riskScore: 85,
        departments: ["Consulting", "Clinical Studies"],
        devices: [
          { id: "dev4", name: "Dave Personal PC", os: "Windows 11 Home", status: "UNMANAGED", lastActive: "2026-06-20T20:10:00" },
        ],
      },
      {
        id: "usr4",
        name: "Elena Rostova",
        email: "elena.rostova@biopharmatech.co",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
        role: UserRole.GROUP_ADMIN,
        isDormant: false,
        isExternal: false,
        lastLogin: "2026-06-20T11:05:00-07:00",
        mfaEnabled: true,
        riskScore: 24,
        departments: ["Biochemistry", "HR"],
        devices: [
          { id: "dev5", name: "Elena ThinkPad T14", os: "Ubuntu Linux 22.04", status: "ACTIVE", lastActive: "2026-06-20T11:05:00" },
        ],
      },
      {
        id: "usr5",
        name: "Robert McEvoy",
        email: "robert.mcevoy@biopharmatech.co",
        avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150",
        role: UserRole.STANDARD,
        isDormant: false,
        isExternal: false,
        lastLogin: "2026-06-20T03:15:00-07:00", // RISK: Suspicious after-hours activity
        mfaEnabled: true,
        riskScore: 65,
        departments: ["Finance"],
        devices: [
          { id: "dev6", name: "Finance Desktop OS", os: "Windows 10 Enterprise", status: "ACTIVE", lastActive: "2026-06-20T03:15:00" },
          { id: "dev7", name: "Unknown Android Phone", os: "Android 12", status: "SUSPICIOUS", lastActive: "2026-06-19T21:44:00" },
        ],
      },
    ],
    groups: [
      {
        id: "grp1",
        name: "All Super Admins",
        email: "superadmins@biopharmatech.co",
        description: "Core administrative role holders; full permissions to access raw GSuite data.",
        membersCount: 2,
        externalCount: 0,
        isSensitive: true,
        riskLevel: "HIGH",
        members: [
          { email: "sarah.jenkins@biopharmatech.co", name: "Sarah Jenkins", isExternal: false, role: "OWNER" },
          { email: "marcus.zhao@biopharmatech.co", name: "Marcus Zhao", isExternal: false, role: "MEMBER" },
        ],
      },
      {
        id: "grp2",
        name: "Financial Data & Auditing",
        email: "finance-audit@biopharmatech.co",
        description: "Handles patent finances, billing data, clinical cost-benefit reports.",
        membersCount: 3,
        externalCount: 1, // RISK: External user in finance group!
        isSensitive: true,
        riskLevel: "HIGH",
        members: [
          { email: "sarah.jenkins@biopharmatech.co", name: "Sarah Jenkins", isExternal: false, role: "OWNER" },
          { email: "robert.mcevoy@biopharmatech.co", name: "Robert McEvoy", isExternal: false, role: "MEMBER" },
          { email: "dave.miller.external@gmail.com", name: "Dave Miller (Contractor)", isExternal: true, role: "MEMBER" },
        ],
      },
      {
        id: "grp3",
        name: "Biochemical Patents & Drugs",
        email: "patents-clinical@biopharmatech.co",
        description: "Shared workspace for molecules under intellectual property protection.",
        membersCount: 3,
        externalCount: 1,
        isSensitive: true,
        riskLevel: "MEDIUM",
        members: [
          { email: "marcus.zhao@biopharmatech.co", name: "Marcus Zhao", isExternal: false, role: "MEMBER" },
          { email: "elena.rostova@biopharmatech.co", name: "Elena Rostova", isExternal: false, role: "OWNER" },
          { email: "dave.miller.external@gmail.com", name: "Dave Miller (Contractor)", isExternal: true, role: "MEMBER" },
        ],
      },
    ],
    oauthApps: [
      {
        id: "app1",
        name: "SmartGCal Scheduler AI",
        description: "Reads corporate calendar appointments, dynamically updates meeting links.",
        logo: "📅",
        scopes: [
          { scope: "https://www.googleapis.com/auth/calendar", description: "Read, edit, share, and delete calendars", riskLevel: "HIGH" },
          { scope: "https://www.googleapis.com/auth/userinfo.email", description: "View email address", riskLevel: "LOW" },
        ],
        status: "APPROVED",
        riskScore: 72,
        riskLevel: "HIGH",
        authorizedUsersCount: 12,
        authorizedBy: "marcus.zhao@biopharmatech.co",
        dateAuthorized: "2025-11-20",
      },
      {
        id: "app2",
        name: "Easy PDF Mailer Fusion",
        description: "Merges documents into Gmail attachments and emails clinical reports out.",
        logo: "✉️",
        scopes: [
          { scope: "https://www.googleapis.com/auth/gmail.send", description: "Send email on your behalf", riskLevel: "HIGH" },
          { scope: "https://www.googleapis.com/auth/drive.readonly", description: "Read files in Google Drive", riskLevel: "MEDIUM" },
        ],
        status: "UNDER_REVIEW", // RISK: Critical permission app not yet certified
        riskScore: 88,
        riskLevel: "HIGH",
        authorizedUsersCount: 3,
        authorizedBy: "robert.mcevoy@biopharmatech.co",
        dateAuthorized: "2026-05-18",
      },
      {
        id: "app3",
        name: "Workspace Theme customizer",
        description: "Enforces neat dark mode gradients across the active GSuite pages.",
        logo: "🎨",
        scopes: [
          { scope: "https://www.googleapis.com/auth/userinfo.profile", description: "View profile photos/names", riskLevel: "LOW" },
        ],
        status: "APPROVED",
        riskScore: 10,
        riskLevel: "LOW",
        authorizedUsersCount: 18,
        authorizedBy: "sarah.jenkins@biopharmatech.co",
        dateAuthorized: "2025-08-11",
      },
    ],
    incidents: [
      {
        id: "inc1",
        title: "Impossible Travel Log",
        description: "Administrative profile Sarah Jenkins authenticated within 1.5 hours from Lagos, Nigeria and New York, USA.",
        severity: "CRITICAL",
        status: "ACTIVE",
        category: "IMPOSSIBLE_TRAVEL",
        timestamp: "2026-06-20T20:15:00-07:00",
        location: "Lagos, Nigeria",
        ipAddress: "102.89.23.45",
        targetUser: "sarah.jenkins@biopharmatech.co",
      },
      {
        id: "inc2",
        title: "Dormant Super Admin Login",
        description: "Marcus Zhao has logged in after 128 days of inactivity. Security policy recommends administrative credential recycling.",
        severity: "HIGH",
        status: "ACTIVE",
        category: "FAILED_LOGIN",
        timestamp: "2026-06-20T19:30:00-07:00",
        location: "Seoul, South Korea",
        ipAddress: "210.123.44.89",
        targetUser: "marcus.zhao@biopharmatech.co",
      },
      {
        id: "inc3",
        title: "Privilege Escalation Warning",
        description: "External email dave.miller.external@gmail.com was added to a highly restricted finance group finance-audit@biopharmatech.co.",
        severity: "HIGH",
        status: "RESOLVED",
        category: "PRIVILEGE_ESCALATION",
        timestamp: "2026-06-18T14:22:00-07:00",
        targetUser: "dave.miller.external@gmail.com",
      },
    ],
    reviews: [
      {
        id: "rev1",
        title: "Q2 GSuite Super Admins Audit",
        type: "ADMIN_REVIEW",
        status: "PENDING",
        reviewer: "Sarah Jenkins (CISO)",
        dueDate: "2026-06-30",
        checklist: [
          { id: "rev1_1", text: "Inspect all SUPER_ADMIN accounts. Ensure dormant credentials (like Marcus Zhao) are disabled if departed.", checked: false },
          { id: "rev1_2", text: "Validate that all Super Admins have mandatory MFA enabled on current hardware keys.", checked: true },
          { id: "rev1_3", text: "Confirm that no Admin Recovery key is loaded onto standard personal email domains.", checked: false },
        ],
      },
      {
        id: "rev2",
        title: "External Collaborative Access Sweep",
        type: "EXTERNAL_USER_REVIEW",
        status: "SIGNED_OFF",
        reviewer: "Sarah Jenkins (CISO)",
        dueDate: "2026-06-15",
        signedAt: "2026-06-14T10:11:00-07:00",
        signedBy: "sarah.jenkins@biopharmatech.co",
        notes: "I personally reviewed dave.miller.external@gmail.com. Access is required for clinical biochemistry pipelines until clinical trial stage-3 concludes.",
        checklist: [
          { id: "rev2_1", text: "Identify all external Gmail domains in finance or patent databases.", checked: true, checkedBy: "sarah.jenkins@biopharmatech.co" },
          { id: "rev2_2", text: "Validate contractors with relevant NDA contracts on active records.", checked: true, checkedBy: "sarah.jenkins@biopharmatech.co" },
        ],
      },
    ],
    auditLogs: [
      { id: "ald1", timestamp: "2026-06-20T20:15:00-07:00", actor: "sarah.jenkins@biopharmatech.co", action: "User Login", category: "LOGIN", ipAddress: "102.89.23.45", location: "Lagos, Nigeria", severe: true, os: "macOS", browser: "Chrome", details: "MFA bypassed via trusted device flag." },
      { id: "ald2", timestamp: "2026-06-20T19:30:00-07:00", actor: "marcus.zhao@biopharmatech.co", action: "User Login", category: "LOGIN", ipAddress: "210.123.44.89", location: "Seoul, South Korea", severe: true, os: "Windows 10", browser: "Firefox", details: "Dormant admin login. First connection in 128 days." },
      { id: "ald3", timestamp: "2026-06-20T18:32:00-07:00", actor: "sarah.jenkins@biopharmatech.co", action: "User Login", category: "LOGIN", ipAddress: "192.16.43.10", location: "New York, USA", severe: false, os: "macOS", browser: "Safari", details: "Standard corporate IP connection." },
      { id: "ald4", timestamp: "2026-06-18T14:22:00-07:00", actor: "sarah.jenkins@biopharmatech.co", action: "Add Group Member", category: "GROUP_CHANGE", ipAddress: "192.16.43.10", location: "New York, USA", severe: true, os: "macOS", browser: "Safari", details: "Added dave.miller.external@gmail.com into finance-audit@biopharmatech.co" },
      { id: "ald5", timestamp: "2026-06-17T09:12:00-07:00", actor: "robert.mcevoy@biopharmatech.co", action: "Grant OAuth Scope", category: "OAUTH_GRANT", ipAddress: "192.1.4.15", location: "Philadelphia, USA", severe: true, os: "Windows 10", browser: "Edge", details: "Authorized Easy PDF Mailer Fusion to send emails on their behalf." },
    ],
  },
  "horizon": {
    users: [
      {
        id: "hz_u1",
        name: "Alex Sterling (CISO & LP)",
        email: "alex@horizon-hedge.com",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
        role: UserRole.SUPER_ADMIN,
        isDormant: false,
        isExternal: false,
        lastLogin: "2026-06-20T20:50:00-07:00",
        mfaEnabled: true,
        riskScore: 5,
        departments: ["Compliance", "Fund Management"],
        devices: [
          { id: "hz_d1", name: "Alex Macbook Air M2", os: "macOS 14", status: "ACTIVE", lastActive: "2026-06-20T20:50:00" },
        ],
      },
      {
        id: "hz_u2",
        name: "Gillian Vance",
        email: "gillian@horizon-hedge.com",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
        role: UserRole.SUPER_ADMIN,
        isDormant: false,
        isExternal: false,
        lastLogin: "2026-06-20T17:15:00-07:00",
        mfaEnabled: true,
        riskScore: 28,
        departments: ["Quantitative Trading"],
        devices: [
          { id: "hz_d2", name: "Gillian Linux Thinkstation", os: "Arch Linux", status: "ACTIVE", lastActive: "2026-06-20T17:15:00" },
          { id: "hz_d3", name: "Unknown iPad OS", os: "iPadOS 17", status: "SUSPICIOUS", lastActive: "2026-06-18T10:14:00" },
        ],
      },
      {
        id: "hz_u3",
        name: "Pradeep Patel (Partner)",
        email: "pradeep@horizon-hedge.com",
        avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
        role: UserRole.STANDARD,
        isDormant: false,
        isExternal: false,
        lastLogin: "2026-06-19T14:22:00-07:00",
        mfaEnabled: false, // RISK: Funding lead has no MFA!
        riskScore: 72,
        departments: ["Investor Relations"],
        devices: [
          { id: "hz_d4", name: "Pradeep Laptop", os: "Windows 11 Home", status: "UNMANAGED", lastActive: "2026-06-19T14:22:00" },
        ],
      },
    ],
    groups: [
      {
        id: "hz_g1",
        name: "Financial Wire Authorizations",
        email: "wire-auth@horizon-hedge.com",
        description: "Strict distribution list for multi-signatory capital disbursements.",
        membersCount: 2,
        externalCount: 0,
        isSensitive: true,
        riskLevel: "HIGH",
        members: [
          { email: "alex@horizon-hedge.com", name: "Alex Sterling", isExternal: false, role: "OWNER" },
          { email: "gillian@horizon-hedge.com", name: "Gillian Vance", isExternal: false, role: "MEMBER" },
        ],
      },
    ],
    oauthApps: [
      {
        id: "hz_o1",
        name: "QuickWire Automation Extension",
        description: "Formats and aggregates transaction metadata straight to GSheets.",
        logo: "💸",
        scopes: [
          { scope: "https://www.googleapis.com/auth/spreadsheets", description: "Write spreadsheet cells", riskLevel: "HIGH" },
        ],
        status: "APPROVED",
        riskScore: 68,
        riskLevel: "MEDIUM",
        authorizedUsersCount: 2,
        authorizedBy: "gillian@horizon-hedge.com",
        dateAuthorized: "2026-01-10",
      },
    ],
    incidents: [
      {
        id: "hz_i1",
        title: "No-MFA Executive login",
        description: "Partner Pradeep Patel (Investor Relations) completed authentication from a standard residential IP without an MFA prompt.",
        severity: "HIGH",
        status: "ACTIVE",
        category: "SUSPICIOUS_MFA",
        timestamp: "2026-06-19T14:22:00-07:00",
        ipAddress: "73.12.98.24",
        targetUser: "pradeep@horizon-hedge.com",
      },
    ],
    reviews: [
      {
        id: "hz_r1",
        title: "ISO 27001 Access Sign-off",
        type: "ADMIN_REVIEW",
        status: "PENDING",
        reviewer: "Alex Sterling",
        dueDate: "2026-06-25",
        checklist: [
          { id: "hz_r1_1", text: "Validate zero external collaborators have access to the wire-auth@ distribution.", checked: true },
          { id: "hz_r1_2", text: "Check that all quant servers connect via secure domain policies.", checked: false },
        ],
      },
    ],
    auditLogs: [
      { id: "hz_a1", timestamp: "2026-06-20T20:50:00-07:00", actor: "alex@horizon-hedge.com", action: "User Login", category: "LOGIN", ipAddress: "198.51.100.12", location: "San Francisco, USA", severe: false, os: "macOS", browser: "Chrome", details: "MFA challenge succeeded" },
      { id: "hz_a2", timestamp: "2026-06-19T14:22:00-07:00", actor: "pradeep@horizon-hedge.com", action: "User Login", category: "LOGIN", ipAddress: "73.12.98.24", location: "Boston, USA", severe: true, os: "Windows 11", browser: "Chrome", details: "Succeeded without MFA verification (MFA disabled in user settings)" },
    ],
  },
  "pinnacle": {
    users: [
      {
        id: "pn_u1",
        name: "Jane Pinnacle (Managing Partner)",
        email: "jane@pinnaclepartners.corp",
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
        role: UserRole.SUPER_ADMIN,
        isDormant: false,
        isExternal: false,
        lastLogin: "2026-06-20T20:30:00-07:00",
        mfaEnabled: true,
        riskScore: 8,
        departments: ["Executive Committee"],
        devices: [
          { id: "pn_d1", name: "Jane HP Elitebook", os: "Windows 11 Pro", status: "ACTIVE", lastActive: "2026-06-20T20:30:00" },
        ],
      },
      {
        id: "pn_u2",
        name: "Tom Harrison (Internal Auditor)",
        email: "tom.harrison@pinnaclepartners.corp",
        avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150",
        role: UserRole.USER_ADMIN,
        isDormant: false,
        isExternal: false,
        lastLogin: "2026-06-20T19:12:00-07:00",
        mfaEnabled: true,
        riskScore: 15,
        departments: ["Internal Audit"],
        devices: [
          { id: "pn_d2", name: "Tom ThinkPad", os: "Windows 10", status: "ACTIVE", lastActive: "2026-06-20T19:12:00" },
        ],
      },
      {
        id: "pn_u3",
        name: "Temporary Tax Intern (Expiring)",
        email: "tax.intern.004@pinnaclepartners.corp",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        role: UserRole.STANDARD,
        isDormant: false,
        isExternal: false,
        lastLogin: "2026-06-19T23:55:00-07:00",
        mfaEnabled: false, // RISK
        riskScore: 78,
        departments: ["Tax Preparation"],
        devices: [
          { id: "pn_d3", name: "Intern Personal Mac", os: "macOS 12", status: "SUSPICIOUS", lastActive: "2026-06-19T23:55:00" },
        ],
      },
      {
        id: "pn_u4",
        name: "Stale Account (Left Company)",
        email: "ex-employee.dep@pinnaclepartners.corp",
        avatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=150",
        role: UserRole.STANDARD,
        isDormant: true, // Dormant for over a year
        isExternal: false,
        lastLogin: "2025-05-10T12:00:00-07:00",
        mfaEnabled: true,
        riskScore: 92, // Severe Risk
        departments: ["Legacy Staff"],
        devices: [
          { id: "pn_d4", name: "Old Corporate Asus", os: "Windows 10", status: "STALE", lastActive: "2025-05-10T12:00:00" },
        ],
      },
    ],
    groups: [
      {
        id: "pn_g1",
        name: "Client Tax Folders Access",
        email: "client-taxes@pinnaclepartners.corp",
        description: "Group authorizing absolute access to 1040 forms and W-2 files stored in Shared Drives.",
        membersCount: 4,
        externalCount: 0,
        isSensitive: true,
        riskLevel: "HIGH",
        members: [
          { email: "jane@pinnaclepartners.corp", name: "Jane Pinnacle", isExternal: false, role: "OWNER" },
          { email: "tom.harrison@pinnaclepartners.corp", name: "Tom Harrison", isExternal: false, role: "MANAGER" },
          { email: "tax.intern.004@pinnaclepartners.corp", name: "Temporary Tax Intern (Expiring)", isExternal: false, role: "MEMBER" },
          { email: "ex-employee.dep@pinnaclepartners.corp", name: "Stale Account (Left Company)", isExternal: false, role: "MEMBER" },
        ],
      },
    ],
    oauthApps: [
      {
        id: "pn_o1",
        name: "IRS Filing Automator Ext",
        description: "Directly uploads tax schedules from Google Sheets context directly into internal IRS software.",
        logo: "🦅",
        scopes: [
          { scope: "https://www.googleapis.com/auth/spreadsheets", description: "Read client financial data spreadsheet arrays", riskLevel: "HIGH" },
          { scope: "https://www.googleapis.com/auth/drive.readonly", description: "Gather tax document files in Google Drive", riskLevel: "HIGH" },
        ],
        status: "APPROVED",
        riskScore: 82,
        riskLevel: "HIGH",
        authorizedUsersCount: 3,
        authorizedBy: "jane@pinnaclepartners.corp",
        dateAuthorized: "2026-02-02",
      },
    ],
    incidents: [
      {
        id: "pn_i1",
        title: "Dormant Account Still Active In Restrictive Group",
        description: "Ex-employee (Stale Account) who left in May 2025 is still a member of client-taxes@ restricted distribution group.",
        severity: "CRITICAL",
        status: "ACTIVE",
        category: "PRIVILEGE_ESCALATION",
        timestamp: "2026-06-20T08:00:00-07:00",
        targetUser: "ex-employee.dep@pinnaclepartners.corp",
      },
    ],
    reviews: [
      {
        id: "pn_r1",
        title: "FTC Safeguards Quarterly Access Check-off",
        type: "DORMANT_USER_REVIEW",
        status: "PENDING",
        reviewer: "Jane Pinnacle",
        dueDate: "2026-06-30",
        checklist: [
          { id: "pn_r1_1", text: "Validate ex-employees have been fully deprovisioned from GSuite Active Directory.", checked: false },
          { id: "pn_r1_2", text: "Confirm interns are removed from internal accounting channels immediately.", checked: false },
        ],
      },
    ],
    auditLogs: [
      { id: "pn_a1", timestamp: "2026-06-20T20:30:00-07:00", actor: "jane@pinnaclepartners.corp", action: "User Login", category: "LOGIN", ipAddress: "24.120.43.102", location: "Detroit, USA", severe: false, os: "Windows", browser: "Chrome", details: "MFA validated successfully" },
    ],
  },
};

// HELPER to get current tenant state
function getTenantState(): TenantState {
  return tenantStates[currentTenantId] || tenantStates["biopharma"];
}

// REST API Definition
app.get("/api/tenant", (req, res) => {
  res.json({
    current: TENANTS[currentTenantId],
    all: Object.values(TENANTS),
  });
});

app.post("/api/tenant/switch", (req, res) => {
  const { tenantId } = req.body;
  if (TENANTS[tenantId]) {
    currentTenantId = tenantId;
    res.json({ success: true, tenant: TENANTS[tenantId] });
  } else {
    res.status(400).json({ error: "Invalid tenant ID" });
  }
});

// User routes
app.get("/api/users", (req, res) => {
  res.json(getTenantState().users);
});

app.post("/api/users/add", (req, res) => {
  const state = getTenantState();
  const newUser: WorkspaceUser = {
    id: `usr_new_${Date.now()}`,
    name: req.body.name || "New Employee",
    email: req.body.email || `new.user@${TENANTS[currentTenantId].domain}`,
    avatar: req.body.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
    role: req.body.role || UserRole.STANDARD,
    isDormant: false,
    isExternal: req.body.email ? !req.body.email.endsWith(TENANTS[currentTenantId].domain) : false,
    lastLogin: new Date().toISOString(),
    mfaEnabled: req.body.mfaEnabled ?? true,
    riskScore: req.body.mfaEnabled ? 10 : 60,
    departments: req.body.departments || ["Operations"],
    devices: req.body.devices || [],
  };

  state.users.push(newUser);

  // Add event to audit log
  const newAudit: AuditLog = {
    id: `aud_${Date.now()}`,
    timestamp: new Date().toISOString(),
    actor: "sarah.jenkins@" + TENANTS[currentTenantId].domain, // assumed logged in admin
    action: "Create User Profile",
    category: "ROLE_REASSIGN",
    ipAddress: "192.16.43.10",
    location: "New York, USA",
    severe: false,
    os: "macOS",
    browser: "Chrome",
    details: `Staff member ${newUser.name} (<${newUser.email}>) provisioned under directory.`,
  };
  state.auditLogs.unshift(newAudit);

  res.status(201).json(newUser);
});

app.post("/api/users/remove-device", (req, res) => {
  const { userId, deviceId } = req.body;
  const state = getTenantState();
  const user = state.users.find(u => u.id === userId);
  if (user) {
    const originalCount = user.devices.length;
    user.devices = user.devices.filter(d => d.id !== deviceId);
    
    // Add event to audit log
    const newAudit: AuditLog = {
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: "sarah.jenkins@" + TENANTS[currentTenantId].domain,
      action: "Revoke Reg Device",
      category: "DEVICE_ACTIVITY",
      ipAddress: "192.16.43.10",
      location: "New York, USA",
      severe: false,
      os: "macOS",
      browser: "Chrome",
      details: `Revoked device ${deviceId} registered to ${user.name}.`,
    };
    state.auditLogs.unshift(newAudit);

    res.json({ success: true, removed: originalCount - user.devices.length });
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

// Group routes
app.get("/api/groups", (req, res) => {
  res.json(getTenantState().groups);
});

app.post("/api/groups/add-member", (req, res) => {
  const { groupId, email, name, isExternal, role } = req.body;
  const state = getTenantState();
  const group = state.groups.find(g => g.id === groupId);
  if (group) {
    // Check if member already exists
    if (group.members.some(m => m.email === email)) {
      return res.status(400).json({ error: "Member already in group" });
    }

    const newMember = { email, name, isExternal: isExternal ?? false, role: role || "MEMBER" };
    group.members.push(newMember);
    group.membersCount = group.members.length;
    if (newMember.isExternal) {
      group.externalCount += 1;
      group.riskLevel = "HIGH"; // Adding external member triggers higher risk
    }

    // Add administrative audit trail
    state.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: "CISO Management Agent",
      action: "Modify Group Directory",
      category: "GROUP_CHANGE",
      ipAddress: "127.0.0.1",
      location: "Admin API Console",
      severe: newMember.isExternal,
      os: "Node.js Environment",
      browser: "Google GSuite SDK Daemon",
      details: `Injected new member ${name} (<${email}>) directly into restricted distribution list ${group.email}.`,
    });

    res.json({ success: true, group });
  } else {
    res.status(404).json({ error: "Group not found" });
  }
});

app.post("/api/groups/remove-member", (req, res) => {
  const { groupId, email } = req.body;
  const state = getTenantState();
  const group = state.groups.find(g => g.id === groupId);
  if (group) {
    const member = group.members.find(m => m.email === email);
    if (!member) {
      return res.status(400).json({ error: "Member not in group" });
    }

    group.members = group.members.filter(m => m.email !== email);
    group.membersCount = group.members.length;
    if (member.isExternal) {
      group.externalCount = Math.max(0, group.externalCount - 1);
      if (group.externalCount === 0) {
        group.riskLevel = group.isSensitive ? "MEDIUM" : "LOW";
      }
    }

    // Add audit log
    state.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: "CISO Management Agent",
      action: "Modify Group Directory",
      category: "GROUP_CHANGE",
      ipAddress: "127.0.0.1",
      location: "Admin API Console",
      severe: false,
      os: "Node.js Environment",
      browser: "Google GSuite SDK Daemon",
      details: `Safely removed ${email} from group ${group.email}.`,
    });

    res.json({ success: true, group });
  } else {
    res.status(404).json({ error: "Group not found" });
  }
});

// OAuth Apps
app.get("/api/oauth", (req, res) => {
  res.json(getTenantState().oauthApps);
});

app.post("/api/oauth/revoke", (req, res) => {
  const { appId } = req.body;
  const state = getTenantState();
  const app = state.oauthApps.find(a => a.id === appId);
  if (app) {
    app.status = "REVOKED";
    app.riskScore = 0;
    app.riskLevel = "LOW";

    // Add audit
    state.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: "sarah.jenkins@" + TENANTS[currentTenantId].domain,
      action: "Revoke OAuth Application Client",
      category: "OAUTH_GRANT",
      ipAddress: "192.16.43.10",
      location: "New York, USA",
      severe: true,
      os: "macOS",
      browser: "Chrome",
      details: `Revoked corporate scope clearance globally for client application ID: ${app.name}. All granted tokens are invalidated.`,
    });

    res.json({ success: true, app });
  } else {
    res.status(404).json({ error: "Application client not found" });
  }
});

// Incidents / Alerts
app.get("/api/incidents", (req, res) => {
  res.json(getTenantState().incidents);
});

app.post("/api/incidents/resolve", (req, res) => {
  const { incidentId } = req.body;
  const state = getTenantState();
  const incident = state.incidents.find(i => i.id === incidentId);
  if (incident) {
    incident.status = "RESOLVED";

    // Add audit
    state.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: "sarah.jenkins@" + TENANTS[currentTenantId].domain,
      action: "Resolve Incident Alert",
      category: "ADMIN_RECOVERY",
      ipAddress: "192.16.43.10",
      location: "New York, USA",
      severe: false,
      os: "macOS",
      browser: "Chrome",
      details: `Manually marked incident alert \"${incident.title}\" as resolved after confirming mitigation.`,
    });

    res.json({ success: true, incident });
  } else {
    res.status(404).json({ error: "Incident not found" });
  }
});

// Audit Reviews (Compliance checklists)
app.get("/api/reviews", (req, res) => {
  res.json(getTenantState().reviews);
});

app.post("/api/reviews/check-item", (req, res) => {
  const { reviewId, itemId, checked } = req.body;
  const state = getTenantState();
  const review = state.reviews.find(r => r.id === reviewId);
  if (review) {
    const item = review.checklist.find(i => i.id === itemId);
    if (item) {
      item.checked = checked;
      item.checkedBy = checked ? ("sarah.jenkins@" + TENANTS[currentTenantId].domain) : undefined;
      res.json({ success: true, item });
    } else {
      res.status(404).json({ error: "Checklist item not found" });
    }
  } else {
    res.status(404).json({ error: "Audit review sheet not found" });
  }
});

app.post("/api/reviews/sign-off", (req, res) => {
  const { reviewId, reviewerName, notes } = req.body;
  const state = getTenantState();
  const review = state.reviews.find(r => r.id === reviewId);
  if (review) {
    review.status = "SIGNED_OFF";
    review.reviewer = reviewerName || "Compliance Signatory Agent";
    review.signedAt = new Date().toISOString();
    review.signedBy = reviewerName ? `${reviewerName.toLowerCase().replace(/\s+/g, '')}@${TENANTS[currentTenantId].domain}` : `compliance@${TENANTS[currentTenantId].domain}`;
    review.notes = notes || "All guidelines verified. Compliance report exported to active logs.";

    // Ensure all checklist items are check-marked
    review.checklist.forEach(item => {
      item.checked = true;
      item.checkedBy = review.signedBy;
    });

    // Add audit log
    state.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: review.signedBy || "CISO Executive Node",
      action: "Sign Off Access Audit Review",
      category: "ADMIN_RECOVERY",
      ipAddress: "192.16.43.10",
      location: "Authorized Signature Hub",
      severe: true,
      os: "macOS",
      browser: "Compliance Signatory Ledger",
      details: `Formally signed off and authorized regulatory audit checklist: \"${review.title}\". Signed by: ${review.reviewer}. Check-off signed and logged.`,
    });

    res.json({ success: true, review });
  } else {
    res.status(404).json({ error: "Audit review sheet not found" });
  }
});

// Audit logs
app.get("/api/audit-trail", (req, res) => {
  res.json(getTenantState().auditLogs);
});

// Gemini Analysis Endpoint - Core compliance advisor
app.post("/api/analyze-audit", async (req, res) => {
  const { category, customLogText } = req.body;
  const state = getTenantState();
  
  const aiClient = getGeminiClient();
  if (!aiClient) {
    // Return standard deterministic but high-quality intelligence if no API Key is active
    const localRecommendations = generateOfflineAnalysis(category, state, customLogText);
    return res.json({
      text: localRecommendations,
      offline: true,
    });
  }

  try {
    // Generate an engineering-grade Workspace Governance prompt
    let prompt = `You are "Workspace Access Guard AI", an expert ISO 27001 and SOC-2 Type II system compliance auditor.
Analyze the following Google Workspace security data for our company context:
Company Name: ${TENANTS[currentTenantId].name}
Industry Profile: ${TENANTS[currentTenantId].industry}
Regulatory targets: ${TENANTS[currentTenantId].complianceLevel}

`;

    if (category === "USERS_AUDIT") {
      prompt += `CONTEXT: Domain Directory and Access Control review.
ACTIVE DIRECTORY USERS UNDER INSPECTION:
${JSON.stringify(state.users.map(u => ({ email: u.email, role: u.role, isDormant: u.isDormant, isExternal: u.isExternal, mfa: u.mfaEnabled, devicesCount: u.devices.length, risk: u.riskScore })), null, 2)}

Provide a concise audit report outlining:
1. Specific high-risk identity structures (mention dormant admins or external emails with wide access explicitly).
2. Actionable SOC-2 access control recommendations.
3. Keep it brief, professional, bulleted, and formatting-rich. Do not write generic greetings.`;
    } else if (category === "OAUTH_AUDIT") {
      prompt += `CONTEXT: Third-party OAuth shadow IT review.
OAUTH CLIENTS REGISTERED WITH ACCESS TO THE DOMAIN:
${JSON.stringify(state.oauthApps.map(a => ({ name: a.name, description: a.description, risk: a.riskLevel, score: a.riskScore, scopes: a.scopes.map(s => s.scope), status: a.status })), null, 2)}

Provide a concise third-party integration risk assessment detailing:
1. The highest risk scope detected (e.g., mail reading sheets controls).
2. Remediation advice (Approve vs Revoke).
3. Draft a formal email template or Slack warning that the CISO can copy-paste to warn employees about installing unauthorized high-risk apps.`;
    } else {
      prompt += `CONTEXT: Active incident logs and travel anomaly analysis.
INCIDENTS FLAGGED TODAY:
${JSON.stringify(state.incidents, null, 2)}

AUDIT LOG RECORDS SECURED:
${JSON.stringify(state.auditLogs.slice(0, 5), null, 2)}

Provide a security incident triage report detailing:
1. Analysis of any "impossible travel" or logins without MFA.
2. Direct investigation instructions for the admin (e.g., check hardware key IDs, force logouts).
3. Root cause breakdown.`;
    }

    if (customLogText) {
      prompt += `\n\nADDITIONAL LOG FILE SUBMITTED FOR PARSING:\n${customLogText}`;
    }

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({
      text: response.text,
      offline: false,
    });
  } catch (error: any) {
    console.error("Gemini request failed: ", error);
    const offlineRep = generateOfflineAnalysis(category, state, customLogText);
    res.json({
      text: `[Fallback Mode: Gemini processing encounterd an issue: ${error.message}]\n\n${offlineRep}`,
      offline: true,
    });
  }
});

// Offline rule base (robust deterministic advisor fallback)
function generateOfflineAnalysis(category: string, state: TenantState, customLogText?: string): string {
  let res = `### **Workspace Identity Audit Report**
**Compliance Framework Scope:** ${TENANTS[currentTenantId].complianceLevel}

`;

  if (category === "USERS_AUDIT") {
    res += `#### 🔴 Access Control Incidents Flagged:
- **Dormant Privileged Accounts:** There are active SUPER_ADMIN roles (e.g., Marcus Zhao) that have not authenticated for more than 120 days. Under SOC-2 CC6.3, these credentials must undergo immediate termination or reassignment.
- **External Directory Exposure:** External personal domains (like \`dave.miller.external@gmail.com\`) hold standard member permissions in restricted groups. If contractors change roles or leave, GSuite offers no automatic offboarding checks.
- **MFA Compliance Gaps:** Administrators or external consultants operate without active Multi-Factor Authentication. This violates basic ISO 27001 Access Control metrics.

#### 💡 Suggested Action Items:
1. **Enforce Admin Session Control:** Force administrative sessions to expire every 12 hours globally via Google Admin Console -> Security -> Session length.
2. **Setup Stale-Account Automatic Offboarding:** Disable any account idle for > 90 days.
3. **MFA Enforcement Policy:** Trigger a workspace group policy requiring physical hardware keys or Google Authenticator prompts for all users in administrative departments.`;
  } else if (category === "OAUTH_AUDIT") {
    res += `#### 🔴 OAuth Scope Risk Breakdown:
- **High Risk Integration Detected:** \`Easy PDF Mailer Fusion\` holds high-risk authority to read files in Google Drive and send emails directly. Under SOC-2 Shadow IT governance, this exposes corporate communications to external API vectors.
- **Under-Certified Integrations:** There are third-party application requests marked \`UNDER_REVIEW\` that were approved locally by non-admin users.

#### 💡 Suggested Action Items:
1. **Establish OAuth Block-list:** Configure the Google Workspace Security API to block *all* third-party authentication except those explicitly listed in the corporate whitelist.
2. **Review High Risk Scopes:** Immediately revoke apps holding broad \`mail.google.com\` or \`drive.readonly\` credentials unless covered by a certified vendor SOC-2 report.
3. **Audit Workspace Grants:** Configure Workspace alerts to trigger email pings to IT immediately when any user grants a scope rated "HIGH" by Google's API classification.`;
  } else {
    res += `#### 🔴 Active Identity Triage:
- **Alert Impossible Travel:** A Super Admin authenticated from two disparate coordinates (Lagos, Nigeria & New York, USA) with less than a 2-hour window. This represents a critical credential-sharing warning or a session-jacking event.
- **Privilege Creep:** Members added core service groups without explicit sign-off from compliance leads.

#### 💡 Investigation Playbook:
1. **Invalidate Active tokens:** Go to Admin Console -> Users -> Sarah Jenkins -> Reset cookies. This forces immediate re-authentication from all connected devices.
2. **Coordinate IP Validation:** Query administrative logs on current corporate VPN egress IPs. Verify if Nigeria connection occurred over a certified corporate VPN exit node.
3. **Verify Registered hardware keys:** Cross-verify registered FIDO keys against the serial numbers assigned during onboarding.`;
  }

  if (customLogText) {
    res += `\n\n#### 📂 Parsed Log File Content:\n- Detected GSuite login activity from raw file contents. Suggested reviewing IP address allocations.`;
  }

  return res;
}

// Vite integration Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Workspace Access Guard] Server active on port ${PORT}`);
  });
}

startServer();
