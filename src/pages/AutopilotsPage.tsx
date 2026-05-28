import { useState } from "react";
import { Plus, Timer, Trash2, X, Play, Pause } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";
import { cn } from "../lib/utils";

export default function AutopilotsPage() {
  const autopilots = useStore((s) => s.autopilots);
  const agents = useStore((s) => s.agents);
  const workflows = useStore((s) => s.workflows);
  const workspace = useStore((s) => s.workspace);
  const loadAutopilots = useStore((s) => s.loadAutopilots);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [agentId, setAgentId] = useState("");
  const [workflowId, setWorkflowId] = useState("");
  const [triggerKind, setTriggerKind] = useState<"手动"|"定时"|"Webhook">("手动");

  const handleCreate = async () => {
    if (!name.trim() || !workspace) return;
    await api.createAutopilot({ workspace_id: workspace.id, name: name.trim(), agent_id: agentId || undefined, workflow_id: workflowId || undefined, trigger_kind: triggerKind });
    setName(""); setAgentId(""); setWorkflowId(""); setShowForm(false);
    loadAutopilots();
  };

  const toggleStatus = async (id: string, current: string) => {
    await api.updateAutopilot(id, { status: current === "active" ? "inactive" : "active" });
    loadAutopilots();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center justify-between px-6 border-b border-border shrink-0">
        <h1 className="text-sm font-semibold text-text-primary">自动化</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover">
          <Plus className="w-3.5 h-3.5" /><span>新建自动化</span>
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-[400px] bg-bg-secondary border border-border rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-text-primary">创建自动化</h2>
              <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" autoFocus />
              <select value={triggerKind} onChange={(e) => setTriggerKind(e.target.value as "手动"|"定时"|"Webhook")} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary focus:outline-none focus:border-accent">
                <option value="手动">手动</option><option value="定时">定时调度</option><option value="Webhook">Webhook</option>
              </select>
              <select value={agentId} onChange={(e) => setAgentId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary focus:outline-none focus:border-accent">
                <option value="">选择智能体...</option>
                {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
              <select value={workflowId} onChange={(e) => setWorkflowId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary focus:outline-none focus:border-accent">
                <option value="">选择工作流（可选）...</option>
                {workflows.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowForm(false)} className="px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:bg-bg-hover">Cancel</button>
              <button onClick={handleCreate} disabled={!name.trim()} className="px-4 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover disabled:opacity-40">Create</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto p-6">
        {autopilots.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted">
            <Timer className="w-10 h-10 mb-3 opacity-40" /><p className="text-sm">暂无自动化任务</p>
          </div>
        ) : (
          <div className="space-y-2">
            {autopilots.map((ap) => (
              <div key={ap.id} className="bg-bg-secondary border border-border rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/15 flex items-center justify-center"><Timer className="w-4 h-4 text-cyan-400" /></div>
                  <div>
                    <div className="text-sm font-medium text-text-primary">{ap.name}</div>
                    <div className="text-[10px] text-text-muted">{ap.trigger_kind} · {agents.find((a) => a.id === ap.agent_id)?.name || "未绑定智能体"}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-[10px] px-2 py-0.5 rounded", ap.status === "active" ? "bg-success/10 text-success" : "bg-text-muted/10 text-text-muted")}>{ap.status}</span>
                  <button onClick={() => toggleStatus(ap.id, ap.status)} className="p-1.5 rounded hover:bg-bg-hover text-text-muted">
                    {ap.status === "active" ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
