import { useState, useEffect, useRef } from "react";
import { Plus, MessageSquare, Send, Bot, User, Trash2 } from "lucide-react";
import { useStore } from "../lib/store";
import { api } from "../lib/api";
import type { ChatSession, ChatMessage } from "../lib/types";

export default function ChatPage() {
  const workspace = useStore((s) => s.workspace);
  const agents = useStore((s) => s.agents);
  const chatSessions = useStore((s) => s.chatSessions);
  const loadChatSessions = useStore((s) => s.loadChatSessions);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const createSession = async () => {
    if (!workspace) return;
    const session = await api.createChatSession({ workspace_id: workspace.id });
    loadChatSessions();
    selectSession(session);
  };

  const selectSession = async (session: ChatSession) => {
    const full = await api.getChatSession(session.id);
    setActiveSession(full);
    setMessages(full.messages || []);
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeSession || sending) return;
    setSending(true);
    const msg = await api.sendChatMessage(activeSession.id, { role: "user", content: input.trim() });
    setMessages((prev) => [...prev, msg]);
    setInput("");
    // Simulate assistant response
    setTimeout(async () => {
      const reply = await api.sendChatMessage(activeSession.id, { role: "assistant", content: `收到: "${msg.content}". 这是模拟回复。连接真实的智能体运行时以获取实际响应。` });
      setMessages((prev) => [...prev, reply]);
      setSending(false);
    }, 1000);
  };

  const deleteSession = async (id: string) => {
    await api.deleteChatSession(id);
    if (activeSession?.id === id) { setActiveSession(null); setMessages([]); }
    loadChatSessions();
  };

  return (
    <div className="h-full flex">
      {/* Session list */}
      <div className="w-64 border-r border-border flex flex-col shrink-0">
        <div className="h-12 flex items-center justify-between px-3 border-b border-border">
          <span className="text-xs font-semibold text-text-primary">聊天</span>
          <button onClick={createSession} className="p-1 rounded hover:bg-bg-hover text-text-muted"><Plus className="w-4 h-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chatSessions.map((s) => (
            <div key={s.id} onClick={() => selectSession(s)} className={`flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-bg-hover ${activeSession?.id === s.id ? "bg-bg-hover" : ""}`}>
              <div className="flex items-center gap-2 min-w-0">
                <MessageSquare className="w-3.5 h-3.5 text-text-muted shrink-0" />
                <span className="text-xs text-text-primary truncate">{s.title}</span>
              </div>
              <button onClick={(e) => { e.stopPropagation(); deleteSession(s.id); }} className="p-0.5 rounded text-text-muted hover:text-danger opacity-0 group-hover:opacity-100">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        {activeSession ? (
          <>
            <div className="h-12 flex items-center px-4 border-b border-border shrink-0">
              <span className="text-sm font-medium text-text-primary">{activeSession.title}</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m) => (
                <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.role !== "user" && <div className="w-7 h-7 rounded-lg bg-accent/15 flex items-center justify-center shrink-0"><Bot className="w-3.5 h-3.5 text-accent" /></div>}
                  <div className={`max-w-[70%] px-3 py-2 rounded-xl text-xs ${m.role === "user" ? "bg-accent text-white" : "bg-bg-secondary border border-border text-text-primary"}`}>
                    {m.content}
                  </div>
                  {m.role === "user" && <div className="w-7 h-7 rounded-lg bg-bg-tertiary flex items-center justify-center shrink-0"><User className="w-3.5 h-3.5 text-text-secondary" /></div>}
                </div>
              ))}
              {sending && (
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-lg bg-accent/15 flex items-center justify-center"><Bot className="w-3.5 h-3.5 text-accent" /></div>
                  <div className="px-3 py-2 rounded-xl bg-bg-secondary border border-border text-xs text-text-muted">思考中...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-border">
              <div className="flex gap-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()} placeholder="输入消息..." className="flex-1 px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" />
                <button onClick={sendMessage} disabled={!input.trim() || sending} className="px-3 py-2 rounded-lg bg-accent text-white hover:bg-accent-hover disabled:opacity-40"><Send className="w-4 h-4" /></button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-text-muted">
            <div className="text-center"><MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-40" /><p className="text-sm">选择或创建一个对话</p></div>
          </div>
        )}
      </div>
    </div>
  );
}
