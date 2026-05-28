import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/sessions", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });
  res.json(db.prepare("SELECT * FROM chat_sessions WHERE workspace_id = ? ORDER BY updated_at DESC").all(wsId));
});

router.post("/sessions", (req, res) => {
  const { workspace_id, agent_id, title = "New Chat" } = req.body;
  const id = nanoid();
  db.prepare("INSERT INTO chat_sessions (id, workspace_id, agent_id, title) VALUES (?, ?, ?, ?)").run(id, workspace_id, agent_id, title);
  res.status(201).json(db.prepare("SELECT * FROM chat_sessions WHERE id = ?").get(id));
});

router.get("/sessions/:id", (req, res) => {
  const session = db.prepare("SELECT * FROM chat_sessions WHERE id = ?").get(req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found" });
  const messages = db.prepare("SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC").all(req.params.id);
  res.json({ ...(session as object), messages });
});

router.post("/sessions/:id/messages", (req, res) => {
  const { role, content } = req.body;
  const mid = nanoid();
  db.prepare("INSERT INTO chat_messages (id, session_id, role, content) VALUES (?, ?, ?, ?)").run(mid, req.params.id, role, content);
  db.prepare("UPDATE chat_sessions SET updated_at=datetime('now') WHERE id=?").run(req.params.id);
  res.status(201).json(db.prepare("SELECT * FROM chat_messages WHERE id = ?").get(mid));
});

router.delete("/sessions/:id", (req, res) => {
  db.prepare("DELETE FROM chat_sessions WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
