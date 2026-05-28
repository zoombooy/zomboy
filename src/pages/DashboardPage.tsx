import { useEffect, useState } from "react";
import { Bot, CheckSquare, GitBranch, History, Clock, AlertCircle, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";
import type { DashboardData } from "../lib/types";
import { timeAgo } from "../lib/utils";

export default function DashboardPage() {
  const workspace = useStore((s) => s.workspace);
  const agents = useStore((s) => s.agents);
  const issues = useStore((s) => s.issues);
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => { if (workspace) api.getDashboard(workspace.id).then(setData); }, [workspace]);

  const stats = [
    { label: "智能体", value: data?.agentCount ?? 0, icon: Bot, color: "text-accent", bg: "bg-accent/10" },
    { label: "任务", value: data?.issueCount ?? 0, icon: CheckSquare, color: "text-warning", bg: "bg-warning/10" },
    { label: "工作流", value: data?.workflowCount ?? 0, icon: GitBranch, color: "text-success", bg: "bg-success/10" },
    { label: "运行次数", value: data?.runCount ?? 0, icon: History, color: "text-info", bg: "bg-info/10" },
  ];

  return (
    <div className="h-full overflow-auto p-6 space-y-6">
      <h1 className="text-lg font-semibold text-text-primary">仪表盘</h1>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-bg-secondary border border-border rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center`}>
                <s.icon className={`w-4.5 h-4.5 ${s.color}`} />
              </div>
              <div>
                <div className="text-xl font-bold text-text-primary">{s.value}</div>
                <div className="text-xs text-text-muted">{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Issues by status */}
        <div className="bg-bg-secondary border border-border rounded-xl p-4">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">任务状态分布</h3>
          <div className="space-y-2">
            {(data?.issuesByStatus ?? []).map((s) => (
              <div key={s.status} className="flex items-center justify-between">
                <span className="text-xs text-text-primary capitalize">{s.status.replace("_", " ")}</span>
                <span className="text-xs font-medium text-text-primary">{s.count}</span>
              </div>
            ))}
            {(!data?.issuesByStatus || data.issuesByStatus.length === 0) && (
              <p className="text-xs text-text-muted">暂无任务</p>
            )}
          </div>
        </div>

        {/* Agent statuses */}
        <div className="bg-bg-secondary border border-border rounded-xl p-4">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">智能体状态</h3>
          <div className="space-y-2">
            {(data?.agentStatuses ?? []).map((s) => (
              <div key={s.status} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${s.status === "idle" ? "bg-success" : s.status === "working" ? "bg-warning" : s.status === "offline" ? "bg-text-muted" : "bg-danger"}`} />
                  <span className="text-xs text-text-primary capitalize">{s.status}</span>
                </div>
                <span className="text-xs font-medium text-text-primary">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent agents */}
      <div className="bg-bg-secondary border border-border rounded-xl p-4">
        <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">智能体</h3>
        <div className="space-y-2">
          {agents.slice(0, 5).map((a) => (
            <div key={a.id} className="flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-bg-hover">
              <div className="w-7 h-7 rounded-lg bg-accent/15 flex items-center justify-center">
                <Bot className="w-3.5 h-3.5 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-text-primary truncate">{a.name}</div>
                <div className="text-[10px] text-text-muted">{a.runtime_mode} · {a.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
