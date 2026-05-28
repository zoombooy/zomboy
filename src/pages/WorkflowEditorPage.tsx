import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ReactFlow, Background, Controls, MiniMap, addEdge, useNodesState, useEdgesState,
  Handle, Position, type Connection, type Node, type Edge, type NodeProps, Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowLeft, Bot, CirclePlay, CircleStop, GitBranch, Loader2, Save, Trash2, X, Zap, Split, Repeat2, MessageSquare, StickyNote } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";
import { cn } from "../lib/utils";
import type { WorkflowNodeType } from "../lib/types";

// --- Custom Nodes ---
function 智能体Node({ data, selected }: NodeProps) {
  return (
    <div className={cn("bg-bg-secondary border-2 rounded-xl px-4 py-3 min-w-[180px] shadow-lg transition-colors", selected ? "border-accent" : "border-border")}>
      <Handle type="target" position={Position.Left} className="!bg-accent !border-accent" />
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-accent/15 flex items-center justify-center shrink-0"><Bot className="w-3.5 h-3.5 text-accent" /></div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-text-primary truncate">{String(data.label || "智能体")}</div>
          <div className="text-[10px] text-text-muted mt-0.5">{String(data.agentName || "未绑定智能体")}</div>
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-accent !border-accent" />
    </div>
  );
}

function 开始Node({ selected }: NodeProps) {
  return (
    <div className={cn("bg-bg-secondary border-2 rounded-full px-5 py-3 shadow-lg transition-colors", selected ? "border-success" : "border-success/40")}>
      <div className="flex items-center gap-2"><CirclePlay className="w-4 h-4 text-success" /><span className="text-xs font-medium text-text-primary">开始</span></div>
      <Handle type="source" position={Position.Right} className="!bg-success !border-success" />
    </div>
  );
}

function 结束Node({ selected }: NodeProps) {
  return (
    <div className={cn("bg-bg-secondary border-2 rounded-full px-5 py-3 shadow-lg transition-colors", selected ? "border-danger" : "border-danger/40")}>
      <Handle type="target" position={Position.Left} className="!bg-danger !border-danger" />
      <div className="flex items-center gap-2"><CircleStop className="w-4 h-4 text-danger" /><span className="text-xs font-medium text-text-primary">结束</span></div>
    </div>
  );
}

function 条件Node({ data, selected }: NodeProps) {
  return (
    <div className={cn("border-2 shadow-lg transition-colors rotate-45 w-[70px] h-[70px] flex items-center justify-center", selected ? "border-warning bg-warning/10" : "border-warning/40 bg-bg-secondary")}>
      <Handle type="target" position={Position.Left} className="!bg-warning !border-warning" style={{ left: -6, top: 35 }} />
      <div className="-rotate-45"><GitBranch className="w-4 h-4 text-warning" /></div>
      <Handle type="source" position={Position.Right} className="!bg-warning !border-warning" id="true" style={{ right: -6, top: 35 }} />
      <Handle type="source" position={Position.Bottom} className="!bg-warning !border-warning" id="false" style={{ bottom: -6, left: 35 }} />
    </div>
  );
}

function 并行Node({ data, selected }: NodeProps) {
  return (
    <div className={cn("bg-bg-secondary border-2 rounded-xl px-4 py-3 min-w-[140px] shadow-lg transition-colors", selected ? "border-purple-500" : "border-purple-500/40")}>
      <Handle type="target" position={Position.Left} className="!bg-purple-500 !border-purple-500" />
      <div className="flex items-center gap-2"><Split className="w-4 h-4 text-purple-400" /><span className="text-xs font-medium text-text-primary">{String(data.label || "并行")}</span></div>
      <Handle type="source" position={Position.Right} className="!bg-purple-500 !border-purple-500" id="a" style={{ top: "30%" }} />
      <Handle type="source" position={Position.Right} className="!bg-purple-500 !border-purple-500" id="b" style={{ top: "70%" }} />
    </div>
  );
}

function 循环Node({ data, selected }: NodeProps) {
  return (
    <div className={cn("bg-bg-secondary border-2 rounded-xl px-4 py-3 min-w-[140px] shadow-lg transition-colors", selected ? "border-cyan-500" : "border-cyan-500/40")}>
      <Handle type="target" position={Position.Left} className="!bg-cyan-500 !border-cyan-500" />
      <div className="flex items-center gap-2"><Repeat2 className="w-4 h-4 text-cyan-400" /><span className="text-xs font-medium text-text-primary">{String(data.label || "循环")}</span></div>
      <div className="text-[10px] text-text-muted mt-0.5">max: {String(data.maxIterations || "∞")}</div>
      <Handle type="source" position={Position.Right} className="!bg-cyan-500 !border-cyan-500" id="body" />
      <Handle type="source" position={Position.Bottom} className="!bg-cyan-500 !border-cyan-500" id="exit" />
    </div>
  );
}

function 汇总Node({ data, selected }: NodeProps) {
  return (
    <div className={cn("bg-bg-secondary border-2 rounded-xl px-4 py-3 min-w-[140px] shadow-lg transition-colors", selected ? "border-emerald-500" : "border-emerald-500/40")}>
      <Handle type="target" position={Position.Left} className="!bg-emerald-500 !border-emerald-500" />
      <div className="flex items-center gap-2"><MessageSquare className="w-4 h-4 text-emerald-400" /><span className="text-xs font-medium text-text-primary">{String(data.label || "汇总")}</span></div>
      <Handle type="source" position={Position.Right} className="!bg-emerald-500 !border-emerald-500" />
    </div>
  );
}

const nodeTypes = { agent: 智能体Node, start: 开始Node, end: 结束Node, condition: 条件Node, parallel: 并行Node, loop: 循环Node, summary: 汇总Node };

const palette: Array<{ type: WorkflowNodeType; label: string; icon: typeof Bot; color: string }> = [
  { type: "agent", label: "智能体", icon: Bot, color: "accent" },
  { type: "condition", label: "条件", icon: GitBranch, color: "warning" },
  { type: "parallel", label: "并行", icon: Split, color: "purple-500" },
  { type: "loop", label: "循环", icon: Repeat2, color: "cyan-500" },
  { type: "summary", label: "汇总", icon: MessageSquare, color: "emerald-500" },
];

export default function WorkflowEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const agents = useStore((s) => s.agents);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [wfName, setWfName] = useState("");
  const [wfDesc, setWfDesc] = useState("");
  const [wfStatus, setWfStatus] = useState("draft");
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [nodeLabel, setNodeLabel] = useState("");
  const [nodeAgentId, setNodeAgentId] = useState("");
  const [nodePrompt, setNodePrompt] = useState("");
  const [nodeMaxIter, setNodeMaxIter] = useState("10");
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!id || loadedRef.current) return;
    loadedRef.current = true;
    api.getWorkflow(id).then((wf) => {
      setWfName(wf.name); setWfDesc(wf.description); setWfStatus(wf.status);
      const pn = JSON.parse(wf.nodes || "[]");
      const pe = JSON.parse(wf.edges || "[]");
      if (pn.length > 0) setNodes(pn);
      else setNodes([
        { id: "start", type: "start", position: { x: 50, y: 200 }, data: { label: "开始" } },
        { id: "end", type: "end", position: { x: 600, y: 200 }, data: { label: "结束" } },
      ]);
      if (pe.length > 0) setEdges(pe);
    });
  }, [id, setNodes, setEdges]);

  const onConnect = useCallback((p: Connection) => setEdges((eds) => addEdge({ ...p, animated: true }, eds)), [setEdges]);

  const addNode = useCallback((type: WorkflowNodeType) => {
    const nid = `${type}_${Date.now()}`;
    setNodes((nds) => [...nds, { id: nid, type, position: { x: 250 + Math.random() * 150, y: 100 + Math.random() * 200 }, data: { label: type === "agent" ? "New 智能体" : type.charAt(0).toUpperCase() + type.slice(1) } }]);
  }, [setNodes]);

  const onNodeDoubleClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === "start" || node.type === "end") return;
    setEditingNode(node.id);
    setNodeLabel(String(node.data.label || ""));
    setNodeAgentId(String(node.data.agentId || ""));
    setNodePrompt(String(node.data.prompt || ""));
    setNodeMaxIter(String(node.data.maxIterations || "10"));
  }, []);

  const saveNodeEdit = useCallback(() => {
    if (!editingNode) return;
    setNodes((nds) => nds.map((n) => n.id === editingNode ? {
      ...n, data: { ...n.data, label: nodeLabel, agentId: nodeAgentId || undefined, agentName: nodeAgentId ? agents.find((a) => a.id === nodeAgentId)?.name : undefined, prompt: nodePrompt || undefined, maxIterations: nodeMaxIter || undefined },
    } : n));
    setEditingNode(null);
  }, [editingNode, nodeLabel, nodeAgentId, nodePrompt, nodeMaxIter, agents, setNodes]);

  const deleteSelected = useCallback(() => {
    setNodes((nds) => nds.filter((n) => !n.selected));
    setEdges((eds) => eds.filter((e) => !e.selected));
  }, [setNodes, setEdges]);

  const handleSave = useCallback(async () => {
    if (!id) return;
    setSaving(true);
    try {
      await api.updateWorkflow(id, { name: wfName, description: wfDesc, nodes, edges });
    } finally { setSaving(false); }
  }, [id, wfName, wfDesc, nodes, edges]);

  const handleRun = useCallback(async () => {
    if (!id) return;
    setRunning(true);
    try {
      await handleSave();
      const run = await api.runWorkflow(id);
      navigate(`/runs/${run.id}`);
    } finally { setRunning(false); }
  }, [id, handleSave, navigate]);

  const editingNodeData = useMemo(() => editingNode ? nodes.find((n) => n.id === editingNode) : null, [editingNode, nodes]);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="h-12 flex items-center justify-between px-4 border-b border-border shrink-0 bg-bg-secondary">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/workflows")} className="p-1.5 rounded-lg hover:bg-bg-hover text-text-secondary"><ArrowLeft className="w-4 h-4" /></button>
          <input value={wfName} onChange={(e) => setWfName(e.target.value)} className="text-sm font-semibold text-text-primary bg-transparent border-none outline-none" placeholder="工作流名称" />
          <div className="flex items-center gap-1.5 ml-2">
            <div className={cn("w-1.5 h-1.5 rounded-full", wfStatus === "draft" ? "bg-text-muted" : "bg-success animate-pulse-dot")} />
            <span className="text-[10px] text-text-muted capitalize">{wfStatus}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={deleteSelected} className="p-1.5 rounded-lg text-text-muted hover:text-danger hover:bg-danger/10"><Trash2 className="w-3.5 h-3.5" /></button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:text-text-primary border border-border hover:bg-bg-hover disabled:opacity-50">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}<span>保存</span>
          </button>
          <button onClick={handleRun} disabled={running} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success text-white text-xs hover:bg-success/90 disabled:opacity-50">
            {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}<span>运行</span>
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative">
        <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeDoubleClick={onNodeDoubleClick} nodeTypes={nodeTypes} fitView snapToGrid snapGrid={[20, 20]} defaultEdgeOptions={{ animated: true }} deleteKeyCode={null}>
          <Background color="#2a2a3a" gap={20} size={1} />
          <Controls />
          <MiniMap nodeColor={(n) => n.type === "start" ? "#22c55e" : n.type === "end" ? "#ef4444" : n.type === "condition" ? "#f59e0b" : n.type === "parallel" ? "#a855f7" : n.type === "loop" ? "#06b6d4" : n.type === "summary" ? "#10b981" : "#6366f1"} maskColor="rgba(10,10,15,0.8)" />

          <Panel position="top-left" className="!m-3">
            <div className="bg-bg-secondary border border-border rounded-xl p-2 flex flex-col gap-1">
              <div className="text-[10px] text-text-muted px-2 py-1 font-medium uppercase tracking-wider">添加节点</div>
              {palette.map((item) => (
                <button key={item.type} onClick={() => addNode(item.type)} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors">
                  <item.icon className="w-3.5 h-3.5" /><span>{item.label}</span>
                </button>
              ))}
            </div>
          </Panel>

          <Panel position="bottom-left" className="!m-3">
            <div className="text-[10px] text-text-muted">双击编辑节点 · 拖拽连接点连线 · 选中后 Delete 删除</div>
          </Panel>
        </ReactFlow>

        {/* Node Edit Panel */}
        {editingNode && editingNodeData && (
          <div className="absolute top-3 right-3 w-72 bg-bg-secondary border border-border rounded-xl p-4 shadow-xl animate-fade-in z-10">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-text-primary">编辑节点</h3>
              <button onClick={() => setEditingNode(null)} className="text-text-muted hover:text-text-primary"><X className="w-3.5 h-3.5" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] text-text-secondary mb-1 uppercase tracking-wider">标签</label>
                <input value={nodeLabel} onChange={(e) => setNodeLabel(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-bg-tertiary border border-border text-xs text-text-primary focus:outline-none focus:border-accent" />
              </div>
              {editingNodeData.type === "agent" && (
                <div>
                  <label className="block text-[10px] text-text-secondary mb-1 uppercase tracking-wider">智能体</label>
                  <select value={nodeAgentId} onChange={(e) => setNodeAgentId(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-bg-tertiary border border-border text-xs text-text-primary focus:outline-none focus:border-accent">
                    <option value="">选择智能体...</option>
                    {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
              )}
              {editingNodeData.type === "agent" && (
                <div>
                  <label className="block text-[10px] text-text-secondary mb-1 uppercase tracking-wider">提示词</label>
                  <textarea value={nodePrompt} onChange={(e) => setNodePrompt(e.target.value)} rows={3} className="w-full px-2.5 py-1.5 rounded-lg bg-bg-tertiary border border-border text-xs text-text-primary focus:outline-none focus:border-accent resize-none" />
                </div>
              )}
              {editingNodeData.type === "loop" && (
                <div>
                  <label className="block text-[10px] text-text-secondary mb-1 uppercase tracking-wider">最大迭代次数</label>
                  <input value={nodeMaxIter} onChange={(e) => setNodeMaxIter(e.target.value)} type="number" className="w-full px-2.5 py-1.5 rounded-lg bg-bg-tertiary border border-border text-xs text-text-primary focus:outline-none focus:border-accent" />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setEditingNode(null)} className="px-2.5 py-1 rounded-lg text-xs text-text-secondary hover:bg-bg-hover">Cancel</button>
              <button onClick={saveNodeEdit} className="px-3 py-1 rounded-lg bg-accent text-white text-xs hover:bg-accent-hover">应用</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
