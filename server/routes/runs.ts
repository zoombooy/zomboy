import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (wsId) {
    res.json(db.prepare(`SELECT r.* FROM workflow_runs r JOIN workflows w ON r.workflow_id = w.id WHERE w.workspace_id = ? ORDER BY r.created_at DESC`).all(wsId));
  } else {
    res.json(db.prepare("SELECT * FROM workflow_runs ORDER BY created_at DESC").all());
  }
});

router.get("/:id", (req, res) => {
  const run = db.prepare("SELECT * FROM workflow_runs WHERE id = ?").get(req.params.id);
  if (!run) return res.status(404).json({ error: "Run not found" });
  res.json(run);
});

router.patch("/:id", (req, res) => {
  const { status, output, node_states, error } = req.body;
  const existing = db.prepare("SELECT * FROM workflow_runs WHERE id = ?").get(req.params.id) as Record<string, unknown> | undefined;
  if (!existing) return res.status(404).json({ error: "Run not found" });
  db.prepare(`UPDATE workflow_runs SET
    status=COALESCE(?,status), output=COALESCE(?,output), node_states=COALESCE(?,node_states),
    error=COALESCE(?,error),
    finished_at=CASE WHEN ? IN ('succeeded','failed','cancelled') THEN datetime('now') ELSE finished_at END
    WHERE id=?`)
    .run(status, output ? JSON.stringify(output) : null, node_states ? JSON.stringify(node_states) : null, error, status, req.params.id);
  if (status === "succeeded" || status === "failed" || status === "cancelled") {
    db.prepare("UPDATE workflows SET status='draft', updated_at=datetime('now') WHERE id=?").run(existing.workflow_id);
  }
  res.json(db.prepare("SELECT * FROM workflow_runs WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM workflow_runs WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
