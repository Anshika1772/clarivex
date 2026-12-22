
import { useEffect, useState } from "react";
import { useLocation, useParams, Link, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  ShieldAlert,
  AlertTriangle,
  Loader2,
  FileText,
} from "lucide-react";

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
import {
  AgentStatusCard,
  PriorityBadge,
} from "@/components/investigation/AgentStatus";
import { FindingCard } from "@/components/investigation/FindingCard";
import { resolveProjectContext } from "@/utils/projectContext";

import type {
  ClarificationQuestion,
  EvidenceItem,
  RequirementItem,
  RiskItem,
  AgentFinding,
} from "@/types";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

type DataRecord = Record<string, unknown>;

interface InvestigationData {
  projectName: string;
  clientRequest: string;
  inputType: string;
  confirmedRequirements: RequirementItem[];
  unclearRequirements: RequirementItem[];
  missingRequirements: RequirementItem[];
  risks: RiskItem[];
  evidence: EvidenceItem[];
  questions: ClarificationQuestion[];
  agentFindings: AgentFinding[];
  validation: DataRecord;
}

const asRecord = (value: unknown): DataRecord =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as DataRecord)
    : {};

const asArray = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [];

const getText = (
  item: DataRecord,
  keys: string[],
  fallback = ""
): string => {
  for (const key of keys) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return String(value);
  }
  return fallback;
};

const normalizePriority = (
  value: unknown
): "low" | "medium" | "high" | "critical" => {
  const priority = String(value ?? "medium").toLowerCase();

  if (priority === "critical") return "critical";
  if (priority === "high") return "high";
  if (priority === "low") return "low";

  return "medium";
};

const normalizeLevel = (
  value: unknown
): "low" | "medium" | "high" => {
  const level = String(value ?? "medium").toLowerCase();

  if (level === "high" || level === "low") return level;

  return "medium";
};

const mapRequirements = (items: unknown[]): RequirementItem[] =>
  items.map((value, index) => {
    const item = asRecord(value);

    return {
      id: String(item.id ?? `requirement-${index + 1}`),
      title: getText(
        item,
        ["title", "name", "requirement"],
        `Requirement ${index + 1}`
      ),
      description: getText(
        item,
        ["description", "details", "explanation", "requirement"]
      ),
      source: getText(
        item,
        ["source", "source_phrase", "original_phrase", "evidence"]
      ),
      status: "confirmed",
    };
  });

const mapAmbiguities = (items: unknown[]): RequirementItem[] =>
  items.map((value, index) => {
    const item = asRecord(value);

    const interpretations = asArray(item.possible_interpretations)
      .map((entry) => typeof entry === "string" ? entry : "")
      .filter(Boolean);

    const explanation = getText(
      item,
      ["explanation", "description", "reason"],
      "This statement needs clarification."
    );

    return {
      id: String(item.id ?? `ambiguity-${index + 1}`),
      title: getText(
        item,
        ["phrase", "title", "name"],
        `Unclear requirement ${index + 1}`
      ),
      description: [
        explanation,
        interpretations.length
          ? `Possible interpretations: ${interpretations.join("; ")}`
          : "",
      ].filter(Boolean).join("\n\n"),
      source: getText(item, ["source", "source_phrase", "phrase"]),
      status: "unclear",
    };
  });

const mapMissingDecisions = (items: unknown[]): RequirementItem[] =>
  items.map((value, index) => {
    const item = asRecord(value);

    return {
      id: String(item.id ?? `decision-${index + 1}`),
      title: getText(
        item,
        ["decision", "title", "name"],
        `Missing decision ${index + 1}`
      ),
      description: [
        getText(item, ["explanation", "description"]),
        getText(item, ["why_it_matters"], ""),
        getText(item, ["priority"], "")
          ? `Priority: ${getText(item, ["priority"])}`
          : "",
      ].filter(Boolean).join("\n\n"),
      status: "missing",
    };
  });

const mapRisks = (items: unknown[]): RiskItem[] =>
  items.map((value, index) => {
    const item = asRecord(value);

    return {
      id: String(item.id ?? `risk-${index + 1}`),
      title: getText(item, ["title", "name"], `Risk ${index + 1}`),
      description: getText(item, ["description", "explanation"]),
      priority: normalizePriority(item.priority ?? item.impact),
      category: getText(
        item,
        ["category", "related_requirement"],
        "Project risk"
      ),
      likelihood: normalizeLevel(item.likelihood),
      impact: normalizeLevel(item.impact),
    };
  });

const mapQuestions = (items: unknown[]): ClarificationQuestion[] =>
  items.map((value, index) => {
    const item = asRecord(value);

    return {
      id: String(item.id ?? `question-${index + 1}`),
      question: getText(
        item,
        ["question", "text"],
        `Clarification ${index + 1}`
      ),
      reason: getText(
        item,
        ["reason", "explanation"],
        "This information is needed to clarify the project scope."
      ),
      priority: normalizePriority(item.priority),
      relatedSection: getText(
        item,
        ["related_requirement", "related_section"],
        "Project requirements"
      ),
      agent: "Clarification Agent",
      status: "pending",
    };
  });

const mapEvidence = (items: unknown[]): EvidenceItem[] =>
  items.flatMap((value, index) => {
    const item = asRecord(value);
    const phrase = getText(
      item,
      ["source_phrase", "original_phrase", "source", "evidence"]
    );

    if (!phrase) return [];

    return [{
      id: String(item.id ?? `evidence-${index + 1}`),
      clientPhrase: phrase,
      finding: getText(
        item,
        ["description", "title", "requirement"],
        "Requirement extracted from the client request."
      ),
      section: "Confirmed requirement",
    }];
  });

const buildAgentFindings = (
  requirements: RequirementItem[],
  ambiguities: RequirementItem[],
  risks: RiskItem[],
  questions: ClarificationQuestion[],
  decisions: RequirementItem[],
  validation: DataRecord
): AgentFinding[] => {
  const validationFindings = [
    `Validation status: ${getText(validation, ["validation_status"], "Not specified")}`,
    `Unsupported assumptions: ${asArray(validation.unsupported_assumptions).length}`,
    ...asArray(validation.issues).map((issue) =>
      typeof issue === "string" ? issue : JSON.stringify(issue)
    ),
  ];

  return [
    {
      agent: "Requirement Analyst",
      status: "completed",
      findings: requirements.map((item) => item.title),
    },
    {
      agent: "Intent Detective",
      status: "completed",
      findings: ambiguities.map((item) => item.title),
    },
    {
      agent: "Risk Analyst",
      status: "completed",
      findings: risks.map((item) => item.title),
    },
    {
      agent: "Clarification Agent",
      status: "completed",
      findings: questions.map((item) => item.question),
    },
    {
      agent: "Missing Decisions Agent",
      status: "completed",
      findings: decisions.map((item) => item.title),
    },
    {
      agent: "Validation Agent",
      status: "completed",
      findings: validationFindings,
    },
  ];
};

const normalizeAnalysis = (
  raw: unknown,
  projectName: string,
  clientRequest: string,
  inputType: string
): InvestigationData => {
  const data = asRecord(raw);
  const validation = asRecord(data.validation);

  const requirements = mapRequirements(asArray(data.requirements));
  const ambiguities = mapAmbiguities(asArray(data.ambiguities));
  const risks = mapRisks(asArray(data.risks));
  const questions = mapQuestions(asArray(data.clarification_questions));
  const decisions = mapMissingDecisions(asArray(data.missing_decisions));

  return {
    projectName,
    clientRequest,
    inputType,
    confirmedRequirements: requirements,
    unclearRequirements: ambiguities,
    missingRequirements: decisions,
    risks,
    evidence: mapEvidence(asArray(data.requirements)),
    questions,
    agentFindings: buildAgentFindings(
      requirements,
      ambiguities,
      risks,
      questions,
      decisions,
      validation
    ),
    validation,
  };
};

const renderRequirementItem = (
  item: RequirementItem,
  type: string
) => (
  <div key={item.id} className="p-4 border border-slate-100 rounded-lg bg-white">
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
      <h4 className="font-semibold text-slate-900">{item.title}</h4>
      <Badge variant="outline" className="text-[10px]">{type}</Badge>
    </div>

    <p className="text-sm text-slate-600 mb-2 whitespace-pre-line">
      {item.description}
    </p>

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

  const navigationState = (location.state ?? {}) as DataRecord;

  const projectContext = id
    ? resolveProjectContext(id, location.state)
    : "";

  const [investigation, setInvestigation] =
    useState<InvestigationData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadInvestigation = async () => {
      setLoading(true);
      setError("");

      try {
        const projectName = getText(
          navigationState,
          ["projectName"],
          "Untitled Project"
        );

        const clientRequest = getText(
          navigationState,
          ["clientRequest"],
          ""
        );

        const inputType = getText(
          navigationState,
          ["inputType"],
          "brief"
        );

        const navigationAnalysis = navigationState.analysis;

        if (navigationAnalysis) {
          const normalized = normalizeAnalysis(
            navigationAnalysis,
            projectName,
            clientRequest,
            inputType
          );

          if (!cancelled) {
            setInvestigation(normalized);
            setLoading(false);
          }

          return;
        }

        if (!id) {
          throw new Error("Project ID is missing.");
        }

        const [projectResponse, analysesResponse] = await Promise.all([
          fetch(`${API_URL}/api/projects/${id}`),
          fetch(`${API_URL}/api/projects/${id}/analyses`),
        ]);

        if (!projectResponse.ok) {
          throw new Error("Could not load this project.");
        }

        if (!analysesResponse.ok) {
          throw new Error("Could not load saved investigation results.");
        }

        const project = asRecord(await projectResponse.json());
        const analysesData = await analysesResponse.json();

        const analyses = Array.isArray(analysesData)
          ? analysesData
          : asArray(asRecord(analysesData).analyses);

        if (!analyses.length) {
          throw new Error("No saved analysis found for this project.");
        }

        const latestAnalysis = asRecord(analyses[analyses.length - 1]);
        const result = latestAnalysis.result ?? latestAnalysis;

        const normalized = normalizeAnalysis(
          result,
          getText(project, ["title"], "Untitled Project"),
          getText(project, ["original_request"], ""),
          inputType
        );

        if (!cancelled) {
          setInvestigation(normalized);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading results."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadInvestigation();

    return () => {
      cancelled = true;
    };
  }, [id, location.state]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-slate-500 mx-auto mb-3" />
          <p className="text-sm text-slate-600">
            Loading real investigation results...
          </p>
        </div>
      </div>
    );
  }

  if (error || !investigation) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />

          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Investigation results unavailable
          </h2>

          <p className="text-sm text-slate-500 mb-5">
            {error || "The investigation could not be loaded."}
          </p>

          <Button onClick={() => navigate("/dashboard")}>
            Back to dashboard
          </Button>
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

  const validationStatus = getText(
    investigation.validation,
    ["validation_status"],
    "Not available"
  );

  const isValid = investigation.validation.is_valid;

  const briefNavigationState = {
    investigationId: id,
    projectId: id,
    projectContext,
    projectName: investigation.projectName,
    clientRequest: investigation.clientRequest,
    inputType: investigation.inputType,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="container-page py-8 md:py-12">
        <div
          className="page-header flex flex-col md:flex-row md:items-start md:justify-between gap-5 content-reveal"
          data-reveal
        >
          <div>
            <h1 className="page-title">Investigation Results</h1>
            <p className="page-description">
              Findings for {investigation.projectName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="ghost" asChild>
              <Link to="/dashboard">Back to dashboard</Link>
            </Button>

            <Button variant="secondary" asChild>
              <Link
                to={`/investigations/${id}/brief`}
                state={briefNavigationState}
              >
                <FileText className="w-4 h-4 mr-2" />
                Project Brief
              </Link>
            </Button>

            {investigation.questions.length > 0 ? (
              <Button variant="secondary" asChild>
                <Link
                  to={`/investigations/${id}/clarify`}
                  state={{
                    investigationId: id,
                    projectId: id,
                    projectContext,
                    projectName: investigation.projectName,
                    clientRequest: investigation.clientRequest,
                    questions: investigation.questions,
                  }}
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

        <div
          className="glass-panel-blue rounded-xl p-5 md:p-6 mb-8"
          data-reveal
        >
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-md px-3 py-2 mb-3">
            <ShieldAlert className="w-3 h-3" />
            <span>Real backend analysis — not mock/demo data.</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <p className="text-slate-600">
              <span className="font-medium text-slate-900">
                Client request type:
              </span>{" "}
              {investigation.inputType}
            </p>

            <p className="text-slate-600">
              <span className="font-medium text-slate-900">
                Validation:
              </span>{" "}
              {validationStatus}
            </p>

            <p className="text-slate-600 md:col-span-2">
              <span className="font-medium text-slate-900">
                Raw client request:
              </span>{" "}
              “{investigation.clientRequest}”
            </p>

            {projectContext && (
              <p className="text-slate-600 md:col-span-2">
                <span className="font-medium text-slate-900">
                  Project context:
                </span>{" "}
                {projectContext}
              </p>
            )}
          </div>
        </div>

        <Card className="glass-panel mb-8" data-reveal>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-500" />

              <CardTitle>Agent findings</CardTitle>

              <Badge variant="secondary" className="ml-auto text-[10px]">
                {investigation.agentFindings.length} agents processed
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-0 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 border-t border-slate-100">
              {investigation.agentFindings.map((finding) => (
                <AgentStatusCard
                  key={finding.agent}
                  finding={finding}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-0">
          {hasFindings ? (
            <>
              <FindingCard
                type="confirmed"
                title="Confirmed Requirements"
                items={investigation.confirmedRequirements.map((item) =>
                  renderRequirementItem(item, "confirmed")
                )}
                emptyMessage="No requirements confirmed by the client's words."
              />

              <FindingCard
                type="unclear"
                title="Unclear Requirements"
                items={investigation.unclearRequirements.map((item) =>
                  renderRequirementItem(item, "unclear")
                )}
                emptyMessage="No unclear requirements identified."
              />

              <FindingCard
                type="missing"
                title="Missing Decisions"
                items={investigation.missingRequirements.map((item) =>
                  renderRequirementItem(item, "missing decision")
                )}
                emptyMessage="No missing decisions identified."
              />

              <FindingCard
                type="risk"
                title="Risk Register"
                items={investigation.risks.map(renderRiskItem)}
                emptyMessage="No risks identified."
              />

              <FindingCard
                type="evidence"
                title="Evidence"
                items={investigation.evidence.map(renderEvidenceItem)}
                emptyMessage="No source evidence was returned."
              />

              <FindingCard
                type="question"
                title="Clarification Questions"
                items={investigation.questions.map(renderQuestionItem)}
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
                  No findings returned
                </h3>

                <p className="text-sm text-slate-500 mb-6">
                  The backend returned an analysis, but no findings were available to display.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Validation Report</CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            <p className="text-sm text-slate-700">
              <strong>Validation status:</strong> {validationStatus}
            </p>

            <p className="text-sm text-slate-700">
              <strong>Valid:</strong>{" "}
              {typeof isValid === "boolean"
                ? (isValid ? "Yes" : "Needs review")
                : "Not specified"}
            </p>

            {asArray(investigation.validation.unsupported_assumptions).length > 0 && (
              <div>
                <p className="text-sm font-semibold text-slate-800 mb-2">
                  Unsupported assumptions
                </p>

                <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                  {asArray(investigation.validation.unsupported_assumptions).map(
                    (item, index) => (
                      <li key={index}>
                        {typeof item === "string"
                          ? item
                          : JSON.stringify(item)}
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

            {asArray(investigation.validation.issues).length > 0 && (
              <div>
                <p className="text-sm font-semibold text-slate-800 mb-2">
                  Issues
                </p>

                <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                  {asArray(investigation.validation.issues).map(
                    (item, index) => (
                      <li key={index}>
                        {typeof item === "string"
                          ? item
                          : JSON.stringify(item)}
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <CardFooter className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full">
            <p className="text-xs text-slate-400">
              CLARIVEX — AI-assisted investigation with human review.
            </p>

            <Button
              variant="ghost"
              onClick={() => navigate("/dashboard")}
            >
              Done
            </Button>
          </div>
        </CardFooter>
      </div>

      <Footer />
    </div>
  );
};
