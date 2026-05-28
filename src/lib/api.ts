const BASE = "/api";
async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const r = await fetch(`${BASE}${path}`, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!r.ok) { const e = await r.json().catch(() => ({ error: r.statusText })); throw new Error(e.error || r.statusText); }
  return r.json();
}

export const api = {
  // Workspaces
  listWorkspaces: () => req<import("./types").Workspace[]>("/workspaces"),
  getWorkspace: (id: string) => req<import("./types").Workspace>(`/workspaces/${id}`),
  createWorkspace: (d: { name: string; slug: string; description?: string }) => req<import("./types").Workspace>("/workspaces", { method: "POST", body: JSON.stringify(d) }),
  updateWorkspace: (id: string, d: Record<string, unknown>) => req<import("./types").Workspace>(`/workspaces/${id}`, { method: "PUT", body: JSON.stringify(d) }),
  deleteWorkspace: (id: string) => req<{ success: boolean }>(`/workspaces/${id}`, { method: "DELETE" }),
  listMembers: (wsId: string) => req<import("./types").Member[]>(`/workspaces/${wsId}/members`),

  // Agents
  listAgents: (wsId: string) => req<import("./types").Agent[]>(`/agents?workspace_id=${wsId}`),
  getAgent: (id: string) => req<import("./types").Agent>(`/agents/${id}`),
  createAgent: (d: Record<string, unknown>) => req<import("./types").Agent>("/agents", { method: "POST", body: JSON.stringify(d) }),
  updateAgent: (id: string, d: Record<string, unknown>) => req<import("./types").Agent>(`/agents/${id}`, { method: "PUT", body: JSON.stringify(d) }),
  deleteAgent: (id: string) => req<{ success: boolean }>(`/agents/${id}`, { method: "DELETE" }),
  testConnection: (d: { provider: string; apiKey?: string; model?: string; endpoint?: string }) =>
    req<{ ok: boolean; model?: string; error?: string }>("/agents/test-connection", { method: "POST", body: JSON.stringify(d) }),
  detectModels: (d: { provider: string; apiKey?: string; endpoint?: string }) =>
    req<{ ok: boolean; models: Array<{ id: string; name: string }>; error?: string }>("/agents/detect-models", { method: "POST", body: JSON.stringify(d) }),
  detectLocal: () =>
    req<{ ok: boolean; detected: Array<{ id: string; name: string; provider: string; model: string; endpoint: string; apiKey: string; version: string; description: string }> }>("/agents/detect-local", { method: "POST" }),

  // Skills
  listSkills: (wsId: string) => req<import("./types").Skill[]>(`/skills?workspace_id=${wsId}`),
  createSkill: (d: Record<string, unknown>) => req<import("./types").Skill>("/skills", { method: "POST", body: JSON.stringify(d) }),
  deleteSkill: (id: string) => req<{ success: boolean }>(`/skills/${id}`, { method: "DELETE" }),

  // Issues
  listIssues: (wsId: string, params?: Record<string, string>) => {
    const qs = new URLSearchParams({ workspace_id: wsId, ...params }).toString();
    return req<import("./types").Issue[]>(`/issues?${qs}`);
  },
  getIssue: (id: string) => req<import("./types").Issue>(`/issues/${id}`),
  createIssue: (d: Record<string, unknown>) => req<import("./types").Issue>("/issues", { method: "POST", body: JSON.stringify(d) }),
  updateIssue: (id: string, d: Record<string, unknown>) => req<import("./types").Issue>(`/issues/${id}`, { method: "PUT", body: JSON.stringify(d) }),
  deleteIssue: (id: string) => req<{ success: boolean }>(`/issues/${id}`, { method: "DELETE" }),
  addComment: (issueId: string, d: Record<string, unknown>) => req<import("./types").Comment>(`/issues/${issueId}/comments`, { method: "POST", body: JSON.stringify(d) }),

  // Labels
  listLabels: (wsId: string) => req<import("./types").Label[]>(`/labels?workspace_id=${wsId}`),
  createLabel: (d: Record<string, unknown>) => req<import("./types").Label>("/labels", { method: "POST", body: JSON.stringify(d) }),
  deleteLabel: (id: string) => req<{ success: boolean }>(`/labels/${id}`, { method: "DELETE" }),

  // Workflows
  listWorkflows: (wsId: string) => req<import("./types").Workflow[]>(`/workflows?workspace_id=${wsId}`),
  getWorkflow: (id: string) => req<import("./types").Workflow>(`/workflows/${id}`),
  createWorkflow: (d: Record<string, unknown>) => req<import("./types").Workflow>("/workflows", { method: "POST", body: JSON.stringify(d) }),
  updateWorkflow: (id: string, d: Record<string, unknown>) => req<import("./types").Workflow>(`/workflows/${id}`, { method: "PUT", body: JSON.stringify(d) }),
  deleteWorkflow: (id: string) => req<{ success: boolean }>(`/workflows/${id}`, { method: "DELETE" }),
  runWorkflow: (id: string, input?: object) => req<import("./types").WorkflowRun>(`/workflows/${id}/run`, { method: "POST", body: JSON.stringify({ input }) }),
  listWorkflowRuns: (wfId: string) => req<import("./types").WorkflowRun[]>(`/workflows/${wfId}/runs`),

  // Runs
  listRuns: (wsId?: string) => req<import("./types").WorkflowRun[]>(`/runs${wsId ? `?workspace_id=${wsId}` : ""}`),
  getRun: (id: string) => req<import("./types").WorkflowRun>(`/runs/${id}`),
  updateRun: (id: string, d: Record<string, unknown>) => req<import("./types").WorkflowRun>(`/runs/${id}`, { method: "PATCH", body: JSON.stringify(d) }),
  deleteRun: (id: string) => req<{ success: boolean }>(`/runs/${id}`, { method: "DELETE" }),

  // Squads
  listSquads: (wsId: string) => req<import("./types").Squad[]>(`/squads?workspace_id=${wsId}`),
  createSquad: (d: Record<string, unknown>) => req<import("./types").Squad>("/squads", { method: "POST", body: JSON.stringify(d) }),
  deleteSquad: (id: string) => req<{ success: boolean }>(`/squads/${id}`, { method: "DELETE" }),

  // Autopilots
  listAutopilots: (wsId: string) => req<import("./types").Autopilot[]>(`/autopilots?workspace_id=${wsId}`),
  createAutopilot: (d: Record<string, unknown>) => req<import("./types").Autopilot>("/autopilots", { method: "POST", body: JSON.stringify(d) }),
  updateAutopilot: (id: string, d: Record<string, unknown>) => req<import("./types").Autopilot>(`/autopilots/${id}`, { method: "PUT", body: JSON.stringify(d) }),
  deleteAutopilot: (id: string) => req<{ success: boolean }>(`/autopilots/${id}`, { method: "DELETE" }),

  // Chat
  listChatSessions: (wsId: string) => req<import("./types").ChatSession[]>(`/chat/sessions?workspace_id=${wsId}`),
  createChatSession: (d: Record<string, unknown>) => req<import("./types").ChatSession>("/chat/sessions", { method: "POST", body: JSON.stringify(d) }),
  getChatSession: (id: string) => req<import("./types").ChatSession>(`/chat/sessions/${id}`),
  sendChatMessage: (sessionId: string, d: Record<string, unknown>) => req<import("./types").ChatMessage>(`/chat/sessions/${sessionId}/messages`, { method: "POST", body: JSON.stringify(d) }),
  deleteChatSession: (id: string) => req<{ success: boolean }>(`/chat/sessions/${id}`, { method: "DELETE" }),

  // Inbox
  listInbox: (wsId: string) => req<import("./types").InboxItem[]>(`/inbox?workspace_id=${wsId}`),
  updateInboxItem: (id: string, d: Record<string, unknown>) => req<import("./types").InboxItem>(`/inbox/${id}`, { method: "PATCH", body: JSON.stringify(d) }),

  // Dashboard
  getDashboard: (wsId: string) => req<import("./types").DashboardData>(`/dashboard?workspace_id=${wsId}`),

  // Projects
  listProjects: (wsId: string) => req<import("./types").Project[]>(`/projects?workspace_id=${wsId}`),
  createProject: (d: Record<string, unknown>) => req<import("./types").Project>("/projects", { method: "POST", body: JSON.stringify(d) }),
  deleteProject: (id: string) => req<{ success: boolean }>(`/projects/${id}`, { method: "DELETE" }),
};
