import { useState } from "react";
import { Plus, Users, Bot, User, Trash2, X } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";

export default function SquadsPage() {
  const squads = useStore((s) => s.squads);
  const agents = useStore((s) => s.agents);
  const workspace = useStore((s) => s.workspace);
  const loadSquads = useStore((s) => s.loadSquads);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [leaderId, setLeaderId] = useState("");

  const handleCreate = async () => {
    if (!name.trim() || !workspace) return;
    await api.createSquad({ workspace_id: workspace.id, name: name.trim(), description, leader_agent_id: leaderId || undefined });
    setName(""); setDescription(""); setLeaderId(""); setShowForm(false);
    loadSquads();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center justify-between px-6 border-b border-border shrink-0">
        <h1 className="text-sm font-semibold text-text-primary">小队</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover">
          <Plus className="w-3.5 h-3.5" /><span>新建小队</span>
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-[400px] bg-bg-secondary border border-border rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-text-primary">创建小队</h2>
              <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="小队名称" className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" autoFocus />
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="描述" rows={2} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent resize-none" />
              <select value={leaderId} onChange={(e) => setLeaderId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary focus:outline-none focus:border-accent">
                <option value="">选择队长智能体...</option>
                {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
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
        {squads.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted">
            <Users className="w-10 h-10 mb-3 opacity-40" /><p className="text-sm">暂无小队</p>
          </div>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
            {squads.map((squad) => (
              <div key={squad.id} className="bg-bg-secondary border border-border rounded-xl p-4 hover:border-border-hover transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center"><Users className="w-4 h-4 text-purple-400" /></div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">{squad.name}</div>
                      <div className="text-[10px] text-text-muted mt-0.5">{squad.members?.length || 0} 成员</div>
                    </div>
                  </div>
                </div>
                {squad.description && <p className="mt-3 text-xs text-text-secondary line-clamp-2">{squad.description}</p>}
                {squad.members && squad.members.length > 0 && (
                  <div className="mt-3 space-y-1">
                    {squad.members.map((m: any) => (
                      <div key={m.id} className="flex items-center gap-2 text-xs text-text-secondary">
                        {m.member_type === "agent" ? <Bot className="w-3 h-3 text-accent" /> : <User className="w-3 h-3" />}
                        <span>{m.name || m.member_id}</span>
                        {m.role === "leader" && <span className="text-[9px] text-warning ml-auto">队长</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
