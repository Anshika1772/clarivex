import { useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { mockInvestigationService } from "@/services/mockInvestigationService";
import { QuestionAnswerItem } from "@/components/investigation/QuestionAnswerItem";
import { resolveProjectContext } from "@/utils/projectContext";
import type { ClarificationQuestion } from "@/types";

export const ClarifyAnswers = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const projectContext = id ? resolveProjectContext(id, location.state) : "";
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const investigation = mockInvestigationService.getInvestigation(id ?? "");
  const questions: ClarificationQuestion[] = investigation?.questions ?? [];

  const answeredCount = questions.filter(
    (q) => answers[q.id] && answers[q.id].trim().length > 0,
  ).length;

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulate submission delay
    setTimeout(() => {
      mockInvestigationService.submitAnswers(id ?? "", answers);
      navigate(`/investigations/${id}/results`, {
        state: { investigationId: id, projectContext },
      });
    }, 800);
  };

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

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="container-page py-8 md:py-12">
        <div className="page-header flex flex-col md:flex-row md:items-center md:justify-between gap-4 content-reveal" data-reveal>
          <div>
            <h1 className="page-title">
              Clarify Questions
            </h1>
            <p className="page-description">
              Answer the clarification questions for <strong>{investigation.projectName}</strong>
            </p>
          </div>
        </div>

        {/* Mock notice */}
        <div className="glass-panel-blue rounded-xl p-5 mb-8" data-reveal>
          <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border-amber-100 rounded-md px-3 py-2">
            <ChevronRight className="w-3 h-3 mr-1.5" />
            <span>{mockInvestigationService.getMockNotice()}</span>
          </div>
        </div>

        {/* Progress indicator */}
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
                  width: questions.length > 0
                    ? (answeredCount / questions.length) * 100
                    : 0,
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Questions list */}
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
              onClick={() =>
                navigate(`/investigations/${id}/results`, {
                  state: { investigationId: id, projectContext },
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
              {submitting ? "Submitting…" : "Submit Answers"}
            </Button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
};
