import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import workspacesRouter from "./routes/workspaces.js";
import agentsRouter from "./routes/agents.js";
import issuesRouter from "./routes/issues.js";
import workflowsRouter from "./routes/workflows.js";
import runsRouter from "./routes/runs.js";
import squadsRouter from "./routes/squads.js";
import autopilotsRouter from "./routes/autopilots.js";
import chatRouter from "./routes/chat.js";
import inboxRouter from "./routes/inbox.js";
import dashboardRouter from "./routes/dashboard.js";
import labelsRouter from "./routes/labels.js";
import skillsRouter from "./routes/skills.js";
import projectsRouter from "./routes/projects.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3456;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// API routes
app.use("/api/workspaces", workspacesRouter);
app.use("/api/agents", agentsRouter);
app.use("/api/issues", issuesRouter);
app.use("/api/workflows", workflowsRouter);
app.use("/api/runs", runsRouter);
app.use("/api/squads", squadsRouter);
app.use("/api/autopilots", autopilotsRouter);
app.use("/api/chat", chatRouter);
app.use("/api/inbox", inboxRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/labels", labelsRouter);
app.use("/api/skills", skillsRouter);
app.use("/api/projects", projectsRouter);

// Serve static files in production
if (process.env.NODE_ENV === "production") {
  const clientDist = path.join(__dirname, "..", "dist", "client");
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

app.listen(PORT, () => {
  console.log(`AgentFlow server running on http://localhost:${PORT}`);
});

export default app;
