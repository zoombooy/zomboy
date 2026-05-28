import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });
  res.json(db.prepare("SELECT * FROM autopilots WHERE workspace_id = ? ORDER BY created_at DESC").all(wsId));
});

router.post("/", (req, res) => {
  const { workspace_id, name, description, agent_id, workflow_id, trigger_kind = "manual", trigger_config = {} } = req.body;
  const id = nanoid();
  db.prepare("INSERT INTO autopilots (id, workspace_id, name, description, agent_id, workflow_id, trigger_kind, trigger_config) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(id, workspace_id, name, description || "", agent_id, workflow_id, trigger_kind, JSON.stringify(trigger_config));
  res.status(201).json(db.prepare("SELECT * FROM autopilots WHERE id = ?").get(id));
});

router.put("/:id", (req, res) => {
  const { name, description, agent_id, workflow_id, trigger_kind, trigger_config, status } = req.body;
  db.prepare(`UPDATE autopilots SET name=COALESCE(?,name), description=COALESCE(?,description), agent_id=COALESCE(?,agent_id),
    workflow_id=COALESCE(?,workflow_id), trigger_kind=COALESCE(?,trigger_kind), trigger_config=COALESCE(?,trigger_config),
    status=COALESCE(?,status), updated_at=datetime('now') WHERE id=?`)
    .run(name, description, agent_id, workflow_id, trigger_kind, trigger_config ? JSON.stringify(trigger_config) : null, status, req.params.id);
  res.json(db.prepare("SELECT * FROM autopilots WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM autopilots WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
