import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, Loader2, CheckCircle2, XCircle, Ban, RefreshCw } from "lucide-react";
import { api } from "../lib/api";
import type { WorkflowRun, NodeState, RunStatus } from "../lib/types";
import { cn, timeAgo } from "../lib/utils";

const sc: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  queued: { icon: Clock, color: "text-text-muted", bg: "bg-text-muted/10", label: "排队中" },
  running: { icon: Loader2, color: "text-warning", bg: "bg-warning/10", label: "运行中" },
  succeeded: { icon: CheckCircle2, color: "text-success", bg: "bg-success/10", label: "成功" },
  failed: { icon: XCircle, color: "text-danger", bg: "bg-danger/10", label: "失败" },
  cancelled: { icon: Ban, color: "text-text-muted", bg: "bg-text-muted/10", label: "已取消" },
  waiting_approval: { icon: Clock, color: "text-warning", bg: "bg-warning/10", label: "等待审批" },
  pending: { icon: Clock, color: "text-text-muted", bg: "bg-text-muted/10", label: "待处理" },
  skipped: { icon: Ban, color: "text-text-muted", bg: "bg-text-muted/10", label: "已跳过" },
};

export default function RunDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [run, setRun] = useState<WorkflowRun | null>(null);
  const [loading, setLoading] = useState(true);

  const loadRun = async () => {
    if (!id) return;
    try { setRun(await api.getRun(id)); } finally { setLoading(false); }
  };

  useEffect(() => { loadRun(); }, [id]);

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="w-6 h-6 text-accent animate-spin" /></div>;
  if (!run) return <div className="h-full flex items-center justify-center text-text-muted"><p className="text-sm">未找到运行记录</p></div>;

  const c = sc[run.status] || sc.queued;
  const Icon = c.icon;
  const nodeStates: NodeState[] = JSON.parse(run.node_states || "[]");
  const input = JSON.parse(run.input || "{}");
  const output = JSON.parse(run.output || "{}");

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center justify-between px-6 border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/runs")} className="p-1.5 rounded-lg hover:bg-bg-hover text-text-secondary"><ArrowLeft className="w-4 h-4" /></button>
          <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", c.bg)}>
            <Icon className={cn("w-3.5 h-3.5", c.color, run.status === "running" && "animate-spin")} />
          </div>
          <div>
            <div className="text-sm font-semibold text-text-primary">Run {run.id.slice(0, 12)}</div>
            <div className="text-[10px] text-text-muted">{timeAgo(run.created_at)}</div>
          </div>
        </div>
        <button onClick={loadRun} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-text-secondary border border-border hover:bg-bg-hover">
          <RefreshCw className="w-3.5 h-3.5" /><span>刷新</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="bg-bg-secondary border border-border rounded-xl p-4">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">状态</h3>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2"><Icon className={cn("w-4 h-4", c.color)} /><span className="text-sm font-medium text-text-primary">{c.label}</span></div>
            {run.started_at && <div className="text-xs text-text-muted">开始时间: {timeAgo(run.started_at)}</div>}
            {run.finished_at && <div className="text-xs text-text-muted">结束时间: {timeAgo(run.finished_at)}</div>}
          </div>
          {run.error && <div className="mt-3 px-3 py-2 rounded-lg bg-danger/5 border border-danger/20 text-xs text-danger">{run.error}</div>}
        </div>

        {nodeStates.length > 0 && (
          <div className="bg-bg-secondary border border-border rounded-xl p-4">
            <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">节点执行</h3>
            <div className="space-y-2">
              {nodeStates.map((ns) => {
                const nc = sc[ns.status] || sc.pending;
                const NIcon = nc.icon;
                return (
                  <div key={ns.nodeId} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-bg-tertiary">
                    <NIcon className={cn("w-3.5 h-3.5", nc.color)} />
                    <span className="text-xs font-mono text-text-primary flex-1">{ns.nodeId}</span>
                    <span className={cn("text-xs capitalize", nc.color)}>{nc.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-bg-secondary border border-border rounded-xl p-4">
            <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">输入</h3>
            <pre className="text-xs text-text-primary font-mono whitespace-pre-wrap break-all">{JSON.stringify(input, null, 2) || "{}"}</pre>
          </div>
          <div className="bg-bg-secondary border border-border rounded-xl p-4">
            <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">输出</h3>
            <pre className="text-xs text-text-primary font-mono whitespace-pre-wrap break-all">{JSON.stringify(output, null, 2) || "{}"}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
