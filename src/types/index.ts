export type InvestigationStatus = "draft" | "investigating" | "completed" | "archived";

export type InputType = "email" | "chat" | "brief" | "transcript";

export type Priority = "low" | "medium" | "high" | "critical";

export type AgentName =
  | "Requirement Analyst"
  | "Intent Detective"
  | "Risk Analyst"
  | "Clarification Agent"
  | "Missing Decisions Agent"
  | "Validation Agent";

export type AgentStatus = "idle" | "running" | "completed" | "error";

export interface AgentFinding {
  agent: AgentName;
  status: AgentStatus;
  findings: string[];
  confidence?: number;
}

export interface EvidenceItem {
  id: string;
  clientPhrase: string;
  finding: string;
  section: string;
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  reason: string;
  priority: Priority;
  relatedSection: string;
  agent: AgentName;
  answer?: string;
  status: "pending" | "answered" | "skipped";
}

export interface RiskItem {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: string;
  likelihood: "low" | "medium" | "high";
  impact: "low" | "medium" | "high";
}

export interface RequirementItem {
  id: string;
  title: string;
  description: string;
  source?: string;
  status?: "confirmed" | "unclear" | "missing" | "updated";
}

export interface Investigation {
  id: string;
  projectName: string;
  clientRequest: string;
  inputType: InputType;
  status: InvestigationStatus;
  createdAt: string;
  updatedAt: string;
  pendingClarifications: number;
  totalFindings: number;
  riskCount: number;
}

export interface VerifiedBrief {
  id: string;
  investigationId: string;
  projectOverview: string;
  objectives: string;
  functionalRequirements: string;
  constraints: string;
  dependencies: string;
  openQuestions: string;
  updatedAt: string;
}

export interface InvestigationDetail extends Investigation {
  summary?: string;
  confirmedRequirements: RequirementItem[];
  unclearRequirements: RequirementItem[];
  missingRequirements: RequirementItem[];
  risks: RiskItem[];
  evidence: EvidenceItem[];
  questions: ClarificationQuestion[];
  agentFindings: AgentFinding[];
  approvalStatus: "pending" | "approved" | "changes-requested";
  approvedAt?: string;
  brief?: VerifiedBrief;
}
