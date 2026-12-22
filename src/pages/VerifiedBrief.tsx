
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  Loader2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Clock,
} from "lucide-react";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

type RecordData = Record<string, any>;

const asRecord = (value: unknown): RecordData =>
  value && typeof value === "object" && !Array.isArray(value)
    ? value as RecordData
    : {};

const asArray = (value: unknown): any[] =>
  Array.isArray(value) ? value : [];

export const VerifiedBrief = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const state = asRecord(location.state);
  const projectName = state.projectName || "Project Brief";
  const originalRequest = state.clientRequest || "";

  const [brief, setBrief] = useState<RecordData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [completedItems, setCompletedItems] = useState<number[]>([]);

  const loadBrief = async () => {
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      setError("Valid Project ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/brief/${id}`);

      if (response.status === 404) {
        setBrief(null);
        return;
      }

      if (!response.ok) {
        throw new Error("Could not load the saved project brief.");
      }

      const data = await response.json();
      setBrief(asRecord(data.project_brief));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrief();
  }, [id]);

  const generateBrief = async () => {
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      setError("Valid Project ID is unavailable.");
      return;
    }

    setGenerating(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/brief`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          project_id: Number(id),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Brief generation failed."
        );
      }

      setBrief(asRecord(data.project_brief));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Brief generation failed."
      );
    } finally {
      setGenerating(false);
    }
  };

  const overview = asRecord(brief?.project_overview);
  const dependencies = asRecord(brief?.dependencies);
  const validation = asRecord(brief?.validation);

  const confirmed = asArray(brief?.confirmed_requirements);
  const unclear = asArray(brief?.unclear_requirements);
  const missing = asArray(brief?.missing_decisions);
  const risks = asArray(brief?.risk_register);
  const questions = asArray(brief?.client_questions);
  const scope = asArray(brief?.scope_of_work);
  const checklist = asArray(brief?.acceptance_checklist);
  const approvals = asArray(brief?.pending_approvals);

  const toggleChecklist = (index: number) => {
    setCompletedItems((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-slate-500" />
          <p className="text-sm text-slate-600">
            Loading project brief...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="container-page py-8 md:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <Link
              to={`/investigations/${id}/results`}
              state={state}
              className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to results
            </Link>

            <h1 className="page-title">Verified Project Brief</h1>
            <p className="page-description">{projectName}</p>
          </div>

          {brief && (
            <Button variant="secondary" onClick={loadBrief}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          )}
        </div>

        {error && (
          <div className="p-4 mb-6 rounded-lg border border-red-200 bg-red-50 text-red-700 flex gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {!brief ? (
          <Card>
            <CardContent className="p-10 text-center">
              <FileText className="w-12 h-12 mx-auto mb-4 text-slate-400" />

              <h2 className="text-xl font-semibold mb-2">
                No Project Brief Found
              </h2>

              <p className="text-sm text-slate-500 mb-6">
                Generate a structured project brief from the investigation results.
              </p>

              <Button
                onClick={generateBrief}
                disabled={generating || !id}
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating Brief...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 mr-2" />
                    Generate Project Brief
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-slate-600" />
                  <CardTitle>Project Overview</CardTitle>
                  <Badge variant="secondary" className="ml-auto">
                    Generated
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <h3 className="font-semibold text-lg text-slate-900">
                  {overview.project_name || projectName}
                </h3>

                <p className="text-sm text-slate-600 whitespace-pre-line">
                  {overview.original_request ||
                    originalRequest ||
                    "No original request available."}
                </p>

                {overview.generated_at && (
                  <p className="text-xs text-slate-400 flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    Generated:{" "}
                    {new Date(overview.generated_at).toLocaleString()}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Scope of Work</CardTitle>
              </CardHeader>
              <CardContent>
                {scope.length ? (
                  <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
                    {scope.map((item, index) => (
                      <li key={index}>{String(item)}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">
                    No confirmed scope items.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Confirmed Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {confirmed.length ? (
                  confirmed.map((item, index) => {
                    const entry = asRecord(item);

                    return (
                      <div
                        key={index}
                        className="p-3 rounded-lg border border-slate-100"
                      >
                        <p className="font-medium text-sm">
                          {entry.requirement || "Requirement"}
                        </p>

                        {entry.description && (
                          <p className="text-sm text-slate-500 mt-1">
                            {entry.description}
                          </p>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">
                    No confirmed requirements.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Unclear Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {unclear.length ? (
                  unclear.map((item, index) => {
                    const entry = asRecord(item);

                    return (
                      <div
                        key={index}
                        className="p-3 rounded-lg border border-amber-100 bg-amber-50"
                      >
                        <p className="font-medium text-sm">
                          {entry.requirement || "Unclear requirement"}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">
                    No unclear requirements.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Missing Decisions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {missing.length ? (
                  missing.map((item, index) => {
                    const entry = asRecord(item);

                    return (
                      <div
                        key={index}
                        className="p-3 rounded-lg border border-slate-100"
                      >
                        <p className="font-medium text-sm">
                          {entry.decision || "Missing decision"}
                        </p>

                        {entry.explanation && (
                          <p className="text-sm text-slate-500 mt-1">
                            {entry.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">
                    No missing decisions.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Risk Register</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {risks.length ? (
                  risks.map((item, index) => {
                    const entry = asRecord(item);

                    return (
                      <div
                        key={index}
                        className="p-3 rounded-lg border border-red-100"
                      >
                        <div className="flex justify-between gap-3">
                          <p className="font-medium text-sm">
                            {entry.title || entry.risk || "Project risk"}
                          </p>

                          <Badge variant="outline">
                            {entry.priority || entry.impact || "Unrated"}
                          </Badge>
                        </div>

                        <p className="text-sm text-slate-500 mt-1">
                          {entry.description || entry.explanation || ""}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">
                    No risks identified.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Dependencies</CardTitle>
              </CardHeader>
              <CardContent>
                {asArray(dependencies.items).length ? (
                  <ul className="list-disc pl-5 text-sm space-y-2">
                    {asArray(dependencies.items).map((item, index) => (
                      <li key={index}>{String(item)}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">
                    {dependencies.note || "No dependencies provided."}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Client Questions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {questions.length ? (
                  questions.map((item, index) => {
                    const entry = asRecord(item);

                    return (
                      <div
                        key={index}
                        className="p-3 rounded-lg border border-slate-100"
                      >
                        <p className="text-sm">
                          {entry.question || "Client question"}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">
                    No pending questions.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Acceptance Checklist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {checklist.length ? (
                  checklist.map((item, index) => {
                    const entry = asRecord(item);
                    const checked = completedItems.includes(index);

                    return (
                      <label
                        key={index}
                        className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChecklist(index)}
                          className="mt-1"
                        />

                        <span
                          className={`text-sm ${
                            checked
                              ? "line-through text-slate-400"
                              : "text-slate-700"
                          }`}
                        >
                          {entry.item || "Acceptance item"}
                        </span>
                      </label>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">
                    No acceptance checklist available.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pending Approvals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {approvals.length ? (
                  approvals.map((item, index) => {
                    const entry = asRecord(item);

                    return (
                      <div
                        key={index}
                        className="p-3 rounded-lg border border-amber-100 bg-amber-50"
                      >
                        <p className="font-medium text-sm">
                          {entry.type || "Approval"}
                        </p>

                        <p className="text-sm mt-1">
                          {entry.item || ""}
                        </p>

                        <Badge variant="outline" className="mt-2">
                          {entry.status || "Pending"}
                        </Badge>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">
                    No pending approvals.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5" />
                  <CardTitle>Validation</CardTitle>
                </div>
              </CardHeader>

              <CardContent className="space-y-2 text-sm">
                <p>
                  <strong>Status:</strong>{" "}
                  {validation.validation_status || "Not specified"}
                </p>

                <p>
                  <strong>Valid:</strong>{" "}
                  {typeof validation.is_valid === "boolean"
                    ? validation.is_valid
                      ? "Yes"
                      : "Needs review"
                    : "Not specified"}
                </p>

                {asArray(validation.issues).map((issue, index) => (
                  <p key={index} className="text-amber-700">
                    {typeof issue === "string"
                      ? issue
                      : JSON.stringify(issue)}
                  </p>
                ))}
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4">
              <p className="text-xs text-slate-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                AI-generated brief — pending human review.
              </p>

              <Button
                variant="secondary"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </Button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
