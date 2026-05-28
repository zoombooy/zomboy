import db from "./db.js";
import { nanoid } from "nanoid";

// Check if workspace already exists
const existing = db.prepare("SELECT id FROM workspaces WHERE slug = 'default'").get();
if (existing) {
  console.log("Default workspace already exists, skipping seed.");
  process.exit(0);
}

const wsId = nanoid();
const memberId = nanoid();

db.prepare("INSERT INTO workspaces (id, name, slug, description) VALUES (?, ?, ?, ?)").run(
  wsId, "Default Workspace", "default", "Your default workspace"
);

db.prepare("INSERT INTO members (id, workspace_id, name, email, role) VALUES (?, ?, ?, ?, ?)").run(
  memberId, wsId, "Admin", "admin@agentflow.local", "owner"
);

// Create sample agents
const agentIds = [nanoid(), nanoid(), nanoid()];
const agents = [
  { name: "Code Reviewer", mode: "cloud", config: '{"provider":"anthropic","systemPrompt":"You are a code review expert. Review code for bugs, security issues, and best practices.","model":"claude-sonnet-4-6","maxTokens":4096}' },
  { name: "Task Planner", mode: "cloud", config: '{"provider":"openai","systemPrompt":"You break down complex tasks into actionable subtasks with clear acceptance criteria.","model":"gpt-4o","maxTokens":4096}' },
  { name: "Doc Writer", mode: "cloud", config: '{"provider":"deepseek","systemPrompt":"You write clear, concise documentation for code and APIs.","model":"deepseek-chat","endpoint":"https://api.deepseek.com"}' },
];
agents.forEach((a, i) => {
  db.prepare("INSERT INTO agents (id, workspace_id, name, runtime_mode, runtime_config, status) VALUES (?, ?, ?, ?, ?, ?)").run(
    agentIds[i], wsId, a.name, a.mode, a.config, i === 0 ? "idle" : "offline"
  );
});

// Create sample labels
const labelIds = [nanoid(), nanoid(), nanoid(), nanoid()];
const labels = [
  { name: "Bug", color: "#ef4444" },
  { name: "Feature", color: "#22c55e" },
  { name: "Enhancement", color: "#3b82f6" },
  { name: "Documentation", color: "#f59e0b" },
];
labels.forEach((l, i) => {
  db.prepare("INSERT INTO labels (id, workspace_id, name, color) VALUES (?, ?, ?, ?)").run(labelIds[i], wsId, l.name, l.color);
});

// Create sample issues
const issueIds = [nanoid(), nanoid(), nanoid(), nanoid()];
const issues = [
  { title: "Set up project scaffolding", status: "done", priority: "high", assigneeType: "member", assigneeId: memberId },
  { title: "Implement user authentication", status: "in_progress", priority: "urgent", assigneeType: "agent", assigneeId: agentIds[0] },
  { title: "Write API documentation", status: "todo", priority: "medium", assigneeType: "agent", assigneeId: agentIds[2] },
  { title: "Add workflow visual editor", status: "backlog", priority: "high", assigneeType: null, assigneeId: null },
];
issues.forEach((iss, i) => {
  db.prepare(`INSERT INTO issues (id, workspace_id, title, status, priority, assignee_type, assignee_id, creator_type, creator_id, position) VALUES (?, ?, ?, ?, ?, ?, ?, 'member', ?, ?)`).run(
    issueIds[i], wsId, iss.title, iss.status, iss.priority, iss.assigneeType, iss.assigneeId, memberId, (i + 1) * 1000
  );
});

// Create sample workflow
const wfId = nanoid();
const sampleNodes = JSON.stringify([
  { id: "start", type: "start", position: { x: 50, y: 200 }, data: { label: "Start" } },
  { id: "review", type: "agent", position: { x: 250, y: 180 }, data: { label: "Code Review", agentId: agentIds[0], agentName: "Code Reviewer" } },
  { id: "check", type: "condition", position: { x: 500, y: 200 }, data: { label: "Pass?" } },
  { id: "write_docs", type: "agent", position: { x: 700, y: 120 }, data: { label: "Write Docs", agentId: agentIds[2], agentName: "Doc Writer" } },
  { id: "end", type: "end", position: { x: 900, y: 200 }, data: { label: "End" } },
]);
const sampleEdges = JSON.stringify([
  { id: "e1", source: "start", target: "review", animated: true },
  { id: "e2", source: "review", target: "check", animated: true },
  { id: "e3", source: "check", target: "write_docs", sourceHandle: "true", animated: true, label: "Yes" },
  { id: "e4", source: "check", target: "end", sourceHandle: "false", animated: true, label: "No" },
  { id: "e5", source: "write_docs", target: "end", animated: true },
]);
db.prepare("INSERT INTO workflows (id, workspace_id, name, description, nodes, edges) VALUES (?, ?, ?, ?, ?, ?)").run(
  wfId, wsId, "Code Review Pipeline", "Automated code review and documentation workflow", sampleNodes, sampleEdges
);

// Create sample squad
const squadId = nanoid();
db.prepare("INSERT INTO squads (id, workspace_id, name, description, leader_agent_id) VALUES (?, ?, ?, ?, ?)").run(
  squadId, wsId, "Frontend Team", "Handles all frontend development tasks", agentIds[0]
);
db.prepare("INSERT INTO squad_members (id, squad_id, member_type, member_id, role) VALUES (?, ?, 'agent', ?, 'leader')").run(nanoid(), squadId, agentIds[0]);
db.prepare("INSERT INTO squad_members (id, squad_id, member_type, member_id, role) VALUES (?, ?, 'agent', ?, 'member')").run(nanoid(), squadId, agentIds[2]);

console.log("Seed completed!");
console.log(`  Workspace: ${wsId}`);
console.log(`  Member: ${memberId}`);
console.log(`  Agents: ${agentIds.join(", ")}`);
console.log(`  Issues: ${issueIds.join(", ")}`);
console.log(`  Workflow: ${wfId}`);
console.log(`  Squad: ${squadId}`);
