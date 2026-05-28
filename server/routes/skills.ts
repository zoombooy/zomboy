import { Router } from "express";
import db from "../db.js";
import { nanoid } from "nanoid";

const router = Router();

router.get("/", (req, res) => {
  const wsId = req.query.workspace_id as string;
  if (!wsId) return res.status(400).json({ error: "workspace_id required" });
  res.json(db.prepare("SELECT * FROM skills WHERE workspace_id = ?").all(wsId));
});

router.post("/", (req, res) => {
  const { workspace_id, name, description = "", content = "" } = req.body;
  const id = nanoid();
  db.prepare("INSERT INTO skills (id, workspace_id, name, description, content) VALUES (?, ?, ?, ?, ?)").run(id, workspace_id, name, description, content);
  res.status(201).json(db.prepare("SELECT * FROM skills WHERE id = ?").get(id));
});

router.put("/:id", (req, res) => {
  const { name, description, content } = req.body;
  db.prepare("UPDATE skills SET name=COALESCE(?,name), description=COALESCE(?,description), content=COALESCE(?,content) WHERE id=?").run(name, description, content, req.params.id);
  res.json(db.prepare("SELECT * FROM skills WHERE id = ?").get(req.params.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM skills WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
