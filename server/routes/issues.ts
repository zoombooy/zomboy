import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  const status = req.query.status as string;
  const assigneeType = req.query.assignee_type as string;
  const assigneeId = req.query.assignee_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });

  let sql = "SELECT * FROM issues WHERE workspace_id = ?";
  const params: unknown[] = [wsId];
  if (status) { sql += " AND status = ?"; params.push(status); }
  if (assigneeType) { sql += " AND assignee_type = ?"; params.push(assigneeType); }
  if (assigneeId) { sql += " AND assignee_id = ?"; params.push(assigneeId); }
  sql += " ORDER BY position ASC, created_at DESC";
  res.json(db.prepare(sql).all(...params));
});

router.get("/:id", (req, res) => {
  const issue = db.prepare("SELECT * FROM issues WHERE id = ?").get(req.params.id);
  if (!issue) return res.status(404).json({ error: "Issue not found" });
  const comments = db.prepare("SELECT * FROM comments WHERE issue_id = ? ORDER BY created_at ASC").all(req.params.id);
  const labels = db.prepare("SELECT l.* FROM labels l JOIN issue_labels il ON l.id = il.label_id WHERE il.issue_id = ?").all(req.params.id);
  res.json({ ...(issue as object), comments, labels });
});

router.post("/", (req, res) => {
  const { workspace_id, title, description = "", status = "backlog", priority = "none", assignee_type, assignee_id, parent_issue_id, creator_id } = req.body;
  if (!workspace_id || !title || !creator_id) return res.status(400).json({ error: "workspace_id, title, creator_id required" });
  const id = nanoid();
  const maxPos = db.prepare("SELECT MAX(position) as max FROM issues WHERE workspace_id = ?").get(workspace_id) as { max: number | null };
  db.prepare(`INSERT INTO issues (id, workspace_id, title, description, status, priority, assignee_type, assignee_id, creator_type, creator_id, parent_issue_id, position)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'member', ?, ?, ?)`)
    .run(id, workspace_id, title, description, status, priority, assignee_type, assignee_id, creator_id, parent_issue_id, (maxPos.max || 0) + 1000);
  res.status(201).json(db.prepare("SELECT * FROM issues WHERE id = ?").get(id));
});

router.put("/:id", (req, res) => {
  const { title, description, status, priority, assignee_type, assignee_id, position, due_date } = req.body;
  db.prepare(`UPDATE issues SET
    title=COALESCE(?,title), description=COALESCE(?,description), status=COALESCE(?,status),
    priority=COALESCE(?,priority), assignee_type=COALESCE(?,assignee_type), assignee_id=COALESCE(?,assignee_id),
    position=COALESCE(?,position), due_date=COALESCE(?,due_date), updated_at=datetime('now') WHERE id=?`)
    .run(title, description, status, priority, assignee_type, assignee_id, position, due_date, req.params.id);

  // Log status change
  if (status) {
    db.prepare("INSERT INTO activity_log (id, workspace_id, issue_id, actor_type, actor_id, action, details) VALUES (?, (SELECT workspace_id FROM issues WHERE id=?), ?, 'system', 'system', 'status_change', ?)")
      .run(nanoid(), req.params.id, req.params.id, JSON.stringify({ new_status: status }));
  }
  res.json(db.prepare("SELECT * FROM issues WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM issues WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Comments
router.post("/:id/comments", (req, res) => {
  const { author_type = "member", author_id, content, type = "comment" } = req.body;
  const cid = nanoid();
  db.prepare("INSERT INTO comments (id, issue_id, author_type, author_id, content, type) VALUES (?, ?, ?, ?, ?, ?)")
    .run(cid, req.params.id, author_type, author_id, content, type);
  res.status(201).json(db.prepare("SELECT * FROM comments WHERE id = ?").get(cid));
});

// Labels on issue
router.post("/:id/labels", (req, res) => {
  const { label_id } = req.body;
  db.prepare("INSERT OR IGNORE INTO issue_labels (issue_id, label_id) VALUES (?, ?)").run(req.params.id, label_id);
  res.json({ success: true });
});

router.delete("/:id/labels/:labelId", (req, res) => {
  db.prepare("DELETE FROM issue_labels WHERE issue_id = ? AND label_id = ?").run(req.params.id, req.params.labelId);
  res.json({ success: true });
});

export default router;
