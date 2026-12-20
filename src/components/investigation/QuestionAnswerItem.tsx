import type { ClarificationQuestion } from "@/types";
import { Textarea } from "@/components/ui/Textarea";
import { AnswerStatusBadge } from "@/components/investigation/AnswerStatusBadge";

interface QuestionAnswerItemProps {
  question: ClarificationQuestion;
  onAnswerChange: (questionId: string, answer: string) => void;
}

export const QuestionAnswerItem = ({
  question,
  onAnswerChange,
}: QuestionAnswerItemProps) => {
  return (
    <div className="p-4 border border-slate-100 rounded-lg bg-white mb-3">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-semibold text-slate-900 mb-1">
            {question.question}
          </h4>
          <p className="text-xs text-slate-500 mb-2">
            {question.reason}
          </p>
        </div>
        <AnswerStatusBadge question={question} />
      </div>
      <Textarea
        label="Your answer"
        placeholder="Type your answer here…"
        value={question.answer ?? ""}
        onChange={(e) => onAnswerChange(question.id, e.target.value)}
        error={question.status === "pending" ? "Answer required" : undefined}
      />
    </div>
  );
};
