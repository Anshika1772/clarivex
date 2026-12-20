import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { mockInvestigationService } from "@/services/mockInvestigationService";
import { QuestionAnswerItem } from "@/components/investigation/QuestionAnswerItem";
import type { ClarificationQuestion } from "@/types";

export const ClarifyAnswers = () => {
  const { id } = useParams();
  const navigate = useNavigate();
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
      navigate(`/investigations/${id}/reanalysis`);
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
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-1">
              Clarify Questions
            </h1>
            <p className="text-sm text-slate-500">
              Answer the clarification questions for <strong>{investigation.projectName}</strong>
            </p>
          </div>
        </div>

        {/* Mock notice */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 mb-8">
          <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border-amber-100 rounded-md px-3 py-2">
            <ChevronRight className="w-3 h-3 mr-1.5" />
            <span>{mockInvestigationService.getMockNotice()}</span>
          </div>
        </div>

        {/* Progress indicator */}
        <Card className="mb-8">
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
        <form onSubmit={handleSubmit} className="space-y-0">
          {questions.map((question) => (
            <QuestionAnswerItem
              key={question.id}
              question={question}
              onAnswerChange={handleAnswerChange}
            />
          ))}
        </form>

        {/* Submit button */}
        <div className="mt-8 flex items-center justify-between">
          <Button variant="ghost" asChild>
            <button
              type="button"
              onClick={() => navigate(`/investigations/${id}/results`)}
              className="flex items-center gap-1.5"
            >
              <ChevronRight className="w-4 h-4" rotate="-180" />
              Back to Results
            </button>
          </Button>
          <Button
            type="submit"
            size="lg"
            disabled={submitting || answeredCount === 0}
            className="w-full md:w-auto"
          >
            {submitting ? "Submitting…" : "Submit Answers"}
          </Button>
        </div>
      </div>

      <Footer />
    </div>
  );
};
