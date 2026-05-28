import { Inbox, AlertCircle, Info, CheckCircle2, Mail, MailOpen } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";
import { cn, timeAgo } from "../lib/utils";
import type { InboxSeverity } from "../lib/types";

const severityConfig: Record<InboxSeverity, { icon: typeof Info; color: string; bg: string }> = {
  action_required: { icon: AlertCircle, color: "text-danger", bg: "bg-danger/10" },
  attention: { icon: AlertCircle, color: "text-warning", bg: "bg-warning/10" },
  info: { icon: Info, color: "text-info", bg: "bg-info/10" },
};

export default function InboxPage() {
  const inbox = useStore((s) => s.inbox);
  const loadInbox = useStore((s) => s.loadInbox);

  const markRead = async (id: string) => {
    await api.updateInboxItem(id, { read: true });
    loadInbox();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-12 flex items-center px-6 border-b border-border shrink-0">
        <h1 className="text-sm font-semibold text-text-primary">收件箱</h1>
        <span className="ml-2 text-[10px] text-text-muted">{inbox.filter((i) => !i.read).length} 未读</span>
      </div>
      <div className="flex-1 overflow-auto p-6">
        {inbox.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted">
            <Inbox className="w-10 h-10 mb-3 opacity-40" /><p className="text-sm">暂无消息</p>
          </div>
        ) : (
          <div className="space-y-2">
            {inbox.map((item) => {
              const sc = severityConfig[item.severity] || severityConfig.info;
              const Icon = sc.icon;
              return (
                <div key={item.id} onClick={() => !item.read && markRead(item.id)} className={cn("bg-bg-secondary border border-border rounded-xl p-4 cursor-pointer hover:border-border-hover transition-colors", !item.read && "border-accent/30")}>
                  <div className="flex items-start gap-3">
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", sc.bg)}>
                      <Icon className={cn("w-4 h-4", sc.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {!item.read ? <Mail className="w-3 h-3 text-accent" /> : <MailOpen className="w-3 h-3 text-text-muted" />}
                        <span className="text-xs font-medium text-text-primary">{item.title}</span>
                      </div>
                      {item.body && <p className="text-xs text-text-secondary mt-1 line-clamp-2">{item.body}</p>}
                      <div className="text-[10px] text-text-muted mt-1">{timeAgo(item.created_at)}</div>
                    </div>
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
