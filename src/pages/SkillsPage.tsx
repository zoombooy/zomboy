import { useState } from "react";
import { Plus, BookOpen, Trash2, X } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";

export default function SkillsPage() {
  const skills = useStore((s) => s.skills);
  const workspace = useStore((s) => s.workspace);
  const loadSkills = useStore((s) => s.loadSkills);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");

  const handleCreate = async () => {
    if (!name.trim() || !workspace) return;
    await api.createSkill({ workspace_id: workspace.id, name: name.trim(), description, content });
    setName(""); setDescription(""); setContent(""); setShowForm(false);
    loadSkills();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center justify-between px-6 border-b border-border shrink-0">
        <h1 className="text-sm font-semibold text-text-primary">技能</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover">
          <Plus className="w-3.5 h-3.5" /><span>新建技能</span>
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-[400px] bg-bg-secondary border border-border rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-text-primary">创建技能</h2>
              <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="技能名称" className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" autoFocus />
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="描述" rows={2} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent resize-none" />
              <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="技能内容/指令..." rows={6} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent resize-none font-mono" />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowForm(false)} className="px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:bg-bg-hover">Cancel</button>
              <button onClick={handleCreate} disabled={!name.trim()} className="px-4 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover disabled:opacity-40">Create</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto p-6">
        {skills.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted">
            <BookOpen className="w-10 h-10 mb-3 opacity-40" /><p className="text-sm">暂无技能</p>
          </div>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
            {skills.map((skill) => (
              <div key={skill.id} className="bg-bg-secondary border border-border rounded-xl p-4 group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center"><BookOpen className="w-4 h-4 text-emerald-400" /></div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">{skill.name}</div>
                      {skill.description && <div className="text-[10px] text-text-muted mt-0.5">{skill.description}</div>}
                    </div>
                  </div>
                  <button onClick={() => { api.deleteSkill(skill.id).then(loadSkills); }} className="p-1 rounded text-text-muted hover:text-danger opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {skill.content && <p className="mt-3 text-xs text-text-secondary line-clamp-3 font-mono leading-relaxed">{skill.content}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
