import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });
  res.json(db.prepare("SELECT * FROM projects WHERE workspace_id = ? ORDER BY created_at DESC").all(wsId));
});

router.post("/", (req, res) => {
  const { workspace_id, name, description = "" } = req.body;
  const id = nanoid();
  db.prepare("INSERT INTO projects (id, workspace_id, name, description) VALUES (?, ?, ?, ?)").run(id, workspace_id, name, description);
  res.status(201).json(db.prepare("SELECT * FROM projects WHERE id = ?").get(id));
});

router.put("/:id", (req, res) => {
  const { name, description, status } = req.body;
  db.prepare("UPDATE projects SET name=COALESCE(?,name), description=COALESCE(?,description), status=COALESCE(?,status), updated_at=datetime('now') WHERE id=?")
    .run(name, description, status, req.params.id);
  res.json(db.prepare("SELECT * FROM projects WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM projects WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
