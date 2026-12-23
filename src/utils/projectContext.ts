const CONTEXT_PREFIX = "clarivex_project_context:";

export interface InvestigationRouteState {
  investigationId?: string;
  projectContext?: string;
  projectName?: string;
  clientRequest?: string;
  inputType?: string;
}

export function generateInvestigationId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `inv-${crypto.randomUUID()}`;
  }
  return `inv-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getProjectContextStorageKey(investigationId: string): string {
  return `${CONTEXT_PREFIX}${investigationId}`;
}

export function storeProjectContext(investigationId: string, projectContext: string): void {
  sessionStorage.setItem(getProjectContextStorageKey(investigationId), projectContext);
}

export function readProjectContext(investigationId: string): string {
  return sessionStorage.getItem(getProjectContextStorageKey(investigationId)) ?? "";
}

export function resolveProjectContext(
  investigationId: string,
  routeState: unknown,
): string {
  const storedContext = sessionStorage.getItem(getProjectContextStorageKey(investigationId));
  if (storedContext !== null) return storedContext;

  if (!routeState || typeof routeState !== "object") return "";
  const state = routeState as InvestigationRouteState;
  if (state.investigationId !== investigationId) return "";

  const routeContext = typeof state.projectContext === "string" ? state.projectContext : "";
  if (routeContext) storeProjectContext(investigationId, routeContext);
  return routeContext;
}
