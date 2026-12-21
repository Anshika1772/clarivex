import { useLocation, useParams } from "react-router-dom";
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
import { mockInvestigationService } from "@/services/mockInvestigationService";
import { resolveProjectContext } from "@/utils/projectContext";
import type {
  ClarificationQuestion,
  EvidenceItem,
  RequirementItem,
  RiskItem,
} from "@/types";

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
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const projectContext = id ? resolveProjectContext(id, location.state) : "";

  const investigation = mockInvestigationService.getInvestigation(id ?? "");

  if (!investigation) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Investigation not found
          </h2>
          <p className="text-sm text-slate-500">
            The investigation you requested does not exist.
          </p>
        </div>
      </div>
    );
  }

  const hasFindings =
    investigation.confirmedRequirements.length > 0 ||
    investigation.unclearRequirements.length > 0 ||
    investigation.missingRequirements.length > 0 ||
    investigation.risks.length > 0 ||
    investigation.evidence.length > 0 ||
    investigation.questions.length > 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="container-page py-8 md:py-12">
        <div className="page-header flex flex-col md:flex-row md:items-start md:justify-between gap-5 content-reveal" data-reveal>
          <div>
            <h1 className="page-title">
              Investigation Results
            </h1>
            <p className="page-description">
              Findings for {investigation.projectName}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link to="/dashboard">Back to dashboard</Link>
            </Button>
            {investigation.questions.some((q) => q.status === "pending") ? (
              <Button variant="secondary" asChild>
                <Link
                  to={`/investigations/${id}/clarify`}
                  state={{ investigationId: id, projectContext }}
                >
                  Answer Clarification Questions
                </Link>
              </Button>
            ) : (
              <Button variant="ghost" asChild>
                <Link to="/investigations/new">New Investigation</Link>
              </Button>
            )}
          </div>
        </div>

        {/* Mock notice */}
        <div className="glass-panel-blue rounded-xl p-5 md:p-6 mb-8" data-reveal>
          <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border-amber-100 rounded-md px-3 py-2 mb-3">
            <AlertTriangle className="w-3 h-3 mr-1.5" />
            <span>{mockInvestigationService.getMockNotice()}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <p className="text-slate-600">
              <span className="font-medium text-slate-900">Client request type:</span>{" "}
              {investigation.inputType}
            </p>
            <p className="text-slate-600">
              <span className="font-medium text-slate-900">Raw client request:</span>{" "}
              “{investigation.clientRequest}”
            </p>
            {projectContext && (
              <p className="text-slate-600 md:col-span-2">
                <span className="font-medium text-slate-900">Project context:</span>{" "}
                {projectContext}
              </p>
            )}
            {investigation.summary && (
              <p className="text-slate-600 md:col-span-2">
                <span className="font-medium text-slate-900">Demo summary:</span>{" "}
                {investigation.summary}
              </p>
            )}
          </div>
        </div>

        {/* Agent status strip */}
        <Card className="glass-panel mb-8" data-reveal>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-500" />
              <CardTitle>Agent findings</CardTitle>
              <Badge variant="secondary" className="ml-auto text-[10px]">
                {investigation.agentFindings.length} agents complete
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 border-t border-slate-100">
              {investigation.agentFindings.map((f) => (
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
                items={investigation.confirmedRequirements.map((r) =>
                  renderRequirementItem(r, "confirmed")
                )}
                emptyMessage="No requirements confirmed by the client's words."
              />
              <FindingCard
                type="unclear"
                title="Unclear Requirements"
                items={investigation.unclearRequirements.map((r) =>
                  renderRequirementItem(r, "unclear")
                )}
                emptyMessage="No unclear requirements identified."
              />
              <FindingCard
                type="missing"
                title="Missing Requirements"
                items={investigation.missingRequirements.map((r) =>
                  renderRequirementItem(r, "missing")
                )}
                emptyMessage="No missing requirements identified."
              />
              <FindingCard
                type="risk"
                title="Risk Register"
                items={investigation.risks.map((r) => renderRiskItem(r))}
                emptyMessage="No risks identified."
              />
              <FindingCard
                type="evidence"
                title="Evidence"
                items={investigation.evidence.map((e) => renderEvidenceItem(e))}
                emptyMessage="No evidence traced."
              />
              <FindingCard
                type="question"
                title="Clarification Questions"
                items={investigation.questions.map((q) =>
                  renderQuestionItem(q)
                )}
                emptyMessage="No clarification questions."
              />
            </>
          ) : (
            <Card className="mb-8">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-4">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">
                  No findings yet
                </h3>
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full">
            <p className="text-xs text-slate-400">
              Clarivex frontend milestone — demo data only. Backend and LangGraph agents integrate
              next.
            </p>
            <Button variant="ghost" onClick={() => navigate("/dashboard")}>
              Done
            </Button>
          </div>
        </CardFooter>
      </div>

      <Footer />
    </div>
  );
};
