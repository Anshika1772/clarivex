import type { AgentFinding, AgentStatus as AgentStatusType, Priority } from "@/types";

export const agentStatusColors: Record<AgentStatusType, string> = {
  idle: "text-slate-500 bg-slate-100 border-slate-200",
  running: "text-blue-600 bg-blue-50 border-blue-100 animate-pulse",
  completed: "text-green-700 bg-green-50 border-green-100",
  error: "text-red-700 bg-red-50 border-red-100",
};

export const agentStatusLabels: Record<AgentStatusType, string> = {
  idle: "Idle",
  running: "Running",
  completed: "Completed",
  error: "Error",
};

export const priorityColors: Record<Priority, string> = {
  low: "text-green-700 bg-green-50 border-green-100",
  medium: "text-amber-700 bg-amber-50 border-amber-100",
  high: "text-orange-700 bg-orange-50 border-orange-100",
  critical: "text-red-700 bg-red-50 border-red-100",
};

export const priorityLabels: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

interface AgentStatusCardProps {
  finding: AgentFinding;
}

export const AgentStatusCard = ({ finding }: AgentStatusCardProps) => (
  <div className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-white">
    <span
      className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${agentStatusColors[finding.status]}`}
    >
      {agentStatusLabels[finding.status]}
    </span>
    <span className="text-sm font-medium text-slate-900">{finding.agent}</span>
    <span className="ml-auto text-xs text-slate-500">
      {finding.findings.length} findings
    </span>
  </div>
);

interface PriorityBadgeProps {
  priority: Priority;
}

export const PriorityBadge = ({ priority }: PriorityBadgeProps) => (
  <span className={`px-2.5 py-0.5 rounded text-[10px] font-semibold border ${priorityColors[priority]}`}>
    {priorityLabels[priority]}
  </span>
);
