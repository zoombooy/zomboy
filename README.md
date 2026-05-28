**English** | [中文](README.zh-CN.md)

---

<div align="center">

# AgentFlow

**Visual Agent Orchestration Platform**

Design, connect, and run AI agent workflows with a drag-and-drop visual editor.

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)

</div>

---

## Features

- **Visual Workflow Editor** — Drag-and-drop canvas with 7 node types: Agent, Condition, Parallel, Loop, Summary, Start, End
- **Multi-Provider Agents** — Auto-detect and configure Claude Code, OpenAI Codex, Gemini, DeepSeek, Ollama, and custom endpoints
- **Task Management** — Kanban board with 7 statuses and 5 priority levels
- **Squad System** — Group agents into teams with leader assignment
- **Chat Interface** — Direct conversation with any configured agent
- **Autopilots** — Schedule agent tasks with manual, cron, or webhook triggers
- **Dashboard** — Real-time statistics on agents, issues, and workflows
- **No Auth Required** — Zero login friction, default workspace auto-created on first run

## Quick Start

```bash
# Install dependencies
npm install

# Initialize database with sample data
npm run seed

# Start development server (API + Frontend)
npm run dev
```

Open http://localhost:5173 in your browser.

## Agent Providers

| Provider | Detection | Models |
|----------|-----------|--------|
| Claude Code | `claude --version` + env vars | Auto-detected from `ANTHROPIC_MODEL` |
| Codex CLI | `codex --version` + env vars | OpenAI API models |
| Gemini | API key verification | gemini-2.5-pro, gemini-2.5-flash |
| DeepSeek | API key verification | deepseek-chat, deepseek-coder |
| Ollama | `localhost:11434/api/tags` | All locally installed models |
| Custom | Endpoint verification | Any OpenAI-compatible API |

Click **"Auto Detect"** on the Agents page to scan your system and add configured agents in one click.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Tailwind CSS |
| State | Zustand |
| Visual Editor | @xyflow/react |
| Backend | Express 5, TypeScript |
| Database | SQLite (better-sqlite3) |

## Scripts

| Command | Description |
|---------|------------|
| `npm run dev` | Start API + frontend dev servers |
| `npm run dev:server` | Start API server only (port 3456) |
| `npm run dev:client` | Start Vite dev server only |
| `npm run build` | Production build |
| `npm run seed` | Initialize database with sample data |

## License

MIT
