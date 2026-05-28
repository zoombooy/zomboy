import { create } from "zustand";
import { api } from "./api";
import type { Workspace, Agent, Issue, Workflow, WorkflowRun, Squad, Autopilot, ChatSession, InboxItem, Label, Skill, Project } from "./types";

const DEFAULT_WS_SLUG = "default";

interface Store {
  workspace: Workspace | null;
  agents: Agent[];
  issues: Issue[];
  workflows: Workflow[];
  runs: WorkflowRun[];
  squads: Squad[];
  autopilots: Autopilot[];
  chatSessions: ChatSession[];
  inbox: InboxItem[];
  labels: Label[];
  skills: Skill[];
  projects: Project[];
  sidebarCollapsed: boolean;

  init: () => Promise<void>;
  toggleSidebar: () => void;

  loadAgents: () => Promise<void>;
  loadIssues: (params?: Record<string, string>) => Promise<void>;
  loadWorkflows: () => Promise<void>;
  loadRuns: () => Promise<void>;
  loadSquads: () => Promise<void>;
  loadAutopilots: () => Promise<void>;
  loadChatSessions: () => Promise<void>;
  loadInbox: () => Promise<void>;
  loadLabels: () => Promise<void>;
  loadSkills: () => Promise<void>;
  loadProjects: () => Promise<void>;
}

export const useStore = create<Store>((set, get) => ({
  workspace: null,
  agents: [],
  issues: [],
  workflows: [],
  runs: [],
  squads: [],
  autopilots: [],
  chatSessions: [],
  inbox: [],
  labels: [],
  skills: [],
  projects: [],
  sidebarCollapsed: false,

  init: async () => {
    const wsList = await api.listWorkspaces();
    const ws = wsList.find((w) => w.slug === DEFAULT_WS_SLUG) || wsList[0];
    if (ws) {
      set({ workspace: ws });
      // Load all data in parallel
      const [agents, issues, workflows, runs, squads, autopilots, chatSessions, inbox, labels, skills, projects] = await Promise.all([
        api.listAgents(ws.id),
        api.listIssues(ws.id),
        api.listWorkflows(ws.id),
        api.listRuns(ws.id),
        api.listSquads(ws.id),
        api.listAutopilots(ws.id),
        api.listChatSessions(ws.id),
        api.listInbox(ws.id),
        api.listLabels(ws.id),
        api.listSkills(ws.id),
        api.listProjects(ws.id),
      ]);
      set({ agents, issues, workflows, runs, squads, autopilots, chatSessions, inbox, labels, skills, projects });
    }
  },

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  loadAgents: async () => { const ws = get().workspace; if (ws) set({ agents: await api.listAgents(ws.id) }); },
  loadIssues: async (params) => { const ws = get().workspace; if (ws) set({ issues: await api.listIssues(ws.id, params) }); },
  loadWorkflows: async () => { const ws = get().workspace; if (ws) set({ workflows: await api.listWorkflows(ws.id) }); },
  loadRuns: async () => { const ws = get().workspace; if (ws) set({ runs: await api.listRuns(ws.id) }); },
  loadSquads: async () => { const ws = get().workspace; if (ws) set({ squads: await api.listSquads(ws.id) }); },
  loadAutopilots: async () => { const ws = get().workspace; if (ws) set({ autopilots: await api.listAutopilots(ws.id) }); },
  loadChatSessions: async () => { const ws = get().workspace; if (ws) set({ chatSessions: await api.listChatSessions(ws.id) }); },
  loadInbox: async () => { const ws = get().workspace; if (ws) set({ inbox: await api.listInbox(ws.id) }); },
  loadLabels: async () => { const ws = get().workspace; if (ws) set({ labels: await api.listLabels(ws.id) }); },
  loadSkills: async () => { const ws = get().workspace; if (ws) set({ skills: await api.listSkills(ws.id) }); },
  loadProjects: async () => { const ws = get().workspace; if (ws) set({ projects: await api.listProjects(ws.id) }); },
}));
