
import { useEffect, useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { ChevronRight, Loader2, AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { QuestionAnswerItem } from "@/components/investigation/QuestionAnswerItem";
import { resolveProjectContext } from "@/utils/projectContext";

import type { ClarificationQuestion } from "@/types";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

type PageState = {
  projectName?: string;
  clientRequest?: string;
  projectContext?: string;
  questions?: ClarificationQuestion[];
};

export const ClarifyAnswers = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const navigationState = (location.state ?? {}) as PageState;

  const projectContext = id
    ? resolveProjectContext(id, location.state)
    : "";

  const [projectName, setProjectName] = useState(
    navigationState.projectName ?? "Project"
  );

  const [clientRequest, setClientRequest] = useState(
    navigationState.clientRequest ?? ""
  );

  const [questions, setQuestions] = useState<ClarificationQuestion[]>(
    navigationState.questions ?? []
  );

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadQuestions = async () => {
      try {
        if (navigationState.questions?.length) {
          setQuestions(navigationState.questions);
          setLoading(false);
          return;
        }

        if (!id) {
          throw new Error("Project ID is missing.");
        }

        const [projectResponse, analysesResponse] = await Promise.all([
          fetch(`${API_URL}/api/projects/${id}`),
          fetch(`${API_URL}/api/projects/${id}/analyses`),
        ]);

        if (!projectResponse.ok || !analysesResponse.ok) {
          throw new Error("Could not load project clarification questions.");
        }

        const project = await projectResponse.json();
        const analysesData = await analysesResponse.json();

        const analyses = Array.isArray(analysesData)
          ? analysesData
          : analysesData.analyses ?? [];

        if (!analyses.length) {
          throw new Error("No saved analysis found for this project.");
        }

        const latest = analyses[analyses.length - 1];
        const result = latest.result ?? latest;

        const mappedQuestions: ClarificationQuestion[] = (
          result.clarification_questions ?? []
        ).map((item: Record<string, unknown>, index: number) => ({
          id: String(item.id ?? `question-${index + 1}`),
          question: String(item.question ?? item.text ?? ""),
          reason: String(
            item.reason ?? item.explanation ?? "Additional information is required."
          ),
          priority: ["low", "medium", "high", "critical"].includes(
            String(item.priority).toLowerCase()
          )
            ? (String(item.priority).toLowerCase() as ClarificationQuestion["priority"])
            : "medium",
          relatedSection: String(item.related_requirement ?? "Project requirements"),
          agent: "Clarification Agent",
          status: "pending",
        }));

        if (!cancelled) {
          setProjectName(project.title ?? "Project");
          setClientRequest(project.original_request ?? "");
          setQuestions(mappedQuestions);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load clarification questions."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadQuestions();

    return () => {
      cancelled = true;
    };
  }, [id, location.state]);

  const answeredCount = questions.filter(
    (question) => answers[question.id]?.trim().length > 0
  ).length;

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: answer,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!id || !clientRequest.trim()) {
      setError("Project information is missing. Please return to the Results page.");
      return;
    }

    const answeredQuestions = questions.filter(
      (question) => answers[question.id]?.trim()
    );

    if (!answeredQuestions.length) {
      setError("Please answer at least one question.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const combinedQuestion = answeredQuestions
        .map((question, index) => `${index + 1}. ${question.question}`)
        .join("\n");

      const combinedAnswer = answeredQuestions
        .map(
          (question, index) =>
            `${index + 1}. ${answers[question.id].trim()}`
        )
        .join("\n");

      const response = await fetch(`${API_URL}/api/answers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          project_id: Number(id),
          original_request: clientRequest.trim(),
          question: combinedQuestion,
          answer: combinedAnswer,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ?? "Failed to submit answers. Please try again."
        );
      }

      navigate(`/investigations/${id}/results`, {
        state: {
          investigationId: id,
          projectId: id,
          projectName,
          clientRequest,
          projectContext,
          analysis: data.updated_analysis,
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while submitting answers."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-600">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (error && !questions.length) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="text-xl font-semibold mb-2">
            Questions unavailable
          </h2>
          <p className="text-sm text-slate-500 mb-5">{error}</p>
          <Button onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="container-page py-8 md:py-12">
        <div
          className="page-header flex flex-col md:flex-row md:items-center md:justify-between gap-4 content-reveal"
          data-reveal
        >
          <div>
            <h1 className="page-title">Clarify Questions</h1>
            <p className="page-description">
              Answer the clarification questions for{" "}
              <strong>{projectName}</strong>
            </p>
          </div>
        </div>

        <div className="glass-panel-blue rounded-xl p-5 mb-8" data-reveal>
          <div className="text-sm text-slate-700">
            Your answers will be processed by CLARIVEX AI to update the
            investigation and identify any newly confirmed requirements,
            risks, or missing decisions.
          </div>
        </div>

        <Card className="glass-panel mb-8" data-reveal>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm font-medium text-slate-600">
                Clarification Progress
              </span>
              <span className="text-sm font-medium text-blue-600">
                {answeredCount} / {questions.length} answered
              </span>
            </div>

            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width:
                    questions.length > 0
                      ? `${(answeredCount / questions.length) * 100}%`
                      : "0%",
                }}
              />
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {questions.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center">
              <h3 className="font-semibold text-slate-900 mb-2">
                No clarification questions
              </h3>
              <p className="text-sm text-slate-500 mb-5">
                CLARIVEX has no pending clarification questions for this
                investigation.
              </p>
              <Button onClick={() => navigate(`/investigations/${id}/results`)}>
                Back to Results
              </Button>
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {questions.map((question) => (
                <QuestionAnswerItem
                  key={question.id}
                  question={question}
                  value={answers[question.id] ?? ""}
                  onAnswerChange={handleAnswerChange}
                />
              ))}
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center sm:justify-between gap-3">
              <Button
                variant="ghost"
                type="button"
                disabled={submitting}
                onClick={() =>
                  navigate(`/investigations/${id}/results`, {
                    state: {
                      investigationId: id,
                      projectId: id,
                      projectContext,
                      projectName,
                      clientRequest,
                    },
                  })
                }
                className="flex items-center gap-1.5"
              >
                <ChevronRight className="w-4 h-4 rotate-180" />
                Back to Results
              </Button>

              <Button
                type="submit"
                size="lg"
                disabled={submitting || answeredCount === 0}
                className="w-full sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Re-analyzing with AI...
                  </>
                ) : (
                  "Submit Answers"
                )}
              </Button>
            </div>
          </form>
        )}
      </div>

      <Footer />
    </div>
  );
};
