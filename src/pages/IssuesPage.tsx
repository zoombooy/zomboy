import { useState, useMemo } from "react";
import { Plus, CheckSquare, Bot, User, X, ChevronDown, GripVertical } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";
import { cn } from "../lib/utils";
import { STATUS_CONFIG, PRIORITY_CONFIG, BOARD_STATUSES, type IssueStatus, type IssuePriority } from "../lib/types";

export default function IssuesPage() {
  const issues = useStore((s) => s.issues);
  const agents = useStore((s) => s.agents);
  const workspace = useStore((s) => s.workspace);
  const loadIssues = useStore((s) => s.loadIssues);
  const members = useStore((s) => s.labels); // reuse for now
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<IssuePriority>("none");
  const [view, setView] = useState<"board"|"list">("board");

  const boardData = useMemo(() => {
    const grouped: Record<IssueStatus, typeof issues> = {} as Record<IssueStatus, typeof issues>;
    BOARD_STATUSES.forEach((s) => (grouped[s] = []));
    issues.forEach((i) => { if (grouped[i.status]) grouped[i.status].push(i); });
    return grouped;
  }, [issues]);

  const handleCreate = async () => {
    if (!title.trim() || !workspace) return;
    await api.createIssue({ workspace_id: workspace.id, title: title.trim(), priority, creator_id: "admin" });
    setTitle(""); setPriority("none"); setShowForm(false);
    loadIssues();
  };

  const handleStatusChange = async (issueId: string, status: IssueStatus) => {
    await api.updateIssue(issueId, { status });
    loadIssues();
  };

  const getAssigneeName = (issue: typeof issues[0]) => {
    if (!issue.assignee_id) return null;
    if (issue.assignee_type === "agent") return agents.find((a) => a.id === issue.assignee_id)?.name || "Agent";
    return "Member";
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center justify-between px-6 border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-semibold text-text-primary">任务</h1>
          <div className="flex items-center gap-0.5 bg-bg-tertiary rounded-md p-0.5">
            <button onClick={() => setView("board")} className={cn("px-2 py-1 rounded text-[10px] transition-colors", view === "board" ? "bg-bg-hover text-text-primary" : "text-text-muted")}>看板</button>
            <button onClick={() => setView("list")} className={cn("px-2 py-1 rounded text-[10px] transition-colors", view === "list" ? "bg-bg-hover text-text-primary" : "text-text-muted")}>列表</button>
          </div>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover">
          <Plus className="w-3.5 h-3.5" /><span>新建任务</span>
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-[400px] bg-bg-secondary border border-border rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-text-primary">创建任务</h2>
              <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="任务标题" className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" autoFocus />
              <select value={priority} onChange={(e) => setPriority(e.target.value as IssuePriority)} className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary focus:outline-none focus:border-accent">
                {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowForm(false)} className="px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:bg-bg-hover">Cancel</button>
              <button onClick={handleCreate} disabled={!title.trim()} className="px-4 py-1.5 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover disabled:opacity-40">Create</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto">
        {view === "board" ? (
          <div className="flex gap-4 p-4 h-full overflow-x-auto">
            {BOARD_STATUSES.map((status) => {
              const sc = STATUS_CONFIG[status];
              const items = boardData[status] || [];
              return (
                <div key={status} className="w-64 shrink-0 flex flex-col">
                  <div className="flex items-center gap-2 px-2 py-2 mb-2">
                    <div className={cn("w-2 h-2 rounded-full", sc.color.replace("text-", "bg-"))} />
                    <span className="text-xs font-medium text-text-secondary">{sc.label}</span>
                    <span className="text-[10px] text-text-muted ml-auto">{items.length}</span>
                  </div>
                  <div className="flex-1 space-y-2 overflow-y-auto">
                    {items.map((issue) => {
                      const pc = PRIORITY_CONFIG[issue.priority];
                      const assignee = getAssigneeName(issue);
                      return (
                        <div key={issue.id} className="bg-bg-secondary border border-border rounded-lg p-3 hover:border-border-hover cursor-pointer group">
                          <div className="text-xs font-medium text-text-primary mb-1">{issue.title}</div>
                          <div className="flex items-center gap-2 mt-2">
                            {pc.bars > 0 && (
                              <div className="flex gap-0.5">
                                {Array.from({ length: pc.bars }).map((_, i) => (
                                  <div key={i} className={cn("w-0.5 h-3 rounded-full", pc.color.replace("text-", "bg-"))} />
                                ))}
                              </div>
                            )}
                            {assignee && (
                              <div className="flex items-center gap-1 text-[10px] text-text-muted ml-auto">
                                {issue.assignee_type === "agent" ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                                <span>{assignee}</span>
                              </div>
                            )}
                          </div>
                          {/* Quick status change */}
                          <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <select
                              value={issue.status}
                              onChange={(e) => handleStatusChange(issue.id, e.target.value as IssueStatus)}
                              className="w-full px-1.5 py-1 rounded bg-bg-tertiary border border-border text-[10px] text-text-primary focus:outline-none"
                            >
                              {BOARD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 space-y-1">
            {issues.map((issue) => {
              const sc = STATUS_CONFIG[issue.status];
              const pc = PRIORITY_CONFIG[issue.priority];
              const assignee = getAssigneeName(issue);
              return (
                <div key={issue.id} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-bg-hover group">
                  <div className={cn("w-2 h-2 rounded-full shrink-0", sc.color.replace("text-", "bg-"))} />
                  <span className="text-xs text-text-primary flex-1 truncate">{issue.title}</span>
                  <span className={cn("text-[10px] px-1.5 py-0.5 rounded", pc.color, "bg-bg-tertiary")}>{pc.label}</span>
                  {assignee && (
                    <div className="flex items-center gap-1 text-[10px] text-text-muted">
                      {issue.assignee_type === "agent" ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                      <span>{assignee}</span>
                    </div>
                  )}
                  <select
                    value={issue.status}
                    onChange={(e) => handleStatusChange(issue.id, e.target.value as IssueStatus)}
                    className="px-1.5 py-0.5 rounded bg-bg-tertiary border border-border text-[10px] text-text-primary focus:outline-none opacity-0 group-hover:opacity-100"
                  >
                    {BOARD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
                  </select>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
