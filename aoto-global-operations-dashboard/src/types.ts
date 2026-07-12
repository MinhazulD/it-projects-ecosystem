export interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: string;
  timezone: string;
  avatar_color: string;
  avatar_initials: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  assignee_id: number | null;
  assignee_name?: string | null;
  assignee_role?: string | null;
  avatar_color?: string;
  avatar_initials?: string;
  priority: "high" | "medium" | "low";
  status: "todo" | "in_progress" | "completed" | "overdue";
  deadline: string; // YYYY-MM-DD
  category: string;
  created_at: string;
}

export interface Broadcast {
  id: number;
  author_name: string;
  author_role: string;
  content: string;
  category: string;
  timestamp: string;
}

export interface SystemLog {
  id: number;
  message: string;
  timestamp: string;
}
