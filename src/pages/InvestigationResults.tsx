import { useLocation } from "react-router-dom";
import { ChevronRight, ShieldAlert, AlertTriangle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AgentStatusCard } from "@/components/investigation/AgentStatus";
import { FindingCard } from "@/components/investigation/FindingCard";
import { PriorityBadge } from "@/components/investigation/AgentStatus";
import type {
  AgentFinding,
  ClarificationQuestion,
  EvidenceItem,
  RequirementItem,
  RiskItem,
} from "@/types";

interface LocationState {
  projectName?: string;
  clientRequest?: string;
  inputType?: string;
}

const MOCK_NOTICE =
  "Demo data — clearly labelled mock findings. No AI agents ran; nothing here is real analysis.";

const confirmedRequirements: RequirementItem[] = [
  {
    id: "req-1",
    title: "Online store / e-commerce website",
    description: "Client wants an online store where customers can browse products.",
    source: "“I need an online store, fast.”",
  },
  {
    id: "req-2",
    title: "Product browsing",
    description: "Customers must be able to browse products.",
    source: "“…where customers can browse products and pay.”",
  },
  {
    id: "req-3",
    title: "Payment capability",
    description: "Customers must be able to pay for products.",
    source: "“…where customers can browse products and pay.”",
  },
  {
    id: "req-4",
    title: "Performance / speed",
    description: "The store should be fast.",
    source: "“It should be fast.”",
  },
];

const unclearRequirements: RequirementItem[] = [
  {
    id: "unclear-1",
    title: "Platform / technology",
    description: "No mention of which platform, CMS, or stack should be used.",
    source: "“I need an online store” — no platform specified.",
  },
  {
    id: "unclear-2",
    title: "Product catalogue size",
    description: "How many products will be listed is not stated.",
    source: "“browse products” — quantity undefined.",
  },
  {
    id: "unclear-3",
    title: "Definition of fast",
    description: "No measurable performance target (load time, uptime, etc.).",
    source: "“It should be fast.”",
  },
];

const missingRequirements: RequirementItem[] = [
  {
    id: "missing-1",
    title: "Payment provider",
    description: "No payment gateway or method mentioned (Stripe, PayPal, cards, etc.).",
  },
  {
    id: "missing-2",
    title: "Product inventory management",
    description: "No mention of stock tracking or inventory levels.",
  },
  {
    id: "missing-3",
    title: "Shipping / fulfilment",
    description: "No shipping zones, rates, or fulfilment process described.",
  },
  {
    id: "missing-4",
    title: "User accounts",
    description: "No mention of customer registration, login, or order history.",
  },
];

const risks: RiskItem[] = [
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

const evidence: EvidenceItem[] = [
  { id: "ev-1", clientPhrase: "“I need an online store, fast.”", finding: "Online store / e-commerce website", section: "confirmed" },
  { id: "ev-2", clientPhrase: "“…where customers can browse products and pay.”", finding: "Product browsing", section: "confirmed" },
  { id: "ev-3", clientPhrase: "“…where customers can browse products and pay.”", finding: "Payment capability", section: "confirmed" },
  { id: "ev-4", clientPhrase: "“It should be fast.”", finding: "Performance / speed", section: "confirmed" },
  { id: "ev-5", clientPhrase: "“I need an online store”", finding: "Platform / technology not specified", section: "unclear" },
];

const questions: ClarificationQuestion[] = [
  {
    id: "q-1",
    question: "Which e-commerce platform do you prefer (Shopify, WooCommerce, custom build)?",
    reason: "Platform affects timeline, cost, and hosting requirements.",
    priority: "critical",
    relatedSection: "unclear",
    agent: "Clarification Agent",
  },
  {
    id: "q-2",
    question: "Which payment methods should be supported (cards, PayPal, Apple Pay)?",
    reason: "No payment provider was mentioned in the request.",
    priority: "high",
    relatedSection: "missing",
    agent: "Clarification Agent",
  },
  {
    id: "q-3",
    question: "How many products will be in the initial catalogue?",
    reason: "Catalogue size affects site architecture and admin tooling.",
    priority: "medium",
    relatedSection: "unclear",
    agent: "Clarification Agent",
  },
  {
    id: "q-4",
    question: "What does “fast” mean — target page load time in seconds?",
    reason: "Performance target needs to be measurable and testable.",
    priority: "medium",
    relatedSection: "unclear",
    agent: "Clarification Agent",
  },
];

const agentFindings: AgentFinding[] = [
  {
    agent: "Requirement Analyst",
    status: "completed",
    findings: confirmedRequirements.map((r) => r.title),
    confidence: 85,
  },
  {
    agent: "Intent Detective",
    status: "completed",
    findings: ["Underlying objective: sell products online", "Ambiguity: platform and scale undefined"],
    confidence: 70,
  },
  {
    agent: "Risk Analyst",
    status: "completed",
    findings: risks.map((r) => r.title),
    confidence: 80,
  },
  {
    agent: "Clarification Agent",
    status: "completed",
    findings: questions.map((q) => q.question),
    confidence: 90,
  },
  {
    agent: "Validation Agent",
    status: "completed",
    findings: ["All confirmed requirements traced to client phrases", "No unsupported assumptions marked as confirmed"],
    confidence: 95,
  },
] as AgentFinding[];

const renderRequirementItem = (item: RequirementItem, type: string) => (
  <div key={item.id} className="p-4 border border-slate-100 rounded-lg bg-white">
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
      <h4 className="font-semibold text-slate-900">{item.title}</h4>
      <Badge variant="outline" className="text-[10px]">
        {type}
      </Badge>
    </div>
    <p className="text-sm text-slate-600 mb-2">{item.description}</p>
    {item.source && (
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <ChevronRight className="w-3 h-3" />
        <span className="italic">{item.source}</span>
      </div>
    )}
  </div>
);

const renderRiskItem = (item: RiskItem) => (
  <div key={item.id} className="p-4 border border-slate-100 rounded-lg bg-white">
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
      <h4 className="font-semibold text-slate-900">{item.title}</h4>
      <PriorityBadge priority={item.priority} />
    </div>
    <p className="text-sm text-slate-600 mb-2">{item.description}</p>
    <div className="flex items-center gap-3 text-xs text-slate-500">
      <span>{item.category}</span>
      <span>{item.likelihood} likelihood</span>
      <span>{item.impact} impact</span>
    </div>
  </div>
);

const renderEvidenceItem = (item: EvidenceItem) => (
  <div key={item.id} className="p-4 border border-slate-100 rounded-lg bg-white">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
        Evidence {item.id.slice(-1)}
      </span>
      <Badge variant="secondary" className="text-[10px]">
        {item.section}
      </Badge>
    </div>
    <p className="text-sm text-slate-600 italic mb-2">{item.clientPhrase}</p>
    <p className="text-sm text-slate-900">{item.finding}</p>
  </div>
);

const renderQuestionItem = (item: ClarificationQuestion) => (
  <div key={item.id} className="p-4 border border-slate-100 rounded-lg bg-white">
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-2">
      <div>
        <p className="text-sm text-slate-900">{item.question}</p>
        <p className="text-xs text-slate-500 mt-1">{item.reason}</p>
      </div>
      <div className="flex items-center gap-2">
        <PriorityBadge priority={item.priority} />
        <span className="text-xs text-slate-500">{item.agent}</span>
      </div>
    </div>
  </div>
);

export const InvestigationResults = () => {
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;
  const navigate = useNavigate();

  const hasFindings =
    confirmedRequirements.length > 0 ||
    unclearRequirements.length > 0 ||
    missingRequirements.length > 0 ||
    risks.length > 0 ||
    evidence.length > 0 ||
    questions.length > 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="container-page py-8 md:py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-1">
              Investigation Results
            </h1>
            <p className="text-sm text-slate-500">
              Findings for {state.projectName ?? "Untitled project"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link to="/">Back to dashboard</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link to="/investigations/new">New Investigation</Link>
            </Button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 mb-8">
          <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border-amber-100 rounded-md px-3 py-2 mb-3">
            <AlertTriangle className="w-3 h-3 mr-1.5" />
            <span>{MOCK_NOTICE}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <p className="text-slate-600"><span className="font-medium text-slate-900">Client request type:</span> {state.inputType ?? "—"}</p>
            <p className="text-slate-600"><span className="font-medium text-slate-900">Raw client request:</span> “{state.clientRequest ?? "—"}”</p>
          </div>
        </div>

        {/* Agent status strip */}
        <Card className="mb-8">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-500" />
              <CardTitle>Agent findings</CardTitle>
              <Badge variant="secondary" className="ml-auto text-[10px]">
                5 agents complete
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 border-t border-slate-100">
              {agentFindings.map((f) => (
                <AgentStatusCard key={f.agent} finding={f} />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Findings sections */}
        <div className="space-y-0">
          {hasFindings ? (
            <>
              <FindingCard
                type="confirmed"
                title="Confirmed Requirements"
                items={confirmedRequirements.map((r) => renderRequirementItem(r, "confirmed"))}
                emptyMessage="No requirements confirmed by the client's words."
              />
              <FindingCard
                type="unclear"
                title="Unclear Requirements"
                items={unclearRequirements.map((r) => renderRequirementItem(r, "unclear"))}
                emptyMessage="No unclear requirements identified."
              />
              <FindingCard
                type="missing"
                title="Missing Requirements"
                items={missingRequirements.map((r) => renderRequirementItem(r, "missing"))}
                emptyMessage="No missing requirements identified."
              />
              <FindingCard
                type="risk"
                title="Risk Register"
                items={risks.map((r) => renderRiskItem(r))}
                emptyMessage="No risks identified."
              />
              <FindingCard
                type="evidence"
                title="Evidence"
                items={evidence.map((e) => renderEvidenceItem(e))}
                emptyMessage="No evidence traced."
              />
              <FindingCard
                type="question"
                title="Clarification Questions"
                items={questions.map((q) => renderQuestionItem(q))}
                emptyMessage="No clarification questions."
              />
            </>
          ) : (
            <Card className="mb-8">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-4">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">No findings yet</h3>
                <p className="text-sm text-slate-500 mb-6">
                  Start an investigation to see confirmed requirements, risks, and clarification
                  questions.
                </p>
                <Button asChild>
                  <Link to="/investigations/new">Start Investigation</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        <CardFooter className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Clarivex frontend milestone — demo data only. Backend and LangGraph agents integrate
              next.
            </p>
            <Button variant="ghost" onClick={() => navigate("/")}>
              Done
            </Button>
          </div>
        </CardFooter>
      </div>

      <Footer />
    </div>
  );
};
