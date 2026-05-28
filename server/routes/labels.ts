import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });
  res.json(db.prepare("SELECT * FROM labels WHERE workspace_id = ?").all(wsId));
});

router.post("/", (req, res) => {
  const { workspace_id, name, color = "#6366f1" } = req.body;
  const id = nanoid();
  db.prepare("INSERT INTO labels (id, workspace_id, name, color) VALUES (?, ?, ?, ?)").run(id, workspace_id, name, color);
  res.status(201).json(db.prepare("SELECT * FROM labels WHERE id = ?").get(id));
});

router.put("/:id", (req, res) => {
  const { name, color } = req.body;
  db.prepare("UPDATE labels SET name=COALESCE(?,name), color=COALESCE(?,color) WHERE id=?").run(name, color, req.params.id);
  res.json(db.prepare("SELECT * FROM labels WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM labels WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
