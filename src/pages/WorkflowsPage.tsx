import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, GitBranch, Trash2, X, Clock, Zap, Pause } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";
import { cn } from "../lib/utils";

export default function WorkflowsPage() {
  const workflows = useStore((s) => s.workflows);
  const workspace = useStore((s) => s.workspace);
  const loadWorkflows = useStore((s) => s.loadWorkflows);
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleCreate = async () => {
    if (!name.trim() || !workspace) return;
    const wf = await api.createWorkflow({ workspace_id: workspace.id, name: name.trim(), description: description.trim() });
    setName(""); setDescription(""); setShowForm(false);
    loadWorkflows();
    navigate(`/workflows/${wf.id}`);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await api.deleteWorkflow(id);
    loadWorkflows();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center justify-between px-6 border-b border-border shrink-0">
        <h1 className="text-sm font-semibold text-text-primary">工作流</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover">
          <Plus className="w-3.5 h-3.5" /><span>新建工作流</span>
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-[400px] bg-bg-secondary border border-border rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-text-primary">创建工作流</h2>
              <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="工作流名称" className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" autoFocus />
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="描述" rows={2} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent resize-none" />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowForm(false)} className="px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:bg-bg-hover">Cancel</button>
              <button onClick={handleCreate} disabled={!name.trim()} className="px-4 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover disabled:opacity-40">创建并编辑</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto p-6">
        {workflows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted">
            <GitBranch className="w-10 h-10 mb-3 opacity-40" /><p className="text-sm">暂无工作流</p>
          </div>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
            {workflows.map((wf) => {
              const nodes = JSON.parse(wf.nodes || "[]");
              return (
                <div key={wf.id} onClick={() => navigate(`/workflows/${wf.id}`)} className="bg-bg-secondary border border-border rounded-xl p-4 hover:border-border-hover transition-colors cursor-pointer group">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center">
                        <GitBranch className="w-4 h-4 text-accent" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-text-primary">{wf.name}</div>
                        <div className="text-[10px] text-text-muted mt-0.5">{nodes.length} 节点 · v{wf.version}</div>
                      </div>
                    </div>
                    <button onClick={(e) => handleDelete(wf.id, e)} className="p-1 rounded text-text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {wf.description && <p className="mt-3 text-xs text-text-secondary line-clamp-2">{wf.description}</p>}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className={cn("w-1.5 h-1.5 rounded-full", wf.status === "draft" ? "bg-text-muted" : wf.status === "active" ? "bg-success animate-pulse-dot" : "bg-warning")} />
                      <span className="text-xs text-text-muted capitalize">{wf.status}</span>
                    </div>
                    <span className="text-[10px] text-text-muted">{new Date(wf.updated_at).toLocaleDateString()}</span>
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
