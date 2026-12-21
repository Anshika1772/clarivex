import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Mail, MessageCircle, Mic, Play, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Separator } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { Navbar } from "@/components/layout/Navbar";
import { mockInvestigationService } from "@/services/mockInvestigationService";
import {
  generateInvestigationId,
  storeProjectContext,
} from "@/utils/projectContext";
import type { InputType } from "@/types";

const INPUT_TYPES: { value: InputType; label: string; icon: React.ElementType; hint: string }[] = [
  { value: "email", label: "Client email", icon: Mail, hint: "A forwarded email from the client" },
  { value: "chat", label: "Chat conversation", icon: MessageCircle, hint: "Slack, Teams, or similar chat log" },
  { value: "brief", label: "Rough brief", icon: FileText, hint: "Unstructured project notes or brief" },
  { value: "transcript", label: "Voice-note transcript", icon: Mic, hint: "Transcribed voice note or call" },
];

const EXAMPLE_REQUEST = "I need an online store, fast.";
const MIN_REQUEST_LENGTH = 10;

export const NewInvestigation = () => {
  const [form, setForm] = useState({
    projectName: "",
    clientRequest: "",
    inputType: "brief" as InputType,
    projectContext: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!form.projectName.trim()) next.projectName = "Project name is required";
    if (!form.clientRequest.trim()) next.clientRequest = "Client request is required";
    if (form.clientRequest.trim().length < MIN_REQUEST_LENGTH) {
      next.clientRequest = `Please provide more detail (at least ${MIN_REQUEST_LENGTH} characters)`;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    // Simulate submission hand-off to the backend (not implemented in this milestone).
    setTimeout(() => {
      const investigationId = generateInvestigationId();
      storeProjectContext(investigationId, form.projectContext);
      mockInvestigationService.createInvestigation({
        id: investigationId,
        projectName: form.projectName,
        clientRequest: form.clientRequest,
        inputType: form.inputType,
      });
      navigate(`/investigations/${investigationId}/results`, {
        state: {
          investigationId,
          projectName: form.projectName,
          clientRequest: form.clientRequest,
          inputType: form.inputType,
          projectContext: form.projectContext,
        },
      });
    }, 800);
  };

  const loadExample = () => {
    setForm((prev) => ({
      ...prev,
      clientRequest: EXAMPLE_REQUEST,
    }));
  };

  const requestCharCount = form.clientRequest.trim().length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex max-w-6xl mx-auto">
        <aside className="hidden lg:w-80 border-r border-slate-200 bg-white p-6">
          <Card className="p-5 mb-6">
            <CardHeader>
              <CardTitle>Start Investigation</CardTitle>
              <CardDescription>
                Submit a client request to begin the pre-development investigation.
                No AI analysis runs in this milestone; results shown next are demo data.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-slate-600 space-y-3">
                <p>What to paste:</p>
                <ul className="list-disc list-inside text-slate-500 space-y-1">
                  <li>Client emails</li>
                  <li>Chat conversations</li>
                  <li>Rough project briefs</li>
                  <li>Voice-note transcripts</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </aside>

        <main className="flex-1 py-10 md:py-16 px-4">
          <div className="max-w-3xl mx-auto">
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-5 md:px-8 mb-8 shadow-sm">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-1">New Investigation</h1>
                <p className="text-sm text-slate-500">
                  Turn a vague client request into a structured brief.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <Label htmlFor="projectName">Project name</Label>
                  <Input
                    id="projectName"
                    value={form.projectName}
                    onChange={(e) =>
                      setForm({ ...form, projectName: e.target.value })
                    }
                    error={errors.projectName}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="inputType">Input type</Label>
                  <select
                    id="inputType"
                    value={form.inputType}
                    onChange={(e) =>
                      setForm({ ...form, inputType: e.target.value as InputType })
                    }
                    className="input"
                  >
                    {INPUT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="clientRequest">Client request</Label>
                <p className="text-xs text-slate-400 mb-2">
                  Paste the raw client request exactly as received.
                </p>
                <Textarea
                  id="clientRequest"
                  value={form.clientRequest}
                  onChange={(e) =>
                    setForm({ ...form, clientRequest: e.target.value })
                  }
                  error={errors.clientRequest}
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-slate-400">
                    {requestCharCount}/{MIN_REQUEST_LENGTH} minimum
                  </span>
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="ghost" size="sm" onClick={loadExample}>
                      <Play className="w-3 h-3 mr-1" /> Load example request
                    </Button>
                  </div>
                </div>
                <span className="text-xs text-slate-400">
                  Example: “{EXAMPLE_REQUEST}”
                </span>
              </div>

              <Separator />

              <div className="space-y-1">
                <Label htmlFor="projectContext">Project context (optional)</Label>
                <p className="text-xs text-slate-400">
                  Additional background that helps the investigation (budget, timeline,
                  constraints).
                </p>
                <Textarea
                  id="projectContext"
                  value={form.projectContext}
                  onChange={(e) =>
                    setForm({ ...form, projectContext: e.target.value })
                  }
                />
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  "Start Investigation"
                )}
              </Button>
            </form>

            <p className="mt-8 text-xs text-slate-400 text-center">
              Demo mode. Submitting creates no backend record. Results shown next are clearly
              labelled mock data.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};
