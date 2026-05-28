**中文** | [English](README.en.md)

---

<div align="center">

# AgentFlow

**可视化智能体编排平台**

通过拖拽式可视化编辑器，设计、连接并运行 AI 智能体工作流。

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)

</div>

---

## 功能特性

- **可视化工作流编辑器** — 拖拽式画布，支持 7 种节点类型：智能体、条件、并行、循环、汇总、开始、结束
- **多提供商智能体** — 自动检测并配置 Claude Code、OpenAI Codex、Gemini、DeepSeek、Ollama 及自定义端点
- **任务管理** — 看板视图，7 种状态、5 种优先级
- **小队系统** — 将智能体分组为团队，支持队长机制
- **对话界面** — 与任意已配置的智能体直接对话
- **自动化任务** — 支持手动、定时（Cron）、Webhook 三种触发方式
- **仪表盘** — 实时统计智能体、任务和工作流数据
- **无需登录** — 零认证开销，首次运行自动创建默认工作区

<img width="2550" height="1337" alt="58c05bb4339fa8730274bea3eb96c269" src="https://github.com/user-attachments/assets/59e08f5f-ad32-480a-bdab-18e9fb1e9b83" />


## 快速开始

```bash
# 安装依赖
npm install

# 初始化数据库（含示例数据）
npm run seed

# 启动开发服务器（API + 前端）
npm run dev
```

在浏览器中打开 http://localhost:5173

## 智能体提供商

| 提供商 | 检测方式 | 模型 |
|--------|---------|------|
| Claude Code | `claude --version` + 环境变量 | 从 `ANTHROPIC_MODEL` 自动获取 |
| Codex CLI | `codex --version` + 环境变量 | OpenAI API 模型 |
| Gemini | API Key 验证 | gemini-2.5-pro, gemini-2.5-flash |
| DeepSeek | API Key 验证 | deepseek-chat, deepseek-coder |
| Ollama | `localhost:11434/api/tags` | 所有本地已安装模型 |
| 自定义 | 端点验证 | 任意兼容 OpenAI API 的服务 |

在智能体页面点击 **"自动检测"**，即可扫描系统环境并一键添加已配置的智能体。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 19, TypeScript, Tailwind CSS |
| 状态管理 | Zustand |
| 可视化编辑器 | @xyflow/react |
| 后端 | Express 5, TypeScript |
| 数据库 | SQLite (better-sqlite3) |

## 命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 同时启动 API + 前端开发服务器 |
| `npm run dev:server` | 仅启动 API 服务器（端口 3456） |
| `npm run dev:client` | 仅启动 Vite 开发服务器 |
| `npm run build` | 生产环境构建 |
| `npm run seed` | 初始化数据库（含示例数据） |

## 许可证

MIT
