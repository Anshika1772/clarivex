import React from "react";
import { CheckCircle2, HelpCircle, XCircle, ShieldAlert, Link, Play } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

type SectionVariant = "confirmed" | "unclear" | "missing" | "risk" | "evidence" | "question";

const sectionIcons: Record<SectionVariant, React.ElementType> = {
  confirmed: CheckCircle2,
  unclear: HelpCircle,
  missing: XCircle,
  risk: ShieldAlert,
  evidence: Link,
  question: Play,
};

const sectionColors: Record<SectionVariant, string> = {
  confirmed: "text-green-600 bg-green-50",
  unclear: "text-amber-600 bg-amber-50",
  missing: "text-orange-600 bg-orange-50",
  risk: "text-red-600 bg-red-50",
  evidence: "text-blue-600 bg-blue-50",
  question: "text-indigo-600 bg-indigo-50",
};

interface FindingCardProps {
  type: SectionVariant;
  title: string;
  items: React.ReactNode[];
  emptyMessage?: string;
}

export const FindingCard = ({ type, title, items, emptyMessage }: FindingCardProps) => {
  const Icon = sectionIcons[type];
  const hasItems = items.length > 0;

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${sectionColors[type]}`}>
            <Icon className="w-5 h-5" />
          </div>
          <CardTitle className="flex items-center gap-1">{title}</CardTitle>
          {hasItems && <Badge variant="secondary">{items.length}</Badge>}
        </div>
      </CardHeader>
      <CardContent>
        {hasItems ? (
          <div className="space-y-3">{items}</div>
        ) : (
          <div className="text-center py-8 text-slate-500 text-sm">
            {emptyMessage ?? "No items found."}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
