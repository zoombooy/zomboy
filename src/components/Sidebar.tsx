import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, CheckSquare, Bot, GitBranch, History, Users, Timer,
  MessageSquare, Inbox, BookOpen, FolderKanban, Workflow, ChevronLeft, ChevronRight,
} from "lucide-react";
import { useStore } from "../lib/store";
import { cn } from "../lib/utils";

const navSections = [
  { label: "概览", items: [
    { to: "/dashboard", label: "仪表盘", icon: LayoutDashboard },
    { to: "/inbox", label: "收件箱", icon: Inbox },
  ]},
  { label: "工作", items: [
    { to: "/issues", label: "任务", icon: CheckSquare },
    { to: "/projects", label: "项目", icon: FolderKanban },
    { to: "/workflows", label: "工作流", icon: GitBranch },
    { to: "/runs", label: "运行记录", icon: History },
  ]},
  { label: "团队", items: [
    { to: "/agents", label: "智能体", icon: Bot },
    { to: "/squads", label: "小队", icon: Users },
    { to: "/skills", label: "技能", icon: BookOpen },
    { to: "/autopilots", label: "自动化", icon: Timer },
  ]},
  { label: "对话", items: [
    { to: "/chat", label: "聊天", icon: MessageSquare },
  ]},
];

export default function Sidebar() {
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const toggle = useStore((s) => s.toggleSidebar);
  const workspace = useStore((s) => s.workspace);
  const inboxCount = useStore((s) => s.inbox.filter((i) => !i.read).length);

  return (
    <aside className={cn("h-full bg-bg-secondary border-r border-border flex flex-col shrink-0 transition-all", collapsed ? "w-14" : "w-56")}>
      {/* Header */}
      <div className="h-12 flex items-center justify-between px-3 border-b border-border shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center shrink-0">
              <Workflow className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold text-text-primary truncate">AgentFlow</span>
          </div>
        )}
        <button onClick={toggle} className="p-1 rounded hover:bg-bg-hover text-text-muted">
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Workspace */}
      {!collapsed && workspace && (
        <div className="px-3 py-2 border-b border-border">
          <div className="text-xs font-medium text-text-primary truncate">{workspace.name}</div>
          <div className="text-[10px] text-text-muted">/{workspace.slug}</div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2">
        {navSections.map((section) => (
          <div key={section.label} className="mb-1">
            {!collapsed && (
              <div className="px-3 py-1 text-[10px] font-medium text-text-muted uppercase tracking-wider">{section.label}</div>
            )}
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 mx-1.5 px-2 py-1.5 rounded-md text-xs transition-colors relative",
                    isActive ? "bg-accent/15 text-accent-hover" : "text-text-secondary hover:text-text-primary hover:bg-bg-hover",
                    collapsed && "justify-center"
                  )
                }
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
                {item.to === "/inbox" && inboxCount > 0 && (
                  <span className="absolute right-1.5 top-0.5 w-4 h-4 rounded-full bg-danger text-[9px] text-white flex items-center justify-center">
                    {inboxCount > 9 ? "9+" : inboxCount}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="px-3 py-2 border-t border-border text-[10px] text-text-muted">v0.1.0</div>
      )}
    </aside>
  );
}
