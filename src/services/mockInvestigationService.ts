import type {
  Investigation,
  InvestigationDetail,
  InputType,
  VerifiedBrief,
} from "@/types";
import {
  MOCK_INVESTIGATIONS,
  getSeedInvestigationDetail,
  getDemoInvestigationDetail,
  DEMO_PROJECT_CONTEXTS,
} from "@/data/mockData";
import { storeProjectContext } from "@/utils/projectContext";

const STORAGE_KEY = "clarivex_investigations";
const MOCK_NOTICE =
  "Demo data — clearly labelled mock findings. No AI agents ran; nothing here is real analysis.";

type StoredInvestigation = InvestigationDetail & {
  answers?: Record<string, string>;
};

function loadFromStorage(): Map<string, StoredInvestigation> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Map();
    const parsed = JSON.parse(raw) as Record<string, StoredInvestigation>;
    return new Map(Object.entries(parsed));
  } catch {
    return new Map();
  }
}

function saveToStorage(map: Map<string, StoredInvestigation>): void {
  try {
    const obj = Object.fromEntries(map);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // Silently ignore storage failures (e.g. private mode, quota exceeded)
  }
}

function seedDetailFor(inv: Investigation): StoredInvestigation {
  return { ...getDemoInvestigationDetail(inv), answers: {} };
}

let investigationMap = loadFromStorage();
for (const inv of MOCK_INVESTIGATIONS) {
  const existing = investigationMap.get(inv.id);
  const seed = seedDetailFor(inv);
  const questions = seed.questions.map((question) => {
    const existingQuestion = existing?.questions?.find(
      (candidate) => candidate.id === question.id,
    );
    if (!existingQuestion || existingQuestion.status === "pending") {
      return question;
    }
    return {
      ...question,
      status: existingQuestion.status,
      answer: existingQuestion.answer,
    };
  });
  investigationMap.set(inv.id, {
    ...seed,
    questions,
    answers: existing?.answers ?? {},
  });
  storeProjectContext(inv.id, DEMO_PROJECT_CONTEXTS[inv.id] ?? "");
}
saveToStorage(investigationMap);

export const mockInvestigationService = {
  createInvestigation({
    id,
    projectName,
    clientRequest,
    inputType,
  }: {
    id: string;
    projectName: string;
    clientRequest: string;
    inputType: InputType;
  }): InvestigationDetail {
    const seed = getSeedInvestigationDetail(inputType);
    const created: StoredInvestigation = {
      ...seed,
      id,
      projectName,
      clientRequest,
      inputType,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: "investigating",
      answers: {},
    };
    investigationMap.set(id, created);
    saveToStorage(investigationMap);
    return { ...created } as InvestigationDetail;
  },
  /**
   * Retrieve an investigation by ID. Falls back to seed data if not in storage.
   * Clearly labelled as mock — no backend call is made.
   */
  getInvestigation(id: string): InvestigationDetail | null {
    const stored = investigationMap.get(id);
    if (stored) {
      return { ...stored } as InvestigationDetail;
    }
    const demoIds = new Set(MOCK_INVESTIGATIONS.map((inv) => inv.id));
    if (demoIds.has(id)) {
      const inv = MOCK_INVESTIGATIONS.find((item) => item.id === id);
      if (inv) {
        const seed = seedDetailFor(inv);
        investigationMap.set(id, { ...seed, answers: {} } as StoredInvestigation);
        saveToStorage(investigationMap);
        return { ...seed } as InvestigationDetail;
      }
    }
    const seed = { ...getSeedInvestigationDetail(), id } as InvestigationDetail;
    investigationMap.set(id, { ...seed, answers: {} } as StoredInvestigation);
    saveToStorage(investigationMap);
    return { ...seed } as InvestigationDetail;
  },

  /**
   * List all investigations (mock).
   */
  listInvestigations(): Investigation[] {
    return Array.from(investigationMap.values()).map((inv) => ({
      id: inv.id,
      projectName: inv.projectName,
      clientRequest: inv.clientRequest,
      inputType: inv.inputType,
      status: inv.status,
      createdAt: inv.createdAt,
      updatedAt: inv.updatedAt,
      pendingClarifications: inv.pendingClarifications,
      totalFindings: inv.totalFindings,
      riskCount: inv.riskCount,
    }));
  },

  /**
   * Submit answers to clarification questions. Stores answers in localStorage.
   * Returns the updated investigation with question statuses reflected.
   */
  submitAnswers(
    id: string,
    answers: Record<string, string>,
  ): InvestigationDetail | null {
    const stored = investigationMap.get(id);
    if (!stored) return null;

    const updated: StoredInvestigation = {
      ...stored,
      answers: { ...stored.answers, ...answers },
      questions: stored.questions.map((q) => {
        const answer = answers[q.id];
        if (answer && answer.trim().length > 0) {
          return { ...q, status: "answered" as const, answer: answer.trim() };
        }
        return { ...q, status: "skipped" as const };
      }),
      pendingClarifications: stored.questions.filter(
        (q) => !(answers[q.id] && answers[q.id].trim().length > 0),
      ).length,
      updatedAt: new Date().toISOString(),
    };

    investigationMap.set(id, updated);
    saveToStorage(investigationMap);

    return { ...updated } as InvestigationDetail;
  },

  /**
   * Simulate re-analysis after answers are submitted.
   * Returns updated findings with change highlights.
   * Mock — no AI agent runs.
   */
  reanalyze(id: string): InvestigationDetail | null {
    const stored = investigationMap.get(id);
    if (!stored) return null;

    const answeredCount = stored.questions.filter(
      (q) => q.status === "answered",
    ).length;

    const updated: StoredInvestigation = {
      ...stored,
      status: "completed" as InvestigationDetail["status"],
      pendingClarifications: Math.max(0, stored.pendingClarifications - answeredCount),
      totalFindings: stored.confirmedRequirements.length + answeredCount,
      updatedAt: new Date().toISOString(),
    };

    investigationMap.set(id, updated);
    saveToStorage(investigationMap);

    return { ...updated } as InvestigationDetail;
  },

  /**
   * Set approval status on an investigation.
   * Mock — human reviewer remains in control.
   */
  approveInvestigation(
    id: string,
    approvalStatus: "pending" | "approved" | "changes-requested",
  ): InvestigationDetail | null {
    const stored = investigationMap.get(id);
    if (!stored) return null;

    const updated: StoredInvestigation = {
      ...stored,
      approvalStatus,
      approvedAt:
        approvalStatus === "approved" || approvalStatus === "changes-requested"
          ? new Date().toISOString()
          : stored.approvedAt,
      updatedAt: new Date().toISOString(),
    };

    investigationMap.set(id, updated);
    saveToStorage(investigationMap);

    return { ...updated } as InvestigationDetail;
  },

  /**
   * Get or create the verified brief for an investigation.
   */
  getVerifiedBrief(id: string): VerifiedBrief | null {
    const stored = investigationMap.get(id);
    if (!stored) return null;

    if (!stored.brief) {
      const brief: VerifiedBrief = {
        id: `brief-${id}`,
        investigationId: id,
        projectOverview: `Project: ${stored.projectName}`,
        objectives: "To be defined based on client request and clarification answers.",
        functionalRequirements: stored.confirmedRequirements
          .map((r) => `- ${r.title}: ${r.description}`)
          .join("\n") || "No confirmed requirements yet.",
        constraints: stored.missingRequirements
          .map((r) => `- ${r.title}: ${r.description}`)
          .join("\n") || "No constraints documented yet.",
        dependencies: stored.risks
          .map((r) => `- ${r.title} (${r.priority} priority)`)
          .join("\n") || "No dependencies documented yet.",
        openQuestions: stored.questions
          .filter((q) => q.status !== "answered")
          .map((q) => `- ${q.question}`)
          .join("\n") || "No open questions.",
        updatedAt: new Date().toISOString(),
      };
      stored.brief = brief;
      investigationMap.set(id, stored);
      saveToStorage(investigationMap);
      return brief;
    }

    return { ...stored.brief };
  },

  /**
   * Save edits to the verified brief.
   */
  saveBrief(id: string, brief: VerifiedBrief): VerifiedBrief | null {
    const stored = investigationMap.get(id);
    if (!stored) return null;

    const updated: StoredInvestigation = {
      ...stored,
      brief: { ...brief, updatedAt: new Date().toISOString() },
      updatedAt: new Date().toISOString(),
    };

    investigationMap.set(id, updated);
    saveToStorage(investigationMap);

    return updated.brief ?? null;
  },

  /**
   * Return a flag indicating all data is mock/simulated.
   */
  isMock(): boolean {
    return true;
  },

  /**
   * Return the mock notice string for display in UI.
   */
  getMockNotice(): string {
    return MOCK_NOTICE;
  },
} as const;
