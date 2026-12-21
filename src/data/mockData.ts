import type {
  AgentFinding,
  AgentStatus,
  ClarificationQuestion,
  EvidenceItem,
  Investigation,
  InvestigationDetail,
  InputType,
  RequirementItem,
  RiskItem,
} from "@/types";

const NOW = new Date().toISOString();

const baseClientRequest =
  "I need an online store where customers can browse products and pay. It should be fast.";

export const MOCK_INVESTIGATIONS: Investigation[] = [
  {
    id: "inv-101",
    projectName: "Acme Corp E-commerce Platform",
    clientRequest: baseClientRequest,
    inputType: "email",
    status: "completed",
    createdAt: "2026-12-15T09:00:00Z",
    updatedAt: "2026-12-16T14:30:00Z",
    pendingClarifications: 4,
    totalFindings: 22,
    riskCount: 3,
  },
  {
    id: "inv-102",
    projectName: "Meridian Internal Dashboard",
    clientRequest: "Build a dashboard for our team to track sales and leads.",
    inputType: "chat",
    status: "completed",
    createdAt: "2026-12-12T11:20:00Z",
    updatedAt: "2026-12-13T16:45:00Z",
    pendingClarifications: 2,
    totalFindings: 17,
    riskCount: 1,
  },
  {
    id: "inv-103",
    projectName: "Nova Mobile App MVP",
    clientRequest: "A mobile app for booking appointments, something simple.",
    inputType: "brief",
    status: "investigating",
    createdAt: "2026-12-18T08:00:00Z",
    updatedAt: "2026-12-18T10:15:00Z",
    pendingClarifications: 0,
    totalFindings: 0,
    riskCount: 0,
  },
];

const seedConfirmedRequirements: RequirementItem[] = [
  {
    id: "req-1",
    title: "Online store / e-commerce website",
    description: "Client wants an online store where customers can browse products.",
    source: "“I need an online store, fast.”",
    status: "confirmed",
  },
  {
    id: "req-2",
    title: "Product browsing",
    description: "Customers must be able to browse products.",
    source: "“…where customers can browse products and pay.”",
    status: "confirmed",
  },
  {
    id: "req-3",
    title: "Payment capability",
    description: "Customers must be able to pay for products.",
    source: "“…where customers can browse products and pay.”",
    status: "confirmed",
  },
  {
    id: "req-4",
    title: "Performance / speed",
    description: "The store should be fast.",
    source: "“It should be fast.”",
    status: "confirmed",
  },
];

const seedUnclearRequirements: RequirementItem[] = [
  {
    id: "unclear-1",
    title: "Platform / technology",
    description: "No mention of which platform, CMS, or stack should be used.",
    source: "“I need an online store” — no platform specified.",
    status: "unclear",
  },
  {
    id: "unclear-2",
    title: "Product catalogue size",
    description: "How many products will be listed is not stated.",
    source: "“browse products” — quantity undefined.",
    status: "unclear",
  },
  {
    id: "unclear-3",
    title: "Definition of fast",
    description: "No measurable performance target (load time, uptime, etc.).",
    source: "“It should be fast.”",
    status: "unclear",
  },
];

const seedMissingRequirements: RequirementItem[] = [
  {
    id: "missing-1",
    title: "Payment provider",
    description: "No payment gateway or method mentioned (Stripe, PayPal, cards, etc.).",
    status: "missing",
  },
  {
    id: "missing-2",
    title: "Product inventory management",
    description: "No mention of stock tracking or inventory levels.",
    status: "missing",
  },
  {
    id: "missing-3",
    title: "Shipping / fulfilment",
    description: "No shipping zones, rates, or fulfilment process described.",
    status: "missing",
  },
  {
    id: "missing-4",
    title: "User accounts",
    description: "No mention of customer registration, login, or order history.",
    status: "missing",
  },
];

const seedRisks: RiskItem[] = [
  {
    id: "risk-1",
    title: "Scope creep",
    description: "Vague brief allows features to expand without boundaries during build.",
    priority: "high",
    category: "Scope",
    likelihood: "high",
    impact: "high",
  },
  {
    id: "risk-2",
    title: "Undefined payment flow",
    description: "No payment provider selected risks delays and rework late in development.",
    priority: "high",
    category: "Technical",
    likelihood: "high",
    impact: "high",
  },
  {
    id: "risk-3",
    title: "Performance expectation mismatch",
    description: "“Fast” is undefined; client and developer may have different expectations.",
    priority: "medium",
    category: "Quality",
    likelihood: "medium",
    impact: "medium",
  },
];

const seedEvidence: EvidenceItem[] = [
  { id: "ev-1", clientPhrase: "“I need an online store, fast.”", finding: "Online store / e-commerce website", section: "confirmed" },
  { id: "ev-2", clientPhrase: "“…where customers can browse products and pay.”", finding: "Product browsing", section: "confirmed" },
  { id: "ev-3", clientPhrase: "“…where customers can browse products and pay.”", finding: "Payment capability", section: "confirmed" },
  { id: "ev-4", clientPhrase: "“It should be fast.”", finding: "Performance / speed", section: "confirmed" },
  { id: "ev-5", clientPhrase: "“I need an online store”", finding: "Platform / technology not specified", section: "unclear" },
];

const seedQuestions: ClarificationQuestion[] = [
  {
    id: "q-1",
    question: "Which e-commerce platform do you prefer (Shopify, WooCommerce, custom build)?",
    reason: "Platform affects timeline, cost, and hosting requirements.",
    priority: "critical",
    relatedSection: "unclear",
    agent: "Clarification Agent",
    status: "pending",
  },
  {
    id: "q-2",
    question: "Which payment methods should be supported (cards, PayPal, Apple Pay)?",
    reason: "No payment provider was mentioned in the request.",
    priority: "high",
    relatedSection: "missing",
    agent: "Clarification Agent",
    status: "pending",
  },
  {
    id: "q-3",
    question: "How many products will be in the initial catalogue?",
    reason: "Catalogue size affects site architecture and admin tooling.",
    priority: "medium",
    relatedSection: "unclear",
    agent: "Clarification Agent",
    status: "pending",
  },
  {
    id: "q-4",
    question: "What does “fast” mean — target page load time in seconds?",
    reason: "Performance target needs to be measurable and testable.",
    priority: "medium",
    relatedSection: "unclear",
    agent: "Clarification Agent",
    status: "pending",
  },
];

const seedAgentFindings: AgentFinding[] = [
  {
    agent: "Requirement Analyst",
    status: "completed" as AgentStatus,
    findings: seedConfirmedRequirements.map((r) => r.title),
    confidence: 85,
  },
  {
    agent: "Intent Detective",
    status: "completed" as AgentStatus,
    findings: ["Underlying objective: sell products online", "Ambiguity: platform and scale undefined"],
    confidence: 70,
  },
  {
    agent: "Risk Analyst",
    status: "completed" as AgentStatus,
    findings: seedRisks.map((r) => r.title),
    confidence: 80,
  },
  {
    agent: "Clarification Agent",
    status: "completed" as AgentStatus,
    findings: seedQuestions.map((q) => q.question),
    confidence: 90,
  },
  {
    agent: "Missing Decisions Agent",
    status: "completed" as AgentStatus,
    findings: ["Decision needed: platform and hosting approach", "Decision needed: initial catalogue scope"],
    confidence: 88,
  },
  {
    agent: "Validation Agent",
    status: "completed" as AgentStatus,
    findings: ["All confirmed requirements traced to client phrases", "No unsupported assumptions marked as confirmed"],
    confidence: 95,
  },
];

export const MOCK_INVESTIGATION_DETAIL: InvestigationDetail = {
  ...MOCK_INVESTIGATIONS[0],
  confirmedRequirements: seedConfirmedRequirements,
  unclearRequirements: seedUnclearRequirements,
  missingRequirements: seedMissingRequirements,
  risks: seedRisks,
  evidence: seedEvidence,
  questions: seedQuestions,
  agentFindings: seedAgentFindings,
  approvalStatus: "pending",
};

export function getSeedInvestigationDetail(
  inputType: InputType = "email",
): InvestigationDetail {
  return {
    ...MOCK_INVESTIGATION_DETAIL,
    id: "inv-new",
    inputType,
    clientRequest: baseClientRequest,
    projectName: "New Investigation",
    createdAt: NOW,
    updatedAt: NOW,
    pendingClarifications: seedQuestions.length,
    totalFindings: 0,
    riskCount: 0,
    approvalStatus: "pending",
  } as InvestigationDetail;
}
