import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/", (_req, res) => {
  res.json(db.prepare("SELECT * FROM workspaces ORDER BY created_at DESC").all());
});

router.get("/:id", (req, res) => {
  const ws = db.prepare("SELECT * FROM workspaces WHERE id = ? OR slug = ?").get(req.params.id, req.params.id);
  if (!ws) return res.status(404).json({ error: "Workspace not found" });
  res.json(ws);
});

router.post("/", (req, res) => {
  const { name, slug, description = "" } = req.body;
  if (!name || !slug) return res.status(400).json({ error: "Name and slug required" });
  const id = nanoid();
  db.prepare("INSERT INTO workspaces (id, name, slug, description) VALUES (?, ?, ?, ?)").run(id, name, slug, description);
  res.status(201).json(db.prepare("SELECT * FROM workspaces WHERE id = ?").get(id));
});

router.put("/:id", (req, res) => {
  const { name, description, settings } = req.body;
  db.prepare(`UPDATE workspaces SET name=COALESCE(?,name), description=COALESCE(?,description), settings=COALESCE(?,settings), updated_at=datetime('now') WHERE id=?`)
    .run(name, description, settings ? JSON.stringify(settings) : null, req.params.id);
  res.json(db.prepare("SELECT * FROM workspaces WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM workspaces WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Members
router.get("/:id/members", (req, res) => {
  res.json(db.prepare("SELECT * FROM members WHERE workspace_id = ?").all(req.params.id));
});

router.post("/:id/members", (req, res) => {
  const { name, email, role = "member" } = req.body;
  const mid = nanoid();
  db.prepare("INSERT INTO members (id, workspace_id, name, email, role) VALUES (?, ?, ?, ?, ?)").run(mid, req.params.id, name, email, role);
  res.status(201).json(db.prepare("SELECT * FROM members WHERE id = ?").get(mid));
});

export default router;
