import { useState } from "react";
import { Plus, Bot, Trash2, X, Pencil, Cpu, Brain, Globe, Zap, Server, Settings, Loader2, CheckCircle2, XCircle, Plug } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";
import { cn } from "../lib/utils";
import { AGENT_PROVIDERS, type AgentStatus, type AgentProvider, type AgentConfig, type ProviderField } from "../lib/types";

const statusDot: Record<AgentStatus, string> = {
  idle: "bg-success", working: "bg-warning animate-pulse-dot", blocked: "bg-danger",
  error: "bg-danger", offline: "bg-text-muted",
};

const providerIcons: Record<AgentProvider, typeof Bot> = {
  anthropic: Brain, openai: Zap, gemini: Globe, deepseek: Cpu, ollama: Server, custom: Settings,
};

const providerColors: Record<AgentProvider, { bg: string; text: string }> = {
  anthropic: { bg: "bg-orange-500/15", text: "text-orange-400" },
  openai: { bg: "bg-emerald-500/15", text: "text-emerald-400" },
  gemini: { bg: "bg-blue-500/15", text: "text-blue-400" },
  deepseek: { bg: "bg-violet-500/15", text: "text-violet-400" },
  ollama: { bg: "bg-cyan-500/15", text: "text-cyan-400" },
  custom: { bg: "bg-text-muted/15", text: "text-text-muted" },
};

function AgentForm({ initial, onClose, onSaved }: { initial?: { id: string; name: string; config: AgentConfig }; onClose: () => void; onSaved: () => void }) {
  const workspace = useStore((s) => s.workspace);
  const [step, setStep] = useState(initial ? 2 : 1);
  const [name, setName] = useState(initial?.name || "");
  const [provider, setProvider] = useState<AgentProvider>(initial?.config?.provider || "anthropic");
  const [fields, setFields] = useState<Record<string, string>>(() => {
    const cfg = initial?.config || {};
    return { apiKey: cfg.apiKey || "", model: cfg.model || "", systemPrompt: cfg.systemPrompt || "", maxTokens: String(cfg.maxTokens || ""), endpoint: cfg.endpoint || "" };
  });
  const [detectedModels, setDetectedModels] = useState<Array<{ id: string; name: string }>>([]);
  const [detecting, setDetecting] = useState(false);
  const [testStatus, setTestStatus] = useState<"idle"|"testing"|"success"|"error">("idle");
  const [testResult, setTestResult] = useState<string>("");

  const provDef = AGENT_PROVIDERS.find((p) => p.id === provider)!;

  const setField = (key: string, val: string) => { setFields((f) => ({ ...f, [key]: val })); setTestStatus("idle"); setTestResult(""); };

  const handleDetect = async () => {
    setDetecting(true);
    setDetectedModels([]);
    try {
      const result = await api.detectModels({ provider, apiKey: fields.apiKey, endpoint: fields.endpoint });
      if (result.ok && result.models.length > 0) {
        setDetectedModels(result.models);
        if (!fields.model || !result.models.some((m) => m.id === fields.model)) {
          setField("model", result.models[0].id);
        }
      } else {
        setDetectedModels([]);
        if (result.error) setTestResult(result.error);
      }
    } catch {
      setDetectedModels([]);
    } finally {
      setDetecting(false);
    }
  };

  const handleTest = async () => {
    setTestStatus("testing");
    setTestResult("");
    try {
      const result = await api.testConnection({ provider, apiKey: fields.apiKey, model: fields.model, endpoint: fields.endpoint });
      if (result.ok) {
        setTestStatus("success");
        setTestResult(result.model || "connected");
      } else {
        setTestStatus("error");
        setTestResult(result.error || "未知错误");
      }
    } catch (e: unknown) {
      setTestStatus("error");
      setTestResult(e instanceof Error ? e.message : "网络错误");
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !workspace) return;
    const config: AgentConfig = { provider, systemPrompt: fields.systemPrompt };
    provDef.fields.forEach((f) => {
      if (fields[f.key]) {
        (config as Record<string, unknown>)[f.key] = f.type === "number" ? Number(fields[f.key]) : fields[f.key];
      }
    });
    if (initial?.id) {
      await api.updateAgent(initial.id, { name: name.trim(), runtime_config: config });
    } else {
      await api.createAgent({ workspace_id: workspace.id, name: name.trim(), runtime_mode: provider === "ollama" ? "local" : "cloud", runtime_config: config });
    }
    onClose(); onSaved();
  };

  const renderField = (f: ProviderField) => {
    const val = fields[f.key] || f.default || "";
    if (f.type === "select") {
      const listId = `list-${f.key}`;
      const presetOptions = (f.options || []).map((o) => ({ id: o.value, name: o.label }));
      const options = detectedModels.length > 0 ? detectedModels : presetOptions;
      return (
        <div key={f.key} className="space-y-1">
          <div className="flex gap-2">
            <input list={listId} value={val} onChange={(e) => setField(f.key, e.target.value)} placeholder="选择或输入模型名称" className="flex-1 px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" />
            <button onClick={handleDetect} disabled={detecting || (!fields.apiKey && provider !== "ollama")} className="flex items-center gap-1 px-2.5 py-2 rounded-lg border border-border text-xs text-text-secondary hover:bg-bg-hover disabled:opacity-40 shrink-0" title="检测可用模型">
              {detecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
              <span>{detecting ? "检测中" : "检测"}</span>
            </button>
          </div>
          <datalist id={listId}>
            {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </datalist>
          {detectedModels.length > 0 && (
            <div className="text-[10px] text-text-muted">已检测到 {detectedModels.length} 个模型，可直接输入其他模型名称</div>
          )}
        </div>
      );
    }
    if (f.key === "apiKey") {
      return (
        <div key={f.key} className="flex gap-2">
          <input type={f.type} value={val} onChange={(e) => setField(f.key, e.target.value)} placeholder={f.placeholder} className="flex-1 px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" />
          <button onClick={handleDetect} disabled={detecting || !val} className="flex items-center gap-1 px-2.5 py-2 rounded-lg border border-border text-xs text-text-secondary hover:bg-bg-hover disabled:opacity-40 shrink-0" title="输入 API Key 后自动检测模型">
            {detecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
            <span>{detecting ? "检测中" : "检测"}</span>
          </button>
        </div>
      );
    }
    if (f.type === "password" || f.type === "text" || f.type === "number") return (
      <input key={f.key} type={f.type} value={val} onChange={(e) => setField(f.key, e.target.value)} placeholder={f.placeholder} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" />
    );
    return null;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-[480px] max-h-[85vh] overflow-y-auto bg-bg-secondary border border-border rounded-xl p-5 animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-text-primary">{initial ? "编辑智能体" : "创建智能体"}</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary"><X className="w-4 h-4" /></button>
        </div>

        {step === 1 && !initial && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-text-secondary mb-2">选择提供商</label>
              <div className="grid grid-cols-2 gap-2">
                {AGENT_PROVIDERS.map((p) => {
                  const Icon = providerIcons[p.id];
                  const colors = providerColors[p.id];
                  return (
                    <button key={p.id} onClick={() => { setProvider(p.id); setDetectedModels([]); setTestStatus("idle"); if (!fields.model) setField("model", p.fields.find((f) => f.key === "model")?.default || ""); setStep(2); }}
                      className={cn("flex items-start gap-3 p-3 rounded-xl border text-left transition-colors", provider === p.id ? "border-accent bg-accent/5" : "border-border hover:border-border-hover")}>
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", colors.bg)}>
                        <Icon className={cn("w-4 h-4", colors.text)} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-text-primary">{p.name}</div>
                        <div className="text-[10px] text-text-muted mt-0.5 line-clamp-2">{p.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            {!initial && (
              <button onClick={() => setStep(1)} className="text-xs text-accent hover:underline mb-1">← 更换提供商</button>
            )}
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-tertiary border border-border">
              {(() => { const Icon = providerIcons[provider]; const colors = providerColors[provider]; return <Icon className={cn("w-4 h-4", colors.text)} />; })()}
              <span className="text-xs font-medium text-text-primary">{provDef.name}</span>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">名称</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：代码审查员" className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" autoFocus />
            </div>
            {provDef.fields.map((f) => (
              <div key={f.key}>
                <label className="block text-xs text-text-secondary mb-1">{f.label}{f.required && <span className="text-danger ml-0.5">*</span>}</label>
                {renderField(f)}
              </div>
            ))}
            <div>
              <label className="block text-xs text-text-secondary mb-1">系统提示词</label>
              <textarea value={fields.systemPrompt} onChange={(e) => setField("systemPrompt", e.target.value)} placeholder="输入智能体的指令..." rows={3} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent resize-none" />
            </div>
            <div className="flex items-center gap-3 py-2">
              <button onClick={handleTest} disabled={testStatus === "testing"} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-text-secondary hover:bg-bg-hover disabled:opacity-50">
                {testStatus === "testing" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plug className="w-3.5 h-3.5" />}
                <span>{testStatus === "testing" ? "测试中..." : "测试连接"}</span>
              </button>
              {testStatus === "success" && (
                <div className="flex items-center gap-1.5 text-xs text-success">
                  <CheckCircle2 className="w-3.5 h-3.5" /><span>连接成功 · {testResult}</span>
                </div>
              )}
              {testStatus === "error" && (
                <div className="flex items-center gap-1.5 text-xs text-danger">
                  <XCircle className="w-3.5 h-3.5" /><span className="truncate max-w-[200px]">{testResult}</span>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 mt-2">
              <button onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:bg-bg-hover">取消</button>
              <button onClick={handleSave} disabled={!name.trim() || testStatus !== "success"} className="px-4 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover disabled:opacity-40">{initial ? "保存" : "创建"}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AgentsPage() {
  const agents = useStore((s) => s.agents);
  const workspace = useStore((s) => s.workspace);
  const loadAgents = useStore((s) => s.loadAgents);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<{ id: string; name: string; config: AgentConfig } | null>(null);
  const [localDetected, setLocalDetected] = useState<Array<{ id: string; name: string; provider: string; model: string; endpoint: string; apiKey: string; version: string; description: string }>>([]);
  const [detectingLocal, setDetectingLocal] = useState(false);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    await api.deleteAgent(id);
    loadAgents();
  };

  const handleDetectLocal = async () => {
    setDetectingLocal(true);
    try {
      const result = await api.detectLocal();
      if (result.ok) {
        setLocalDetected(result.detected.filter((d) => !agents.some((a) => {
          const cfg: AgentConfig = JSON.parse(a.runtime_config || "{}");
          return cfg.provider === d.provider;
        })));
      }
    } finally {
      setDetectingLocal(false);
    }
  };

  const handleQuickCreate = async (detected: typeof localDetected[0]) => {
    if (!workspace) return;
    setCreatingId(detected.id);
    try {
      const config: AgentConfig = {
        provider: detected.provider as AgentProvider,
        model: detected.model,
        apiKey: detected.apiKey,
        endpoint: detected.endpoint,
      };
      await api.createAgent({ workspace_id: workspace.id, name: detected.name, runtime_mode: detected.provider === "ollama" ? "local" : "cloud", runtime_config: config });
      setLocalDetected((prev) => prev.filter((d) => d.id !== detected.id));
      loadAgents();
    } finally {
      setCreatingId(null);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center justify-between px-6 border-b border-border shrink-0">
        <h1 className="text-sm font-semibold text-text-primary">智能体</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleDetectLocal} disabled={detectingLocal} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-text-secondary hover:bg-bg-hover disabled:opacity-50">
            {detectingLocal ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
            <span>{detectingLocal ? "检测中..." : "自动检测"}</span>
          </button>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover transition-colors">
            <Plus className="w-3.5 h-3.5" /><span>新建智能体</span>
          </button>
        </div>
      </div>

      {showForm && <AgentForm onClose={() => setShowForm(false)} onSaved={loadAgents} />}
      {editing && <AgentForm initial={editing} onClose={() => setEditing(null)} onSaved={loadAgents} />}

      <div className="flex-1 overflow-auto p-6">
        {localDetected.length > 0 && (
          <div className="mb-4 space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-3.5 h-3.5 text-warning" />
              <span className="text-xs font-medium text-text-primary">检测到本地工具</span>
            </div>
            {localDetected.map((d) => {
              const prov = d.provider as AgentProvider;
              const Icon = providerIcons[prov] || Bot;
              const colors = providerColors[prov] || providerColors.custom;
              return (
                <div key={d.id} className="flex items-center justify-between bg-bg-secondary border border-warning/30 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", colors.bg)}>
                      <Icon className={cn("w-4.5 h-4.5", colors.text)} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-text-primary">{d.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-bg-tertiary text-text-muted">{d.version}</span>
                      </div>
                      <div className="text-[10px] text-text-muted mt-0.5">{d.description}</div>
                    </div>
                  </div>
                  <button onClick={() => handleQuickCreate(d)} disabled={creatingId === d.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover disabled:opacity-50">
                    {creatingId === d.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                    <span>添加</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {agents.length === 0 && localDetected.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted">
            <Bot className="w-10 h-10 mb-3 opacity-40" /><p className="text-sm">暂无智能体</p>
          </div>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
            {agents.map((agent) => {
              const config: AgentConfig = JSON.parse(agent.runtime_config || "{}");
              const prov = config.provider || "custom";
              const provDef = AGENT_PROVIDERS.find((p) => p.id === prov);
              const Icon = providerIcons[prov] || Bot;
              const colors = providerColors[prov] || providerColors.custom;
              return (
                <div key={agent.id} className="bg-bg-secondary border border-border rounded-xl p-4 hover:border-border-hover transition-colors group">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", colors.bg)}>
                        <Icon className={cn("w-4 h-4", colors.text)} />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-text-primary">{agent.name}</div>
                        <div className="text-[10px] text-text-muted mt-0.5 flex items-center gap-1.5">
                          <span>{provDef?.name || prov}</span>
                          {config.model && <span>· {config.model}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setEditing({ id: agent.id, name: agent.name, config })} className="p-1 rounded text-text-muted hover:text-accent">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(agent.id)} className="p-1 rounded text-text-muted hover:text-danger">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {config.systemPrompt && <p className="mt-3 text-xs text-text-secondary line-clamp-2 leading-relaxed">{config.systemPrompt}</p>}
                  <div className="mt-3 flex items-center gap-1.5">
                    <div className={cn("w-1.5 h-1.5 rounded-full", statusDot[agent.status])} />
                    <span className="text-xs text-text-muted capitalize">{agent.status}</span>
                    <span className="text-xs text-text-muted ml-auto">{agent.max_concurrent_tasks} 并发</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
