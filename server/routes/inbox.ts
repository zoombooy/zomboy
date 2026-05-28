import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  const recipientId = req.query.recipient_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });
  let sql = "SELECT * FROM inbox_items WHERE workspace_id = ? AND archived = 0";
  const params: unknown[] = [wsId];
  if (recipientId) { sql += " AND recipient_id = ?"; params.push(recipientId); }
  sql += " ORDER BY created_at DESC";
  res.json(db.prepare(sql).all(...params));
});

router.post("/", (req, res) => {
  const { workspace_id, recipient_type, recipient_id, type, severity = "info", issue_id, title, body = "" } = req.body;
  const id = nanoid();
  db.prepare("INSERT INTO inbox_items (id, workspace_id, recipient_type, recipient_id, type, severity, issue_id, title, body) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(id, workspace_id, recipient_type, recipient_id, type, severity, issue_id, title, body);
  res.status(201).json(db.prepare("SELECT * FROM inbox_items WHERE id = ?").get(id));
});

router.patch("/:id", (req, res) => {
  const { read, archived } = req.body;
  db.prepare("UPDATE inbox_items SET read=COALESCE(?,read), archived=COALESCE(?,archived) WHERE id=?")
    .run(read !== undefined ? (read ? 1 : 0) : null, archived !== undefined ? (archived ? 1 : 0) : null, req.params.id);
  res.json(db.prepare("SELECT * FROM inbox_items WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM inbox_items WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
