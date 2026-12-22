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

export const DEMO_PROJECT_CONTEXTS: Record<string, string> = {
  "inv-101":
    "Demo context: launch an initial e-commerce store for a small retail team; budget and platform are not yet fixed.",
  "inv-102":
    "Demo context: internal operations dashboard for sales leadership; initial release targets 25 account and sales managers.",
  "inv-103":
    "Demo context: consumer appointment booking MVP for a local services provider; target a three-month pilot.",
};

export function getSeedInvestigationDetail(
  inputType: InputType = "email",
): InvestigationDetail {
  return {
    ...MOCK_INVESTIGATIONS[0],
    id: "inv-new",
    inputType,
    clientRequest: "",
    projectName: "Pending Investigation",
    createdAt: NOW,
    updatedAt: NOW,
    pendingClarifications: 0,
    totalFindings: 0,
    riskCount: 0,
    summary: "Demo placeholder — agent analysis has not been run for this investigation.",
    confirmedRequirements: [],
    unclearRequirements: [],
    missingRequirements: [],
    risks: [],
    evidence: [],
    questions: [],
    agentFindings: [],
    approvalStatus: "pending",
  } as InvestigationDetail;
}

export function getDemoInvestigationDetail(
  inv: Investigation,
): InvestigationDetail {
  if (inv.id === "inv-102") {
    return {
      ...inv,
      summary: "Sample investigation of an internal sales and lead tracking dashboard.",
      confirmedRequirements: [
        { id: "meridian-c1", title: "Sales and lead tracking", description: "The team needs one dashboard to review sales and leads.", source: "“Build a dashboard for our team to track sales and leads.”", status: "confirmed" },
        { id: "meridian-c2", title: "Team-facing internal tool", description: "The dashboard is intended for internal team use.", source: inv.clientRequest, status: "confirmed" },
      ],
      unclearRequirements: [
        { id: "meridian-u1", title: "Metric definitions", description: "Required sales and lead metrics, time ranges, and definitions are unspecified.", status: "unclear" },
        { id: "meridian-u2", title: "Role and permission model", description: "It is unclear whether roles or record-level permissions are needed.", status: "unclear" },
      ],
      missingRequirements: [
        { id: "meridian-m1", title: "Data sources", description: "CRM, spreadsheet, or database sources have not been identified.", status: "missing" },
        { id: "meridian-m2", title: "Refresh and export behavior", description: "Refresh cadence and export expectations are unspecified.", status: "missing" },
      ],
      risks: [
        { id: "meridian-r1", title: "Undefined KPI definitions", description: "Teams may calculate pipeline and conversion metrics differently.", priority: "high", category: "Scope", likelihood: "high", impact: "high" },
        { id: "meridian-r2", title: "Data integration complexity", description: "Unknown source systems could require significant transformation or access work.", priority: "high", category: "Technical", likelihood: "medium", impact: "high" },
      ],
      evidence: [
        { id: "meridian-e1", clientPhrase: inv.clientRequest, finding: "Internal dashboard for sales and lead tracking", section: "confirmed" },
        { id: "meridian-e2", clientPhrase: "Build a dashboard", finding: "Interface and reporting capability requested", section: "unclear" },
      ],
      questions: [
        { id: "meridian-q1", question: "Which sales and lead metrics must appear in the first release?", reason: "Required metrics determine the dashboard model and layout.", priority: "critical", relatedSection: "unclear", agent: "Clarification Agent", status: "pending" },
        { id: "meridian-q2", question: "Which systems contain the source data?", reason: "Source systems affect integration scope and refresh behavior.", priority: "high", relatedSection: "missing", agent: "Clarification Agent", status: "pending" },
        { id: "meridian-q3", question: "Who can view, filter, or export each type of record?", reason: "Roles and permissions must be established before interface work.", priority: "medium", relatedSection: "unclear", agent: "Clarification Agent", status: "pending" },
      ],
      agentFindings: [
        { agent: "Requirement Analyst", status: "completed", findings: ["Internal dashboard requested", "Sales and lead tracking are core capabilities"], confidence: 88 },
        { agent: "Intent Detective", status: "completed", findings: ["Objective: provide team reporting visibility"], confidence: 82 },
        { agent: "Risk Analyst", status: "completed", findings: ["KPI definitions are undefined", "Source integrations are unknown"], confidence: 86 },
        { agent: "Clarification Agent", status: "completed", findings: ["Metrics, sources, roles, and refresh behavior need clarification"], confidence: 91 },
        { agent: "Missing Decisions Agent", status: "completed", findings: ["Data source and access decisions remain open"], confidence: 84 },
        { agent: "Validation Agent", status: "completed", findings: ["Core request is traced to the client's words"], confidence: 90 },
      ],
      approvalStatus: "pending",
    };
  }

  if (inv.id === "inv-103") {
    return {
      ...inv,
      summary: "Sample investigation of a simple mobile appointment booking MVP.",
      confirmedRequirements: [
        { id: "nova-c1", title: "Mobile appointment booking", description: "Users should be able to request or book appointments from a mobile experience.", source: inv.clientRequest, status: "confirmed" },
        { id: "nova-c2", title: "Simple MVP scope", description: "The initial release is expected to remain small and focused.", source: "“something simple”", status: "confirmed" },
      ],
      unclearRequirements: [
        { id: "nova-u1", title: "Booking and availability model", description: "Rules for availability, providers, and appointment duration are unspecified.", status: "unclear" },
        { id: "nova-u2", title: "Platform scope", description: "Native mobile, responsive web, or cross-platform delivery is unclear.", status: "unclear" },
      ],
      missingRequirements: [
        { id: "nova-m1", title: "Authentication", description: "Customer account and sign-in requirements are not stated.", status: "missing" },
        { id: "nova-m2", title: "Cancellation and rescheduling", description: "Post-booking workflows are not described.", status: "missing" },
        { id: "nova-m3", title: "Notifications", description: "Confirmation, reminder, and cancellation notification channels are unspecified.", status: "missing" },
      ],
      risks: [
        { id: "nova-r1", title: "Scheduling rule ambiguity", description: "Unclear availability rules could produce conflicting or invalid appointments.", priority: "high", category: "Technical", likelihood: "high", impact: "high" },
        { id: "nova-r2", title: "MVP scope pressure", description: "Adding account, payment, and notification flows could undermine a simple pilot.", priority: "medium", category: "Scope", likelihood: "medium", impact: "medium" },
      ],
      evidence: [
        { id: "nova-e1", clientPhrase: inv.clientRequest, finding: "Mobile appointment booking application requested", section: "confirmed" },
        { id: "nova-e2", clientPhrase: "“something simple”", finding: "MVP prioritizes a restrained initial scope", section: "unclear" },
      ],
      questions: [
        { id: "nova-q1", question: "Which target platforms should the MVP support?", reason: "Platform choice affects delivery cost and technical architecture.", priority: "critical", relatedSection: "unclear", agent: "Clarification Agent", status: "pending" },
        { id: "nova-q2", question: "How should availability and appointment duration be configured?", reason: "Scheduling rules are required to define a valid booking flow.", priority: "high", relatedSection: "unclear", agent: "Clarification Agent", status: "pending" },
        { id: "nova-q3", question: "Must customers create accounts or can they book as guests?", reason: "Authentication changes account, privacy, and booking management flows.", priority: "high", relatedSection: "missing", agent: "Clarification Agent", status: "pending" },
      ],
      agentFindings: [
        { agent: "Requirement Analyst", status: "completed", findings: ["Mobile booking experience requested", "A simple MVP is requested"], confidence: 88 },
        { agent: "Intent Detective", status: "completed", findings: ["Objective: let customers book appointments quickly"], confidence: 84 },
        { agent: "Risk Analyst", status: "completed", findings: ["Availability rules are unclear", "MVP scope can expand"], confidence: 87 },
        { agent: "Clarification Agent", status: "completed", findings: ["Platform, scheduling, and account decisions need clarification"], confidence: 92 },
        { agent: "Missing Decisions Agent", status: "completed", findings: ["Authentication, notifications, and booking changes remain undecided"], confidence: 86 },
        { agent: "Validation Agent", status: "completed", findings: ["Mobile booking and simple-MVP intent are traced to the request"], confidence: 90 },
      ],
      approvalStatus: "pending",
    };
  }

  return {
    ...MOCK_INVESTIGATION_DETAIL,
    ...inv,
    summary: "Sample investigation of an initial e-commerce store.",
    approvalStatus: "pending",
  };
}
