// Workspace
export interface Workspace { id: string; name: string; slug: string; description: string; settings: string; created_at: string; updated_at: string; }
export interface Member { id: string; workspace_id: string; name: string; email: string; avatar_url: string; role: "owner"|"admin"|"member"; created_at: string; }

// Agent
export type AgentStatus = "idle"|"working"|"blocked"|"error"|"offline";
export type RuntimeMode = "local"|"cloud";
export type AgentProvider = "anthropic"|"openai"|"gemini"|"deepseek"|"ollama"|"custom";
export interface Agent { id: string; workspace_id: string; name: string; avatar_url: string; runtime_mode: RuntimeMode; runtime_config: string; visibility: string; status: AgentStatus; max_concurrent_tasks: number; owner_id: string|null; created_at: string; updated_at: string; skills?: Skill[]; }
export interface AgentConfig { provider?: AgentProvider; model?: string; systemPrompt?: string; temperature?: number; maxTokens?: number; endpoint?: string; apiKey?: string; headers?: Record<string, string>; }

export interface ProviderField {
  key: string;
  label: string;
  type: "text"|"password"|"select"|"number";
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  required?: boolean;
  default?: string;
}

export interface AgentProviderDef {
  id: AgentProvider;
  name: string;
  description: string;
  fields: ProviderField[];
}

export const AGENT_PROVIDERS: AgentProviderDef[] = [
  {
    id: "anthropic", name: "Anthropic Claude", description: "Claude 系列模型，适合复杂推理和代码生成",
    fields: [
      { key: "apiKey", label: "API Key", type: "password", placeholder: "sk-ant-...", required: true },
      { key: "model", label: "模型", type: "select", required: true, default: "claude-sonnet-4-6",
        options: [
          { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
          { value: "claude-opus-4-7", label: "Claude Opus 4.7" },
          { value: "claude-haiku-4-5", label: "Claude Haiku 4.5" },
        ]},
      { key: "maxTokens", label: "最大输出 Token", type: "number", placeholder: "4096", default: "4096" },
    ],
  },
  {
    id: "openai", name: "OpenAI", description: "GPT 系列及 Codex 模型，通用能力强",
    fields: [
      { key: "apiKey", label: "API Key", type: "password", placeholder: "sk-...", required: true },
      { key: "model", label: "模型", type: "select", required: true, default: "gpt-4o",
        options: [
          { value: "gpt-4o", label: "GPT-4o" },
          { value: "gpt-4o-mini", label: "GPT-4o Mini" },
          { value: "o1", label: "o1" },
          { value: "o3", label: "o3" },
          { value: "o4-mini", label: "o4-mini" },
        ]},
      { key: "maxTokens", label: "最大输出 Token", type: "number", placeholder: "4096", default: "4096" },
    ],
  },
  {
    id: "gemini", name: "Google Gemini", description: "Google 多模态模型，支持长上下文",
    fields: [
      { key: "apiKey", label: "API Key", type: "password", placeholder: "AIza...", required: true },
      { key: "model", label: "模型", type: "select", required: true, default: "gemini-2.5-pro",
        options: [
          { value: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
          { value: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
        ]},
    ],
  },
  {
    id: "deepseek", name: "DeepSeek", description: "高性价比中文模型，擅长代码和推理",
    fields: [
      { key: "apiKey", label: "API Key", type: "password", placeholder: "sk-...", required: true },
      { key: "model", label: "模型", type: "select", required: true, default: "deepseek-chat",
        options: [
          { value: "deepseek-chat", label: "DeepSeek Chat" },
          { value: "deepseek-coder", label: "DeepSeek Coder" },
          { value: "deepseek-reasoner", label: "DeepSeek Reasoner" },
        ]},
      { key: "endpoint", label: "Base URL", type: "text", placeholder: "https://api.deepseek.com", default: "https://api.deepseek.com" },
    ],
  },
  {
    id: "ollama", name: "Ollama", description: "本地运行的开源模型，无需 API Key",
    fields: [
      { key: "endpoint", label: "服务地址", type: "text", placeholder: "http://localhost:11434", default: "http://localhost:11434", required: true },
      { key: "model", label: "模型", type: "text", placeholder: "llama3 / qwen2 / codellama", required: true },
    ],
  },
  {
    id: "custom", name: "自定义", description: "兼容 OpenAI API 格式的任意服务",
    fields: [
      { key: "endpoint", label: "Base URL", type: "text", placeholder: "https://your-api.com/v1", required: true },
      { key: "apiKey", label: "API Key", type: "password", placeholder: "可选" },
      { key: "model", label: "模型", type: "text", placeholder: "模型名称", required: true },
    ],
  },
];

// Skill
export interface Skill { id: string; workspace_id: string; name: string; description: string; content: string; created_at: string; }

// Issue
export type IssueStatus = "backlog"|"todo"|"in_progress"|"in_review"|"done"|"blocked"|"cancelled";
export type IssuePriority = "urgent"|"high"|"medium"|"low"|"none";
export interface Issue { id: string; workspace_id: string; title: string; description: string; status: IssueStatus; priority: IssuePriority; assignee_type: "member"|"agent"|null; assignee_id: string|null; creator_type: string; creator_id: string; parent_issue_id: string|null; position: number; due_date: string|null; created_at: string; updated_at: string; comments?: Comment[]; labels?: Label[]; }
export interface Comment { id: string; issue_id: string; author_type: "member"|"agent"; author_id: string; content: string; type: string; created_at: string; }

// Label
export interface Label { id: string; workspace_id: string; name: string; color: string; }

// Workflow (visual editor — hiveward-style blueprints)
export type WorkflowNodeType = "start"|"end"|"agent"|"condition"|"parallel"|"loop"|"summary";
export interface WorkflowNode { id: string; type: WorkflowNodeType; position: { x: number; y: number }; data: Record<string, unknown>; }
export interface WorkflowEdge { id: string; source: string; target: string; sourceHandle?: string; targetHandle?: string; label?: string; condition?: string; animated?: boolean; }
export interface Workflow { id: string; workspace_id: string; name: string; description: string; nodes: string; edges: string; variables: string; viewport: string; status: "draft"|"active"|"paused"; version: number; created_at: string; updated_at: string; }

// Workflow Run
export type RunStatus = "queued"|"running"|"succeeded"|"failed"|"cancelled"|"waiting_approval";
export interface WorkflowRun { id: string; workflow_id: string; status: RunStatus; input: string; output: string; node_states: string; error: string|null; started_at: string|null; finished_at: string|null; created_at: string; }
export interface NodeState { nodeId: string; status: "pending"|"running"|"succeeded"|"failed"|"skipped"; output?: unknown; error?: string; }

// Squad
export interface Squad { id: string; workspace_id: string; name: string; description: string; leader_agent_id: string|null; created_at: string; updated_at: string; members?: SquadMember[]; }
export interface SquadMember { id: string; squad_id: string; member_type: "member"|"agent"; member_id: string; role: "leader"|"member"; name?: string; added_at: string; }

// Autopilot
export type AutopilotTriggerKind = "manual"|"cron"|"webhook";
export interface Autopilot { id: string; workspace_id: string; name: string; description: string; agent_id: string|null; workflow_id: string|null; trigger_kind: AutopilotTriggerKind; trigger_config: string; status: "active"|"inactive"; last_run_at: string|null; created_at: string; updated_at: string; }

// Chat
export interface ChatSession { id: string; workspace_id: string; agent_id: string|null; title: string; created_at: string; updated_at: string; messages?: ChatMessage[]; }
export interface ChatMessage { id: string; session_id: string; role: "user"|"assistant"|"system"; content: string; created_at: string; }

// Inbox
export type InboxSeverity = "action_required"|"attention"|"info";
export interface InboxItem { id: string; workspace_id: string; recipient_type: string; recipient_id: string; type: string; severity: InboxSeverity; issue_id: string|null; title: string; body: string; read: number; archived: number; created_at: string; }

// Project
export interface Project { id: string; workspace_id: string; name: string; description: string; status: string; created_at: string; updated_at: string; }

// Dashboard
export interface DashboardData { agentCount: number; issueCount: number; workflowCount: number; runCount: number; issuesByStatus: Array<{status: string; count: number}>; issuesByPriority: Array<{priority: string; count: number}>; recentActivity: unknown[]; agentStatuses: Array<{status: string; count: number}>; }

// Status/Priority configs
export const STATUS_CONFIG: Record<IssueStatus, { label: string; color: string; bgColor: string }> = {
  backlog: { label: "待规划", color: "text-text-muted", bgColor: "bg-text-muted/10" },
  todo: { label: "待办", color: "text-text-secondary", bgColor: "bg-text-secondary/10" },
  in_progress: { label: "进行中", color: "text-warning", bgColor: "bg-warning/10" },
  in_review: { label: "审核中", color: "text-info", bgColor: "bg-info/10" },
  done: { label: "已完成", color: "text-success", bgColor: "bg-success/10" },
  blocked: { label: "已阻塞", color: "text-danger", bgColor: "bg-danger/10" },
  cancelled: { label: "已取消", color: "text-text-muted", bgColor: "bg-text-muted/10" },
};
export const PRIORITY_CONFIG: Record<IssuePriority, { label: string; color: string; bars: number }> = {
  urgent: { label: "紧急", color: "text-danger", bars: 4 },
  high: { label: "高", color: "text-warning", bars: 3 },
  medium: { label: "中", color: "text-warning", bars: 2 },
  low: { label: "低", color: "text-info", bars: 1 },
  none: { label: "无", color: "text-text-muted", bars: 0 },
};
export const BOARD_STATUSES: IssueStatus[] = ["backlog", "todo", "in_progress", "in_review", "done", "blocked"];
