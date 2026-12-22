
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Mail,
  MessageCircle,
  Mic,
  Play,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { Navbar } from "@/components/layout/Navbar";
import { VantaRings } from "@/components/ui/VantaRings";

import { storeProjectContext } from "@/utils/projectContext";
import type { InputType } from "@/types";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const INPUT_TYPES: {
  value: InputType;
  label: string;
  icon: React.ElementType;
  hint: string;
}[] = [
  {
    value: "email",
    label: "Client email",
    icon: Mail,
    hint: "A forwarded email from the client",
  },
  {
    value: "chat",
    label: "Chat conversation",
    icon: MessageCircle,
    hint: "Slack, Teams, or similar chat log",
  },
  {
    value: "brief",
    label: "Rough brief",
    icon: FileText,
    hint: "Unstructured project notes or brief",
  },
  {
    value: "transcript",
    label: "Voice-note transcript",
    icon: Mic,
    hint: "Transcribed voice note or call",
  },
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

    if (!form.projectName.trim()) {
      next.projectName = "Project name is required";
    }

    if (!form.clientRequest.trim()) {
      next.clientRequest = "Client request is required";
    }

    if (form.clientRequest.trim().length < MIN_REQUEST_LENGTH) {
      next.clientRequest = `Please provide more detail (at least ${MIN_REQUEST_LENGTH} characters)`;
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    setErrors({});

    try {
      // STEP 1: Create project
      const projectResponse = await fetch(
        `${API_URL}/api/projects`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: form.projectName.trim(),
            original_request: form.clientRequest.trim(),
          }),
        }
      );

      const projectData = await projectResponse.json();

      if (!projectResponse.ok) {
        throw new Error(
          projectData.detail || "Could not create project."
        );
      }

      const projectId = String(projectData.id);

      if (!projectId || projectId === "undefined") {
        throw new Error("Project ID was not returned by the server.");
      }

      storeProjectContext(
        projectId,
        form.projectContext
      );

      // STEP 2: Run AI analysis using exact project ID
      const analysisResponse = await fetch(
        `${API_URL}/api/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            project_id: Number(projectId),
            original_request: form.clientRequest.trim(),
          }),
        }
      );

      const analysisData = await analysisResponse.json();

      if (!analysisResponse.ok) {
        throw new Error(
          analysisData.detail || "Project analysis failed."
        );
      }

      // STEP 3: Navigate to results
      navigate(
        `/investigations/${projectId}/results`,
        {
          state: {
            investigationId: projectId,
            projectId,
            projectName: form.projectName,
            clientRequest: form.clientRequest,
            inputType: form.inputType,
            projectContext: form.projectContext,
            analysis: analysisData,
          },
        }
      );

    } catch (error) {
      console.error("CLARIVEX PROJECT ERROR:", error);

      setErrors({
        submit:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });

    } finally {
      setSubmitting(false);
    }
  };

  const loadExample = () => {
    setForm((prev) => ({
      ...prev,
      clientRequest: EXAMPLE_REQUEST,
    }));
  };

  const requestCharCount =
    form.clientRequest.trim().length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="new-investigation-page relative isolate overflow-hidden">
        <VantaRings />

        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white/70 via-sky-50/55 to-slate-50" />

        <div className="relative z-10 container-page py-8 sm:py-10 md:py-14">
          <div className="mx-auto max-w-[880px] content-reveal" data-reveal>
            <form
              onSubmit={handleSubmit}
              className="new-investigation-form rounded-[20px] border border-white/90 bg-white/[0.94] px-5 py-7 sm:px-8 sm:py-8 md:px-10 md:py-9 shadow-[0_24px_70px_rgba(15,23,42,0.12)] backdrop-blur-[14px]"
            >
              <div className="mb-8 text-left">
                <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-slate-950 leading-tight">
                  Let's understand your project.
                </h1>

                <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-500">
                  Start with what you know. CLARIVEX will help uncover what is missing.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-5 md:gap-6">
                <div className="space-y-2">
                  <Label htmlFor="projectName" className="text-[13px] font-semibold text-slate-700">
                    Project name
                  </Label>

                  <Input
                    id="projectName"
                    placeholder="e.g. Acme client portal"
                    value={form.projectName}
                    onChange={(e) =>
                      setForm({ ...form, projectName: e.target.value })
                    }
                    error={errors.projectName}
                    className="h-11 rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="inputType" className="text-[13px] font-semibold text-slate-700">
                    Input type
                  </Label>

                  <select
                    id="inputType"
                    value={form.inputType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        inputType: e.target.value as InputType,
                      })
                    }
                    className="input h-11 rounded-lg"
                  >
                    {INPUT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>

                  <p className="text-xs leading-relaxed text-slate-400">
                    Choose the format closest to the source material.
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-2">
                <Label htmlFor="clientRequest" className="text-[13px] font-semibold text-slate-700">
                  Client request
                </Label>

                <p className="text-sm text-slate-500">
                  Paste the request in its original words. A few concrete sentences are ideal.
                </p>

                <Textarea
                  id="clientRequest"
                  placeholder="e.g. We need a customer portal for tracking orders and submitting support requests."
                  value={form.clientRequest}
                  onChange={(e) =>
                    setForm({ ...form, clientRequest: e.target.value })
                  }
                  error={errors.clientRequest}
                  style={{ minHeight: 132 }}
                  className="rounded-lg leading-6"
                />

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between pt-1">
                  <span className="text-xs text-slate-400">
                    {requestCharCount}/{MIN_REQUEST_LENGTH} minimum
                  </span>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={loadExample}
                    className="self-start sm:self-auto px-0 text-blue-600 hover:text-blue-700 hover:bg-transparent"
                  >
                    <Play className="w-3 h-3" />
                    Load example request
                  </Button>
                </div>
              </div>

              <div className="mt-7 border-t border-slate-200/80 pt-7 space-y-2">
                <Label htmlFor="projectContext" className="text-[13px] font-semibold text-slate-700">
                  Project context{" "}
                  <span className="font-normal text-slate-400">
                    (optional)
                  </span>
                </Label>

                <p className="text-sm text-slate-500">
                  Add useful background such as budget, timeline, audience or constraints.
                </p>

                <Textarea
                  id="projectContext"
                  placeholder="e.g. Launch in 10 weeks; initial audience is internal account managers."
                  value={form.projectContext}
                  onChange={(e) =>
                    setForm({ ...form, projectContext: e.target.value })
                  }
                  style={{ minHeight: 96 }}
                  className="rounded-lg leading-6"
                />
              </div>

              <div className="mt-8">
                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="w-full h-12 rounded-lg"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analysing with CLARIVEX AI...
                    </>
                  ) : (
                    "Start Investigation"
                  )}
                </Button>

                {errors.submit && (
                  <p className="mt-3 text-center text-sm text-red-600">
                    {errors.submit}
                  </p>
                )}

                <p className="mt-3 text-center text-xs leading-relaxed text-slate-400">
                  Your project will be analysed by CLARIVEX AI agents.
                </p>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
