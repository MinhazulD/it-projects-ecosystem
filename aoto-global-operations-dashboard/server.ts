import express from "express";
import path from "path";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client
let aiClient: GoogleGenAI | null = null;
function getAI() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Database holder
let db: any = null;

// Initialize SQLite database and tables
async function initDb() {
  db = await open({
    filename: path.join(process.cwd(), "database.db"),
    driver: sqlite3.Database,
  });

  // Enable foreign keys
  await db.run("PRAGMA foreign_keys = ON;");

  // Create team_members table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS team_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      timezone TEXT NOT NULL,
      avatar_color TEXT NOT NULL,
      avatar_initials TEXT NOT NULL
    );
  `);

  // Create tasks table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      assignee_id INTEGER,
      priority TEXT CHECK(priority IN ('high', 'medium', 'low')) NOT NULL DEFAULT 'medium',
      status TEXT CHECK(status IN ('todo', 'in_progress', 'completed', 'overdue')) NOT NULL DEFAULT 'todo',
      deadline TEXT NOT NULL, -- YYYY-MM-DD
      category TEXT NOT NULL DEFAULT 'general',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (assignee_id) REFERENCES team_members(id) ON DELETE SET NULL
    );
  `);

  // Create broadcasts table (World Broadcast Line)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS broadcasts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create system logs table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS system_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message TEXT NOT NULL,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed default team members if none exist
  const membersCount = await db.get("SELECT COUNT(*) as count FROM team_members");
  if (membersCount.count === 0) {
    await db.run(`
      INSERT INTO team_members (name, email, role, timezone, avatar_color, avatar_initials) VALUES
      ('Elena Rostova', 'elena@aoto.global', 'Project Lead', 'Europe/London (UTC+1)', 'from-cyan-500 to-blue-500', 'ER'),
      ('Marcus Chen', 'marcus@aoto.global', 'Senior Frontend Dev', 'Asia/Singapore (UTC+8)', 'from-teal-400 to-emerald-500', 'MC'),
      ('Sarah Jenkins', 'sarah@aoto.global', 'Backend Architect', 'America/New_York (UTC-4)', 'from-purple-500 to-indigo-600', 'SJ'),
      ('David Kim', 'david@aoto.global', 'DevOps Specialist', 'Asia/Seoul (UTC+9)', 'from-amber-400 to-orange-500', 'DK'),
      ('Lucia Silva', 'lucia@aoto.global', 'UI/UX Product Designer', 'America/Sao_Paulo (UTC-3)', 'from-pink-500 to-rose-500', 'LS')
    `);

    // Add initial system log
    await db.run(`
      INSERT INTO system_logs (message) VALUES
      ('SYS_INIT: Bootstrapped 5 distributed global operative nodes successfully.')
    `);
  }

  // Seed default tasks if none exist
  const tasksCount = await db.get("SELECT COUNT(*) as count FROM tasks");
  if (tasksCount.count === 0) {
    // Get team member ids
    const members = await db.all("SELECT id, name FROM team_members");
    const elenaId = members.find((m: any) => m.name === "Elena Rostova")?.id || 1;
    const marcusId = members.find((m: any) => m.name === "Marcus Chen")?.id || 2;
    const sarahId = members.find((m: any) => m.name === "Sarah Jenkins")?.id || 3;
    const davidId = members.find((m: any) => m.name === "David Kim")?.id || 4;
    const luciaId = members.find((m: any) => m.name === "Lucia Silva")?.id || 5;

    await db.run(`
      INSERT INTO tasks (title, description, assignee_id, priority, status, deadline, category) VALUES
      ('Sync UI Design Tokens', 'Update layout and tokens to match the dark cyber-teal visual identity guidelines.', ?, 'high', 'in_progress', '2026-07-02', 'Design'),
      ('Implement SQLite Schema', 'Establish local database schema and configure node promise bindings for low maintenance.', ?, 'high', 'completed', '2026-06-25', 'Backend'),
      ('Establish Pipeline Webhooks', 'Set up build automation checks and triggers for distributed staging deployment.', ?, 'medium', 'todo', '2026-07-05', 'DevOps'),
      ('Integrate Recharts Analytics', 'Draw real-time interactive workload distribution charts and active deadline meters.', ?, 'medium', 'in_progress', '2026-07-03', 'Frontend'),
      ('Quarterly Roadmap Review', 'Review multi-region milestones and workload allocation balance before Q3.', ?, 'low', 'todo', '2026-07-10', 'Management'),
      ('Verify Global API Cache SLA', 'Audit database latency and local cache hit-rate under low bandwidth emulation.', ?, 'high', 'overdue', '2026-06-27', 'Backend')
    `, [luciaId, sarahId, davidId, marcusId, elenaId, sarahId]);

    await db.run(`
      INSERT INTO system_logs (message) VALUES
      ('SYS_TASKS_INIT: Seeded task allocation matrix with workload balancing targets.')
    `);
  }

  // Seed default broadcasts if none exist
  const broadcastsCount = await db.get("SELECT COUNT(*) as count FROM broadcasts");
  if (broadcastsCount.count === 0) {
    await db.run(`
      INSERT INTO broadcasts (author_name, author_role, content, category) VALUES
      ('Elena Rostova', 'Project Lead', 'Welcome everyone to the AOTO unified dashboard. We have streamlined operations for high efficiency. Please review your workload and deadline tracks below.', 'Announcement'),
      ('Marcus Chen', 'Senior Frontend Dev', 'Optimized client-side responsive views so they load under 500ms on global satellite links! Smooth framer-motion transitions enabled.', 'Technical'),
      ('Sarah Jenkins', 'Backend Architect', 'The SQLite local data pool is fully validated. We are running in an isolated secure sandbox with zero external maintenance overhead!', 'Database')
    `);

    await db.run(`
      INSERT INTO system_logs (message) VALUES
      ('SYS_BROADCAST_INIT: World Broadcast Line opened for high-efficiency global idea sharing.')
    `);
  }
}

// Ensure database is initialized before serving requests
const dbReady = initDb().catch((err) => {
  console.error("Failed to initialize SQLite database:", err);
});

// API Routes
// 1. Team Members
app.get("/api/team", async (req, res) => {
  try {
    await dbReady;
    const team = await db.all("SELECT * FROM team_members");
    res.json(team);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/team", async (req, res) => {
  try {
    await dbReady;
    const { name, email, role, timezone, avatar_color } = req.body;
    if (!name || !email || !role || !timezone) {
      return res.status(400).json({ error: "Missing required fields for team member." });
    }
    const initials = name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const color = avatar_color || "from-teal-500 to-cyan-500";

    const result = await db.run(
      "INSERT INTO team_members (name, email, role, timezone, avatar_color, avatar_initials) VALUES (?, ?, ?, ?, ?, ?)",
      [name, email, role, timezone, color, initials]
    );

    const newMember = {
      id: result.lastID,
      name,
      email,
      role,
      timezone,
      avatar_color: color,
      avatar_initials: initials,
    };

    // Log the action
    await db.run(
      "INSERT INTO system_logs (message) VALUES (?)",
      [`SYS_TEAM_MEMBER_ADDED: Operative ${name} (${role}) added on timezone ${timezone}.`]
    );

    res.status(201).json(newMember);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Tasks
app.get("/api/tasks", async (req, res) => {
  try {
    await dbReady;
    const tasks = await db.all(`
      SELECT tasks.*, team_members.name as assignee_name, team_members.role as assignee_role, team_members.avatar_color, team_members.avatar_initials
      FROM tasks
      LEFT JOIN team_members ON tasks.assignee_id = team_members.id
      ORDER BY tasks.deadline ASC
    `);
    res.json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/tasks", async (req, res) => {
  try {
    await dbReady;
    const { title, description, assignee_id, priority, status, deadline, category } = req.body;
    if (!title || !deadline) {
      return res.status(400).json({ error: "Title and deadline are required." });
    }

    const taskPriority = priority || "medium";
    const taskStatus = status || "todo";
    const taskCategory = category || "general";

    const result = await db.run(
      "INSERT INTO tasks (title, description, assignee_id, priority, status, deadline, category) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [title, description, assignee_id || null, taskPriority, taskStatus, deadline, taskCategory]
    );

    const insertedTask = await db.get(
      `SELECT tasks.*, team_members.name as assignee_name, team_members.role as assignee_role, team_members.avatar_color, team_members.avatar_initials
       FROM tasks
       LEFT JOIN team_members ON tasks.assignee_id = team_members.id
       WHERE tasks.id = ?`,
      [result.lastID]
    );

    // Log action
    const assigneeName = insertedTask.assignee_name || "Unassigned";
    await db.run(
      "INSERT INTO system_logs (message) VALUES (?)",
      [`SYS_TASK_ALLOCATED: Task "${title}" allocated to [${assigneeName}]. Deadline: ${deadline}.`]
    );

    res.status(201).json(insertedTask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/tasks/:id", async (req, res) => {
  try {
    await dbReady;
    const { id } = req.params;
    const { title, description, assignee_id, priority, status, deadline, category } = req.body;

    const existingTask = await db.get("SELECT * FROM tasks WHERE id = ?", [id]);
    if (!existingTask) {
      return res.status(404).json({ error: "Task not found." });
    }

    const updatedTitle = title !== undefined ? title : existingTask.title;
    const updatedDescription = description !== undefined ? description : existingTask.description;
    const updatedAssignee = assignee_id !== undefined ? assignee_id : existingTask.assignee_id;
    const updatedPriority = priority !== undefined ? priority : existingTask.priority;
    const updatedStatus = status !== undefined ? status : existingTask.status;
    const updatedDeadline = deadline !== undefined ? deadline : existingTask.deadline;
    const updatedCategory = category !== undefined ? category : existingTask.category;

    await db.run(
      `UPDATE tasks
       SET title = ?, description = ?, assignee_id = ?, priority = ?, status = ?, deadline = ?, category = ?
       WHERE id = ?`,
      [updatedTitle, updatedDescription, updatedAssignee, updatedPriority, updatedStatus, updatedDeadline, updatedCategory, id]
    );

    const updatedTask = await db.get(
      `SELECT tasks.*, team_members.name as assignee_name, team_members.role as assignee_role, team_members.avatar_color, team_members.avatar_initials
       FROM tasks
       LEFT JOIN team_members ON tasks.assignee_id = team_members.id
       WHERE tasks.id = ?`,
      [id]
    );

    // Log update
    await db.run(
      "INSERT INTO system_logs (message) VALUES (?)",
      [`SYS_TASK_UPDATED: Task "${updatedTitle}" status updated to [${updatedStatus}].`]
    );

    res.json(updatedTask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  try {
    await dbReady;
    const { id } = req.params;
    const task = await db.get("SELECT title FROM tasks WHERE id = ?", [id]);
    if (!task) {
      return res.status(404).json({ error: "Task not found." });
    }

    await db.run("DELETE FROM tasks WHERE id = ?", [id]);

    // Log deletion
    await db.run(
      "INSERT INTO system_logs (message) VALUES (?)",
      [`SYS_TASK_REMOVED: Task "${task.title}" deleted from allocation pool.`]
    );

    res.json({ success: true, message: `Task ${id} deleted successfully.` });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Broadcasts
app.get("/api/broadcasts", async (req, res) => {
  try {
    await dbReady;
    const broadcasts = await db.all("SELECT * FROM broadcasts ORDER BY timestamp DESC LIMIT 20");
    res.json(broadcasts);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/broadcasts", async (req, res) => {
  try {
    await dbReady;
    const { author_name, author_role, content, category } = req.body;
    if (!author_name || !content) {
      return res.status(400).json({ error: "Author name and content are required." });
    }

    const broadcastCategory = category || "General";
    const broadcastRole = author_role || "Operative";

    const result = await db.run(
      "INSERT INTO broadcasts (author_name, author_role, content, category) VALUES (?, ?, ?, ?)",
      [author_name, broadcastRole, content, broadcastCategory]
    );

    const newBroadcast = await db.get("SELECT * FROM broadcasts WHERE id = ?", [result.lastID]);

    // Log action
    await db.run(
      "INSERT INTO system_logs (message) VALUES (?)",
      [`SYS_BROADCAST_SENT: Global broadcast shared by ${author_name} (${broadcastCategory}).`]
    );

    res.status(201).json(newBroadcast);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4. System Logs
app.get("/api/logs", async (req, res) => {
  try {
    await dbReady;
    const logs = await db.all("SELECT * FROM system_logs ORDER BY timestamp DESC LIMIT 40");
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Gemini Smart AI Workload and Timeline Optimization Analyst
app.post("/api/ai/analyze", async (req, res) => {
  try {
    await dbReady;
    const ai = getAI();
    if (!ai) {
      return res.json({
        analysis: `### ⚙️ SYSTEM AI STANDBY
AI analysis is ready but requires a Gemini API key. Configure your \`GEMINI_API_KEY\` in the **Settings > Secrets** panel in AI Studio to enable smart distributed ops balancing.

Meanwhile, here are default operations insights:
- **Workload Balance**: Review team member workload distributions in the Recharts chart. Avoid assigning more than 3 high-priority tasks to any single engineer to prevent burnout.
- **Deadline Tracking**: Verify overdue tasks first and reallocate bandwidth to members in lighter timezones (e.g. Marcus Chen in Singapore or Lucia Silva in Brazil) to ensure high-efficiency global 24/7 handoff.`,
      });
    }

    // Load database state to feed into the prompt
    const team = await db.all("SELECT id, name, role, timezone FROM team_members");
    const tasks = await db.all(`
      SELECT tasks.*, team_members.name as assignee_name
      FROM tasks
      LEFT JOIN team_members ON tasks.assignee_id = team_members.id
    `);
    const recentBroadcasts = await db.all("SELECT * FROM broadcasts ORDER BY timestamp DESC LIMIT 3");

    const systemPrompt = `You are the AOTO AI Operations Analyzer, an advanced coordinator for global distributed teams.
Your purpose is to look at the database state (team, tasks, and recent announcements) and output a highly professional, dense, and streamlined tactical briefing on workload balance and timeline risk.

Format the output cleanly in standard Markdown with headers, bullet points, and clean lists. Avoid fluff. Focus purely on technical timeline tracking and task balancing recommendations.
Keep the response relatively concise (approx 200-300 words). Do not use deprecated models. Always make reference to specific team members, their timezones, and deadlines.`;

    const dataPrompt = `
CURRENT DATABASE STATE:

TEAM MEMBERS:
${JSON.stringify(team, null, 2)}

ACTIVE TASK METRICS:
${JSON.stringify(tasks, null, 2)}

RECENT THOUGHTS/IDEAS BROADCAST:
${JSON.stringify(recentBroadcasts, null, 2)}

Please deliver a 3-part tactical briefing:
1. ⚠️ DEADLINE TRACKING (Identify overdue tasks or imminent SLA milestones and who is responsible)
2. ⚖️ WORKLOAD DISTRIBUTION ANALYSIS (Are any nodes overloaded? Who has free capacity? Mention timezones for optimal 24/7 global handoff)
3. 🚀 STREAMLINED BALANCING STEPS (Provide 2-3 specific actions to balance workload and streamline remote operations across global nodes)
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: dataPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Serve Frontend Vite app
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
    console.log(`[AOTO GLOBAL SERVER] Running on port http://localhost:${PORT}`);
  });
}

startServer();
