import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";
import { execSync } from "child_process";

const router = Router();

// Auto-detect locally installed agent CLIs (Claude Code, Codex, Ollama, etc.)
router.post("/detect-local", async (_req, res) => {
  const detected: Array<{
    id: string; name: string; provider: string;
    model: string; endpoint: string; apiKey: string;
    version: string; description: string;
  }> = [];

  // 1. Detect Claude Code
  try {
    const version = execSync("claude --version", { timeout: 5000, encoding: "utf-8" }).trim();
    const model = process.env.ANTHROPIC_MODEL || "";
    const baseUrl = process.env.ANTHROPIC_BASE_URL || "";
    const apiKey = process.env.ANTHROPIC_API_KEY || "";
    detected.push({
      id: "claude-code",
      name: "Claude Code",
      provider: "anthropic",
      model: model,
      endpoint: baseUrl,
      apiKey: apiKey,
      version: version,
      description: `模型: ${model || "默认"}${baseUrl ? " · 端点: " + new URL(baseUrl).hostname : ""}`,
    });
  } catch {}

  // 2. Detect Codex CLI
  try {
    const version = execSync("codex --version", { timeout: 5000, encoding: "utf-8" }).trim();
    const apiKey = process.env.OPENAI_API_KEY || "";
    const baseUrl = process.env.OPENAI_BASE_URL || "";
    detected.push({
      id: "codex-cli",
      name: "Codex CLI",
      provider: "openai",
      model: "",
      endpoint: baseUrl,
      apiKey: apiKey,
      version: version,
      description: `OpenAI Codex CLI${baseUrl ? " · 端点: " + new URL(baseUrl).hostname : ""}`,
    });
  } catch {}

  // 3. Detect Ollama
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const resp = await fetch("http://localhost:11434/api/tags", { signal: controller.signal });
    clearTimeout(timeout);
    if (resp.ok) {
      const data = await resp.json() as { models?: Array<{ name: string }> };
      const models = data.models || [];
      if (models.length > 0) {
        detected.push({
          id: "ollama-local",
          name: "Ollama",
          provider: "ollama",
          model: models[0].name,
          endpoint: "http://localhost:11434",
          apiKey: "",
          version: `已安装 ${models.length} 个模型`,
          description: `模型: ${models.map((m) => m.name).slice(0, 3).join(", ")}${models.length > 3 ? "..." : ""}`,
        });
      }
    }
  } catch {}

  // 4. Detect environment-based custom configs
  if (process.env.OPENAI_API_KEY && !detected.some((d) => d.id === "codex-cli")) {
    detected.push({
      id: "env-openai",
      name: "OpenAI (环境变量)",
      provider: "openai",
      model: "",
      endpoint: process.env.OPENAI_BASE_URL || "",
      apiKey: process.env.OPENAI_API_KEY || "",
      version: "通过环境变量检测",
      description: "检测到 OPENAI_API_KEY 环境变量",
    });
  }

  res.json({ ok: true, detected });
});

// Detect available models for a provider
router.post("/detect-models", async (req, res) => {
  const { provider, apiKey, endpoint } = req.body as { provider: string; apiKey?: string; endpoint?: string };
  try {
    let url: string;
    let headers: Record<string, string> = {};

    switch (provider) {
      case "anthropic": {
        if (!apiKey) return res.json({ ok: false, models: [], error: "API Key 不能为空" });
        // Anthropic doesn't have a public models list endpoint, return known models
        return res.json({ ok: true, models: [
          { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6" },
          { id: "claude-opus-4-7", name: "Claude Opus 4.7" },
          { id: "claude-haiku-4-5", name: "Claude Haiku 4.5" },
        ]});
      }
      case "openai": {
        if (!apiKey) return res.json({ ok: false, models: [], error: "API Key 不能为空" });
        url = "https://api.openai.com/v1/models";
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      }
      case "gemini": {
        if (!apiKey) return res.json({ ok: false, models: [], error: "API Key 不能为空" });
        url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        break;
      }
      case "deepseek": {
        if (!apiKey) return res.json({ ok: false, models: [], error: "API Key 不能为空" });
        url = `${endpoint || "https://api.deepseek.com"}/v1/models`;
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      }
      case "ollama": {
        url = `${endpoint || "http://localhost:11434"}/api/tags`;
        break;
      }
      case "custom": {
        if (!endpoint) return res.json({ ok: false, models: [], error: "Endpoint 不能为空" });
        url = `${endpoint.replace(/\/$/, "")}/v1/models`;
        if (apiKey) headers = { Authorization: `Bearer ${apiKey}` };
        break;
      }
      default:
        return res.json({ ok: false, models: [], error: `不支持的提供商: ${provider}` });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const resp = await fetch(url, { headers, signal: controller.signal });
    clearTimeout(timeout);

    if (!resp.ok) {
      const text = await resp.text().catch(() => "");
      let msg = `HTTP ${resp.status}`;
      try { const j = JSON.parse(text); msg = j.error?.message || j.message || msg; } catch {}
      return res.json({ ok: false, models: [], error: msg });
    }

    const data = await resp.json();

    // Ollama format: { models: [{ name, ... }] }
    if (provider === "ollama") {
      const models = (data.models || []).map((m: { name: string }) => ({ id: m.name, name: m.name }));
      return res.json({ ok: true, models });
    }

    // Gemini format: { models: [{ name, displayName, ... }] }
    if (provider === "gemini") {
      const models = (data.models || [])
        .filter((m: { supportedGenerationMethods?: string[] }) => (m.supportedGenerationMethods || []).includes("generateContent"))
        .map((m: { name: string; displayName: string }) => ({ id: m.name.replace("models/", ""), name: m.displayName || m.name }));
      return res.json({ ok: true, models });
    }

    // OpenAI / DeepSeek / Custom format: { data: [{ id, ... }] }
    const models = (data.data || [])
      .sort((a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id))
      .map((m: { id: string }) => ({ id: m.id, name: m.id }));
    return res.json({ ok: true, models });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("abort")) return res.json({ ok: false, models: [], error: "连接超时 (15s)" });
    return res.json({ ok: false, models: [], error: msg });
  }
});

// Test connection for a provider config
router.post("/test-connection", async (req, res) => {
  const { provider, apiKey, model, endpoint } = req.body as { provider: string; apiKey?: string; model?: string; endpoint?: string };
  try {
    let url: string;
    let headers: Record<string, string> = {};
    let body: string | undefined;

    switch (provider) {
      case "anthropic": {
        if (!apiKey) return res.json({ ok: false, error: "API Key 不能为空" });
        url = "https://api.anthropic.com/v1/messages";
        headers = { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" };
        body = JSON.stringify({ model: model || "claude-haiku-4-5", max_tokens: 1, messages: [{ role: "user", content: "hi" }] });
        break;
      }
      case "openai": {
        if (!apiKey) return res.json({ ok: false, error: "API Key 不能为空" });
        url = "https://api.openai.com/v1/models";
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      }
      case "gemini": {
        if (!apiKey) return res.json({ ok: false, error: "API Key 不能为空" });
        url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        break;
      }
      case "deepseek": {
        if (!apiKey) return res.json({ ok: false, error: "API Key 不能为空" });
        const base = endpoint || "https://api.deepseek.com";
        url = `${base}/v1/models`;
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      }
      case "ollama": {
        const base = endpoint || "http://localhost:11434";
        url = `${base}/api/tags`;
        break;
      }
      case "custom": {
        if (!endpoint) return res.json({ ok: false, error: "Endpoint 不能为空" });
        url = `${endpoint.replace(/\/$/, "")}/v1/models`;
        if (apiKey) headers = { Authorization: `Bearer ${apiKey}` };
        break;
      }
      default:
        return res.json({ ok: false, error: `不支持的提供商: ${provider}` });
    }

    const method = body ? "POST" : "GET";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const resp = await fetch(url, { method, headers, body, signal: controller.signal });
    clearTimeout(timeout);

    if (!resp.ok) {
      const text = await resp.text().catch(() => "");
      let msg = `HTTP ${resp.status}`;
      try { const j = JSON.parse(text); msg = j.error?.message || j.message || msg; } catch {}
      return res.json({ ok: false, error: msg });
    }

    // For Anthropic, just getting a 200 means the key works
    if (provider === "anthropic") {
      return res.json({ ok: true, model: model || "claude-haiku-4-5" });
    }

    // For Ollama, check if model exists in tags
    if (provider === "ollama") {
      const data = await resp.json() as { models?: Array<{ name: string }> };
      const models = data.models?.map((m) => m.name) || [];
      if (model && !models.some((m) => m.includes(model))) {
        return res.json({ ok: false, error: `模型 "${model}" 未找到。可用模型: ${models.slice(0, 5).join(", ")}` });
      }
      return res.json({ ok: true, model: model || models[0] || "unknown" });
    }

    // For others, just confirming the API responded successfully
    return res.json({ ok: true, model: model || "connected" });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("abort")) return res.json({ ok: false, error: "连接超时 (15s)" });
    return res.json({ ok: false, error: msg });
  }
});

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });
  res.json(db.prepare("SELECT * FROM agents WHERE workspace_id = ? ORDER BY created_at DESC").all(wsId));
});

router.get("/:id", (req, res) => {
  const agent = db.prepare("SELECT * FROM agents WHERE id = ?").get(req.params.id);
  if (!agent) return res.status(404).json({ error: "Agent not found" });
  // Get skills
  const skills = db.prepare("SELECT s.* FROM skills s JOIN agent_skills a ON s.id = a.skill_id WHERE a.agent_id = ?").all(req.params.id);
  res.json({ ...(agent as object), skills });
});

router.post("/", (req, res) => {
  const { workspace_id, name, runtime_mode = "local", runtime_config = {}, visibility = "workspace" } = req.body;
  if (!workspace_id || !name) return res.status(400).json({ error: "workspace_id and name required" });
  const id = nanoid();
  db.prepare("INSERT INTO agents (id, workspace_id, name, runtime_mode, runtime_config, visibility) VALUES (?, ?, ?, ?, ?, ?)")
    .run(id, workspace_id, name, runtime_mode, JSON.stringify(runtime_config), visibility);
  res.status(201).json(db.prepare("SELECT * FROM agents WHERE id = ?").get(id));
});

router.put("/:id", (req, res) => {
  const { name, runtime_mode, runtime_config, visibility, status, max_concurrent_tasks } = req.body;
  db.prepare(`UPDATE agents SET
    name=COALESCE(?,name), runtime_mode=COALESCE(?,runtime_mode), runtime_config=COALESCE(?,runtime_config),
    visibility=COALESCE(?,visibility), status=COALESCE(?,status), max_concurrent_tasks=COALESCE(?,max_concurrent_tasks),
    updated_at=datetime('now') WHERE id=?`)
    .run(name, runtime_mode, runtime_config ? JSON.stringify(runtime_config) : null, visibility, status, max_concurrent_tasks, req.params.id);
  res.json(db.prepare("SELECT * FROM agents WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM agents WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Agent skills
router.post("/:id/skills", (req, res) => {
  const { skill_id } = req.body;
  db.prepare("INSERT OR IGNORE INTO agent_skills (agent_id, skill_id) VALUES (?, ?)").run(req.params.id, skill_id);
  res.json({ success: true });
});

router.delete("/:id/skills/:skillId", (req, res) => {
  db.prepare("DELETE FROM agent_skills WHERE agent_id = ? AND skill_id = ?").run(req.params.id, req.params.skillId);
  res.json({ success: true });
});

export default router;
