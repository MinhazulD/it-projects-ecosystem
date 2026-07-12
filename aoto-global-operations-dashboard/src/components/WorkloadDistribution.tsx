import React from "react";
import { Task, TeamMember } from "../types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell } from "recharts";
import { Scale, Users, ShieldAlert, CheckSquare, Clock, Globe, HelpCircle } from "lucide-react";
import { motion } from "motion/react";

interface WorkloadDistributionProps {
  tasks: Task[];
  teamMembers: TeamMember[];
}

export default function WorkloadDistribution({ tasks, teamMembers }: WorkloadDistributionProps) {
  // Aggregate statistics
  const workloadData = teamMembers.map((member) => {
    const memberTasks = tasks.filter((t) => t.assignee_id === member.id);
    const activeTasks = memberTasks.filter((t) => t.status === "todo" || t.status === "in_progress" || t.status === "overdue").length;
    const completedTasks = memberTasks.filter((t) => t.status === "completed").length;
    const highPriorityTasks = memberTasks.filter((t) => t.priority === "high" && t.status !== "completed").length;

    return {
      name: member.name.split(" ")[0], // Use first name for chart fit
      fullName: member.name,
      role: member.role,
      active: activeTasks,
      completed: completedTasks,
      highPriority: highPriorityTasks,
      isOverloaded: activeTasks > 3,
      timezone: member.timezone,
    };
  });

  // Calculate overall metrics
  const totalAllocated = tasks.filter((t) => t.assignee_id !== null).length;
  const totalTasks = tasks.length;
  const allocationPercentage = totalTasks > 0 ? Math.round((totalAllocated / totalTasks) * 100) : 0;

  const overloadedMembers = workloadData.filter((w) => w.isOverloaded);

  // Timezone display logic
  const getOperativeLocalTime = (tzString: string) => {
    try {
      // Extract UTC offset like "UTC+8" or "UTC-4"
      const match = tzString.match(/UTC([+-]\d+)/);
      if (match) {
        const offset = parseInt(match[1]);
        const d = new Date();
        const utc = d.getTime() + d.getTimezoneOffset() * 60000;
        const localDate = new Date(utc + 3600000 * offset);
        return localDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
      return "--:--";
    } catch {
      return "--:--";
    }
  };

  const getTzLabel = (tzString: string) => {
    if (tzString.includes("London")) return "LON";
    if (tzString.includes("Singapore")) return "SGP";
    if (tzString.includes("New York")) return "NYC";
    if (tzString.includes("Seoul")) return "SEL";
    if (tzString.includes("Sao_Paulo")) return "SAO";
    return "TZ";
  };

  return (
    <div className="bg-bento-card border border-bento-border hover:border-bento-accent/25 rounded-2xl p-5 shadow-xl flex flex-col h-full transition-all duration-300">
      {/* Title */}
      <div className="flex items-center gap-2 border-b border-bento-border/40 pb-3 mb-4">
        <span className="text-bento-accent font-bold text-xs select-none">■</span>
        <h2 className="font-display font-bold text-slate-100 tracking-wide text-sm uppercase flex items-center gap-1.5">
          WORKLOAD_DISTRIBUTION &amp; RESOURCING
        </h2>
        <span className="text-[10px] text-slate-400 font-mono ml-auto hidden sm:inline">
          TASK ALLOCATION METRICS
        </span>
      </div>

      {/* Mini Stats Row */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-bento-bg/40 border border-bento-border/50 rounded-xl p-3.5 flex flex-col justify-between">
          <span className="text-[9px] font-mono text-slate-400 uppercase flex items-center gap-1">
            <CheckSquare className="w-3 h-3 text-bento-accent" /> Matrix Allocation index
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-display font-bold text-bento-accent">
              {allocationPercentage}%
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              ({totalAllocated}/{totalTasks} items)
            </span>
          </div>
          <div className="w-full bg-bento-border/30 rounded-full h-1 mt-2 overflow-hidden">
            <div
              className="bg-bento-accent h-full rounded-full transition-all duration-500"
              style={{ width: `${allocationPercentage}%` }}
            />
          </div>
        </div>

        <div className="bg-bento-bg/40 border border-bento-border/50 rounded-xl p-3.5 flex flex-col justify-between">
          <span className="text-[9px] font-mono text-slate-400 uppercase flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-bento-warning animate-pulse" /> Node Burnout warnings
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className={`text-xl font-display font-bold ${overloadedMembers.length > 0 ? "text-bento-warning" : "text-bento-success"}`}>
              {overloadedMembers.length}
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              {overloadedMembers.length > 0 ? "Overload Alert" : "All nodes balanced"}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 truncate mt-2 font-mono">
            {overloadedMembers.length > 0
              ? `Flagged: ${overloadedMembers.map((m) => m.name).join(", ")}`
              : "No allocation overflows flagged."}
          </p>
        </div>
      </div>

      {/* Recharts Workload Bar Chart */}
      <div className="bg-bento-bg/20 border border-bento-border/40 rounded-xl p-3.5 mb-5 flex-1 min-h-[220px]">
        <span className="text-[10px] font-mono text-slate-400 uppercase block mb-3 text-center">
          OPERATIVE WORKLOAD MATRIX (ACTIVE VS COMPLETED)
        </span>
        <div className="w-full h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={workloadData}
              margin={{ top: 5, right: 10, left: -25, bottom: 0 }}
            >
              <XAxis
                dataKey="name"
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: '#334155', strokeWidth: 0.5 }}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: '#334155', strokeWidth: 0.5 }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  fontSize: "11px",
                  fontFamily: "monospace",
                }}
                labelStyle={{ color: "#38bdf8", fontWeight: "bold" }}
              />
              <Legend
                wrapperStyle={{ fontSize: "10px", fontFamily: "monospace", paddingTop: "5px" }}
                iconSize={8}
              />
              <Bar name="Active Tasks" dataKey="active" stackId="a" fill="#38bdf8" radius={[2, 2, 0, 0]}>
                {workloadData.map((entry, index) => (
                  <Cell
                    key={`cell-active-${index}`}
                    fill={entry.active > 3 ? "#fbbf24" : "#38bdf8"}
                  />
                ))}
              </Bar>
              <Bar name="Completed" dataKey="completed" stackId="a" fill="#334155" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Global Timezone Coverage & Handoff Checklist */}
      <div className="space-y-2">
        <span className="text-[10px] font-mono text-slate-400 uppercase block border-b border-bento-border/30 pb-1 mb-2">
          🌐 DISTRIBUTED TIMEZONE COVERAGE &amp; LOCAL HANDOFFS
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {workloadData.map((node) => (
            <div
              key={node.fullName}
              className={`p-2 rounded-xl border transition-all text-center ${
                node.isOverloaded
                  ? "bg-bento-warning/10 border-bento-warning/30 text-bento-warning"
                  : "bg-bento-bg/60 border-bento-border/50 text-slate-300"
              }`}
            >
              <div className="flex items-center justify-between sm:flex-col gap-1">
                <span className="font-mono text-[9px] bg-bento-accent/10 text-bento-accent px-1.5 py-0.5 rounded-md border border-bento-accent/20 font-bold self-start sm:self-auto uppercase">
                  {getTzLabel(node.timezone)}
                </span>
                <span className="font-sans font-bold text-[11px] truncate max-w-[80px] sm:max-w-none">
                  {node.name}
                </span>
                <span className="font-mono text-[10.5px] font-bold text-bento-accent flex items-center gap-1 justify-center">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {getOperativeLocalTime(node.timezone)}
                </span>
              </div>
              <div className="mt-1 text-[9px] text-slate-500 font-mono hidden sm:block">
                Allocated: {node.active}a | {node.completed}c
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
