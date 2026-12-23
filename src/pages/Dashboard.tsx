
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Clock,
  FileText,
  AlertTriangle,
  CheckCircle,
  Layout,
  Mail,
  ChevronRight,
  Loader2,
} from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { VantaWaves } from "@/components/ui/VantaWaves";

import type { Investigation, InvestigationStatus } from "@/types";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

type ProjectRecord = {
  id: number;
  title: string;
  original_request: string;
  status: string;
  created_at: string;
};

type AnalysisRecord = {
  result?: {
    requirements?: unknown[];
    ambiguities?: unknown[];
    risks?: unknown[];
    clarification_questions?: unknown[];
    missing_decisions?: unknown[];
  };
};

const statusLabels: Record<InvestigationStatus, string> = {
  draft: "Draft",
  investigating: "Investigating",
  completed: "Completed",
  archived: "Archived",
};

const statusVariants: Record<InvestigationStatus, string> = {
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  investigating:
    "bg-blue-50 text-blue-700 border-blue-100 transition-all duration-200 group-hover:border-blue-200 group-hover:shadow-sm",
  completed:
    "bg-green-50 text-green-700 border-green-100 transition-all duration-200 group-hover:border-green-200 group-hover:shadow-sm",
  archived: "bg-slate-100 text-slate-500 border-slate-200",
};

const statusOrder: InvestigationStatus[] = [
  "draft",
  "investigating",
  "completed",
  "archived",
];

const mapProjectStatus = (status: string): InvestigationStatus => {
  switch (status.toLowerCase()) {
    case "created":
    case "draft":
      return "draft";

    case "analyzed":
    case "brief_generated":
    case "completed":
      return "completed";

    case "archived":
      return "archived";

    default:
      return "investigating";
  }
};

const getArray = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [];

const getLatestAnalysis = async (projectId: number) => {
  try {
    const response = await fetch(
      `${API_URL}/api/projects/${projectId}/analyses`
    );

    if (!response.ok) return null;

    const data = await response.json();

    const analyses: AnalysisRecord[] = Array.isArray(data)
      ? data
      : data.analyses ?? [];

    if (!analyses.length) return null;

    return analyses[analyses.length - 1].result ?? null;
  } catch {
    return null;
  }
};

export const Dashboard = () => {
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/api/projects`);

        if (!response.ok) {
          throw new Error("Unable to fetch projects from the backend.");
        }

        const data = await response.json();

        const projects: ProjectRecord[] = Array.isArray(data)
          ? data
          : data.projects ?? [];

        const projectDetails = await Promise.all(
          projects.map(async (project) => {
            const analysis = await getLatestAnalysis(project.id);

            const requirements = getArray(analysis?.requirements);
            const ambiguities = getArray(analysis?.ambiguities);
            const risks = getArray(analysis?.risks);
            const questions = getArray(analysis?.clarification_questions);
            const decisions = getArray(analysis?.missing_decisions);

            const totalFindings =
              requirements.length +
              ambiguities.length +
              risks.length +
              questions.length +
              decisions.length;

            const investigation: Investigation = {
              id: String(project.id),
              projectName: project.title,
              clientRequest: project.original_request,
              inputType: "brief",
              status: mapProjectStatus(project.status),
              createdAt: project.created_at,
              updatedAt: project.created_at,
              pendingClarifications: questions.length,
              totalFindings,
              riskCount: risks.length,
            };

            return investigation;
          })
        );

        if (!cancelled) {
          setInvestigations(projectDetails);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading the dashboard."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const totalInvestigations = investigations.length;

  const pendingClarifications = investigations.reduce(
    (sum, investigation) =>
      sum + investigation.pendingClarifications,
    0
  );

  const totalFindings = investigations.reduce(
    (sum, investigation) => sum + investigation.totalFindings,
    0
  );

  const totalRisks = investigations.reduce(
    (sum, investigation) => sum + investigation.riskCount,
    0
  );

  const stats = [
    {
      title: "Investigations",
      value: totalInvestigations,
      change: "Total projects created",
      icon: FileText,
    },
    {
      title: "Pending clarifications",
      value: pendingClarifications,
      change: "Awaiting client input",
      icon: Clock,
    },
    {
      title: "Findings extracted",
      value: totalFindings,
      change: "From saved AI analyses",
      icon: CheckCircle,
    },
    {
      title: "Risks identified",
      value: totalRisks,
      change: "Requires review",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="flex flex-col lg:flex-row">
        <Sidebar />

        <main className="flex-1">
          <div className="container-page py-6 md:py-8">
            <section
              className="dashboard-waves-hero relative isolate mb-8 overflow-hidden rounded-2xl border border-blue-100/80 content-reveal"
              data-reveal
            >
              <VantaWaves />
              <div className="dashboard-waves-overlay pointer-events-none absolute inset-0" />

              <div className="relative z-10 flex min-h-[210px] flex-col justify-between gap-8 p-6 sm:p-8 lg:min-h-[220px] lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <h1 className="page-title text-slate-950">
                    Dashboard
                  </h1>
                  <p className="mt-2 text-sm sm:text-base text-slate-600">
                    Overview of your investigations
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Link to="/investigations/new">
                    <Button className="shadow-sm">
                      New Investigation
                    </Button>
                  </Link>
                </div>
              </div>
            </section>

            {/* Summary cards */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-5 mb-8 md:mb-10"
              data-reveal
            >
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <Card key={stat.title} className="p-5 card-reveal">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-500">
                          {stat.title}
                        </p>
                        <p className="text-2xl font-bold text-slate-900">
                          {loading ? "—" : stat.value}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          {stat.change}
                        </p>
                      </div>

                      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Recent investigations */}
            <div
              className="grid lg:grid-cols-3 gap-5 md:gap-6"
              data-reveal
            >
              <div className="lg:col-span-2">
                <Card className="overflow-hidden glass-panel-blue transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-px">
                  <CardHeader className="flex flex-row items-center justify-between pb-4">
                    <CardTitle>Recent investigations</CardTitle>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.location.reload()}
                    >
                      Refresh
                    </Button>
                  </CardHeader>

                  <CardContent className="p-0 pt-0">
                    {loading ? (
                      <div className="p-12 text-center">
                        <Loader2 className="w-7 h-7 animate-spin mx-auto mb-3 text-blue-600" />
                        <p className="text-sm text-slate-500">
                          Loading your projects...
                        </p>
                      </div>
                    ) : error ? (
                      <div className="p-8 text-center">
                        <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-3" />
                        <h3 className="font-semibold text-slate-900 mb-2">
                          Could not load projects
                        </h3>
                        <p className="text-sm text-slate-500 mb-5">
                          {error}
                        </p>
                        <Button
                          onClick={() => window.location.reload()}
                        >
                          Try Again
                        </Button>
                      </div>
                    ) : investigations.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-4">
                          <FileText className="w-6 h-6" />
                        </div>

                        <h3 className="font-semibold text-slate-900 mb-2">
                          No investigations yet
                        </h3>

                        <p className="text-sm text-slate-500 mb-6">
                          Start your first investigation to see real project
                          data here.
                        </p>

                        <Button asChild>
                          <Link to="/investigations/new">
                            Start Investigation
                          </Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="border-t border-slate-100">
                        {investigations.map((investigation, index) => (
                          <Link
                            key={investigation.id}
                            to={`/investigations/${investigation.id}/results`}
                            aria-label={`Open ${investigation.projectName} investigation results`}
                            className="recent-investigation-row group relative flex cursor-pointer items-center justify-between gap-3 py-4 pr-8 border-b border-slate-100 last:border-b-0"
                            style={{
                              animationDelay: `${index * 55}ms`,
                            }}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 shrink-0 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                <Mail className="w-5 h-5" />
                              </div>

                              <div className="min-w-0">
                                <span className="font-medium text-slate-900 group-hover:text-blue-600 transition-colors duration-200">
                                  {investigation.projectName}
                                </span>

                                <p className="text-xs text-slate-500">
                                  Project brief ·{" "}
                                  {new Date(
                                    investigation.createdAt
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <Badge
                                variant="outline"
                                className={statusVariants[investigation.status]}
                              >
                                {statusLabels[investigation.status]}
                              </Badge>

                              <Badge
                                variant="secondary"
                                className="ml-2 hidden sm:inline-flex"
                              >
                                {investigation.pendingClarifications} open
                              </Badge>
                            </div>

                            <ChevronRight
                              aria-hidden="true"
                              className="recent-investigation-arrow absolute right-3 w-4 h-4 text-blue-500"
                            />
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>

                  <CardFooter>
                    <p className="text-xs text-slate-400">
                      Live project data from the CLARIVEX backend.
                    </p>
                  </CardFooter>
                </Card>
              </div>

              {/* Project status */}
              <div className="lg:col-span-1">
                <Card className="p-6 glass-panel transition-[border-color,box-shadow,transform] duration-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Layout className="w-4 h-4" />
                      Project status
                    </CardTitle>

                    <CardDescription className="text-xs text-slate-500">
                      Current distribution of investigations
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="pt-0">
                    <div className="space-y-5">
                      {statusOrder.map((status) => {
                        const count = investigations.filter(
                          (investigation) =>
                            investigation.status === status
                        ).length;

                        return (
                          <div
                            key={status}
                            className="flex items-center justify-between text-sm"
                          >
                            <span className="text-slate-600">
                              {statusLabels[status]}
                            </span>

                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className={statusVariants[status]}
                              >
                                {statusLabels[status]}
                              </Badge>

                              <span className="font-medium text-slate-900">
                                {loading ? "—" : count}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
