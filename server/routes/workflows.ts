import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });
  res.json(db.prepare("SELECT * FROM workflows WHERE workspace_id = ? ORDER BY updated_at DESC").all(wsId));
});

router.get("/:id", (req, res) => {
  const wf = db.prepare("SELECT * FROM workflows WHERE id = ?").get(req.params.id);
  if (!wf) return res.status(404).json({ error: "Workflow not found" });
  res.json(wf);
});

router.post("/", (req, res) => {
  const { workspace_id, name, description = "", nodes = [], edges = [], variables = {} } = req.body;
  if (!workspace_id || !name) return res.status(400).json({ error: "workspace_id and name required" });
  const id = nanoid();
  db.prepare("INSERT INTO workflows (id, workspace_id, name, description, nodes, edges, variables) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(id, workspace_id, name, description, JSON.stringify(nodes), JSON.stringify(edges), JSON.stringify(variables));
  res.status(201).json(db.prepare("SELECT * FROM workflows WHERE id = ?").get(id));
});

router.put("/:id", (req, res) => {
  const { name, description, nodes, edges, variables, viewport, status } = req.body;
  db.prepare(`UPDATE workflows SET
    name=COALESCE(?,name), description=COALESCE(?,description), nodes=COALESCE(?,nodes),
    edges=COALESCE(?,edges), variables=COALESCE(?,variables), viewport=COALESCE(?,viewport),
    status=COALESCE(?,status), version=version+1, updated_at=datetime('now') WHERE id=?`)
    .run(name, description, nodes ? JSON.stringify(nodes) : null, edges ? JSON.stringify(edges) : null,
      variables ? JSON.stringify(variables) : null, viewport ? JSON.stringify(viewport) : null, status, req.params.id);
  res.json(db.prepare("SELECT * FROM workflows WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM workflows WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Start a workflow run
router.post("/:id/run", (req, res) => {
  const wf = db.prepare("SELECT * FROM workflows WHERE id = ?").get(req.params.id) as Record<string, unknown> | undefined;
  if (!wf) return res.status(404).json({ error: "Workflow not found" });
  const runId = nanoid();
  db.prepare("INSERT INTO workflow_runs (id, workflow_id, status, input, started_at) VALUES (?, ?, 'running', ?, datetime('now'))")
    .run(runId, wf.id, JSON.stringify(req.body.input || {}));
  db.prepare("UPDATE workflows SET status='active', updated_at=datetime('now') WHERE id=?").run(wf.id);
  res.status(201).json(db.prepare("SELECT * FROM workflow_runs WHERE id = ?").get(runId));
});

// Workflow runs
router.get("/:id/runs", (req, res) => {
  res.json(db.prepare("SELECT * FROM workflow_runs WHERE workflow_id = ? ORDER BY created_at DESC").all(req.params.id));
});

export default router;
