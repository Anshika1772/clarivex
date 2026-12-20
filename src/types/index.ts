export type InvestigationStatus = "draft" | "investigating" | "completed" | "archived";

export type InputType = "email" | "chat" | "brief" | "transcript";

export type Priority = "low" | "medium" | "high" | "critical";

export type AgentName =
  | "Requirement Analyst"
  | "Intent Detective"
  | "Risk Analyst"
  | "Clarification Agent"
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

export interface InvestigationDetail extends Investigation {
  confirmedRequirements: RequirementItem[];
  unclearRequirements: RequirementItem[];
  missingRequirements: RequirementItem[];
  risks: RiskItem[];
  evidence: EvidenceItem[];
  questions: ClarificationQuestion[];
  agentFindings: AgentFinding[];
}
