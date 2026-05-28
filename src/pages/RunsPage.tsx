import { useNavigate } from "react-router-dom";
import { History, Trash2, Clock, CheckCircle2, XCircle, Loader2, Ban } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";
import { cn, timeAgo } from "../lib/utils";
import type { RunStatus } from "../lib/types";

const sc: Record<RunStatus, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  queued: { icon: Clock, color: "text-text-muted", bg: "bg-text-muted/10", label: "排队中" },
  running: { icon: Loader2, color: "text-warning", bg: "bg-warning/10", label: "运行中" },
  succeeded: { icon: CheckCircle2, color: "text-success", bg: "bg-success/10", label: "成功" },
  failed: { icon: XCircle, color: "text-danger", bg: "bg-danger/10", label: "失败" },
  cancelled: { icon: Ban, color: "text-text-muted", bg: "bg-text-muted/10", label: "已取消" },
  waiting_approval: { icon: Clock, color: "text-warning", bg: "bg-warning/10", label: "等待审批" },
};

export default function RunsPage() {
  const runs = useStore((s) => s.runs);
  const workflows = useStore((s) => s.workflows);
  const loadRuns = useStore((s) => s.loadRuns);
  const navigate = useNavigate();

  const getWfName = (wfId: string) => workflows.find((w) => w.id === wfId)?.name || "Unknown";

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await api.deleteRun(id);
    loadRuns();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center px-6 border-b border-border shrink-0">
        <h1 className="text-sm font-semibold text-text-primary">运行记录</h1>
      </div>
      <div className="flex-1 overflow-auto p-6">
        {runs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted">
            <History className="w-10 h-10 mb-3 opacity-40" /><p className="text-sm">暂无运行记录</p>
          </div>
        ) : (
          <div className="space-y-2">
            {runs.map((run) => {
              const c = sc[run.status] || sc.queued;
              const Icon = c.icon;
              return (
                <div key={run.id} onClick={() => navigate(`/runs/${run.id}`)} className="bg-bg-secondary border border-border rounded-xl p-4 hover:border-border-hover transition-colors cursor-pointer group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", c.bg)}>
                        <Icon className={cn("w-4 h-4", c.color, run.status === "running" && "animate-spin")} />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-text-primary">{getWfName(run.workflow_id)}</div>
                        <div className="text-[10px] text-text-muted font-mono">{run.id.slice(0, 16)}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className={cn("text-xs px-2 py-0.5 rounded", c.bg, c.color)}>{c.label}</div>
                        <div className="text-[10px] text-text-muted mt-1">{timeAgo(run.created_at)}</div>
                      </div>
                      <button onClick={(e) => handleDelete(run.id, e)} className="p-1.5 rounded text-text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {run.error && <div className="mt-2 px-3 py-2 rounded-lg bg-danger/5 border border-danger/20 text-xs text-danger">{run.error}</div>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
