import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });
  const squads = db.prepare("SELECT * FROM squads WHERE workspace_id = ?").all(wsId) as Record<string, unknown>[];
  const enriched = squads.map((s) => {
    const members = db.prepare(`SELECT sm.*, CASE WHEN sm.member_type='agent' THEN a.name ELSE m.name END as name
      FROM squad_members sm LEFT JOIN agents a ON sm.member_type='agent' AND sm.member_id=a.id
      LEFT JOIN members m ON sm.member_type='member' AND sm.member_id=m.id WHERE sm.squad_id=?`).all(s.id);
    return { ...s, members };
  });
  res.json(enriched);
});

router.post("/", (req, res) => {
  const { workspace_id, name, description, leader_agent_id } = req.body;
  const id = nanoid();
  db.prepare("INSERT INTO squads (id, workspace_id, name, description, leader_agent_id) VALUES (?, ?, ?, ?, ?)")
    .run(id, workspace_id, name, description || "", leader_agent_id);
  if (leader_agent_id) {
    db.prepare("INSERT INTO squad_members (id, squad_id, member_type, member_id, role) VALUES (?, ?, 'agent', ?, 'leader')").run(nanoid(), id, leader_agent_id);
  }
  res.status(201).json(db.prepare("SELECT * FROM squads WHERE id = ?").get(id));
});

router.put("/:id", (req, res) => {
  const { name, description, leader_agent_id } = req.body;
  db.prepare(`UPDATE squads SET name=COALESCE(?,name), description=COALESCE(?,description), leader_agent_id=COALESCE(?,leader_agent_id), updated_at=datetime('now') WHERE id=?`)
    .run(name, description, leader_agent_id, req.params.id);
  res.json(db.prepare("SELECT * FROM squads WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM squads WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Squad members
router.post("/:id/members", (req, res) => {
  const { member_type, member_id, role = "member" } = req.body;
  const mid = nanoid();
  db.prepare("INSERT INTO squad_members (id, squad_id, member_type, member_id, role) VALUES (?, ?, ?, ?, ?)")
    .run(mid, req.params.id, member_type, member_id, role);
  res.status(201).json(db.prepare("SELECT * FROM squad_members WHERE id = ?").get(mid));
});

router.delete("/:id/members/:memberId", (req, res) => {
  db.prepare("DELETE FROM squad_members WHERE squad_id = ? AND member_id = ?").run(req.params.id, req.params.memberId);
  res.json({ success: true });
});

export default router;
