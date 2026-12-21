import type { ClarificationQuestion } from "@/types";
import { Textarea } from "@/components/ui/Textarea";
import { AnswerStatusBadge } from "@/components/investigation/AnswerStatusBadge";

interface QuestionAnswerItemProps {
  question: ClarificationQuestion;
  value: string;
  onAnswerChange: (questionId: string, answer: string) => void;
}

export const QuestionAnswerItem = ({
  question,
  value,
  onAnswerChange,
}: QuestionAnswerItemProps) => {
  return (
    <div className="p-5 md:p-6 border border-slate-200 rounded-xl bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h4 className="font-semibold text-slate-900 leading-snug mb-2">
            {question.question}
          </h4>
          <p className="text-sm text-slate-500 leading-relaxed">
            {question.reason}
          </p>
        </div>
        <AnswerStatusBadge question={question} />
      </div>
      <Textarea
        label="Your answer"
        placeholder="Type your answer here…"
        value={value}
        onChange={(e) => onAnswerChange(question.id, e.target.value)}
      />
    </div>
  );
};
