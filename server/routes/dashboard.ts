import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });

  const agentCount = (db.prepare("SELECT COUNT(*) as c FROM agents WHERE workspace_id = ?").get(wsId) as { c: number }).c;
  const issueCount = (db.prepare("SELECT COUNT(*) as c FROM issues WHERE workspace_id = ?").get(wsId) as { c: number }).c;
  const workflowCount = (db.prepare("SELECT COUNT(*) as c FROM workflows WHERE workspace_id = ?").get(wsId) as { c: number }).c;
  const runCount = (db.prepare("SELECT COUNT(*) as c FROM workflow_runs r JOIN workflows w ON r.workflow_id=w.id WHERE w.workspace_id=?").get(wsId) as { c: number }).c;

  const issuesByStatus = db.prepare("SELECT status, COUNT(*) as count FROM issues WHERE workspace_id = ? GROUP BY status").all(wsId);
  const issuesByPriority = db.prepare("SELECT priority, COUNT(*) as count FROM issues WHERE workspace_id = ? GROUP BY priority").all(wsId);
  const recentActivity = db.prepare("SELECT * FROM activity_log WHERE workspace_id = ? ORDER BY created_at DESC LIMIT 20").all(wsId);
  const agentStatuses = db.prepare("SELECT status, COUNT(*) as count FROM agents WHERE workspace_id = ? GROUP BY status").all(wsId);

  res.json({ agentCount, issueCount, workflowCount, runCount, issuesByStatus, issuesByPriority, recentActivity, agentStatuses });
});

export default router;
