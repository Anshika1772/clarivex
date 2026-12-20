import type { ClarificationQuestion } from "@/types";
import { Badge } from "@/components/ui/Badge";

interface AnswerStatusBadgeProps {
  question: ClarificationQuestion;
}

export const AnswerStatusBadge = ({ question }: AnswerStatusBadgeProps) => {
  const variants: Record<string, string> = {
    pending: "bg-slate-100 text-slate-500 border-slate-200",
    answered: "bg-green-50 text-green-700 border-green-100",
    skipped: "bg-amber-50 text-amber-700 border-amber-100",
  };

  const labels: Record<string, string> = {
    pending: "Pending",
    answered: "Answered",
    skipped: "Skipped",
  };

  return (
    <Badge variant="outline" className={variants[question.status]}>
      {labels[question.status]}
    </Badge>
  );
};
