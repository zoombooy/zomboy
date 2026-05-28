import { useState } from "react";
import { Plus, FolderKanban, Trash2, X } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";

export default function ProjectsPage() {
  const projects = useStore((s) => s.projects);
  const workspace = useStore((s) => s.workspace);
  const loadProjects = useStore((s) => s.loadProjects);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleCreate = async () => {
    if (!name.trim() || !workspace) return;
    await api.createProject({ workspace_id: workspace.id, name: name.trim(), description });
    setName(""); setDescription(""); setShowForm(false);
    loadProjects();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center justify-between px-6 border-b border-border shrink-0">
        <h1 className="text-sm font-semibold text-text-primary">项目</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover">
          <Plus className="w-3.5 h-3.5" /><span>新建项目</span>
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-[400px] bg-bg-secondary border border-border rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-text-primary">创建项目</h2>
              <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="项目名称" className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" autoFocus />
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="描述" rows={3} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent resize-none" />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowForm(false)} className="px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:bg-bg-hover">Cancel</button>
              <button onClick={handleCreate} disabled={!name.trim()} className="px-4 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover disabled:opacity-40">Create</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto p-6">
        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted">
            <FolderKanban className="w-10 h-10 mb-3 opacity-40" /><p className="text-sm">暂无项目</p>
          </div>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
            {projects.map((p) => (
              <div key={p.id} className="bg-bg-secondary border border-border rounded-xl p-4 group hover:border-border-hover">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center"><FolderKanban className="w-4 h-4 text-blue-400" /></div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">{p.name}</div>
                      <div className="text-[10px] text-text-muted mt-0.5 capitalize">{p.status}</div>
                    </div>
                  </div>
                  <button onClick={() => { api.deleteProject(p.id).then(loadProjects); }} className="p-1 rounded text-text-muted hover:text-danger opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {p.description && <p className="mt-3 text-xs text-text-secondary line-clamp-2">{p.description}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
