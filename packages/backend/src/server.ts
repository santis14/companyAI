import express from "express";
import cors from "cors";
import { config } from "./shared/config.js";
import { initObservability } from "./observability/langsmith.js";
import { authRouter } from "./auth/routes.js";
import { chatRouter } from "./chat/routes.js";
import { getSupervisor } from "./agents/index.js";
import { closeMcp } from "./mcp/client.js";
import { pool } from "./shared/db.js";

async function main() {
  initObservability();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => res.json({ ok: true, service: "company-ai-backend" }));
  app.use("/auth", authRouter);
  app.use("/api/chat", chatRouter);

  // Pre-compilar el grafo al arranque (calienta MCP + checkpointer).
  getSupervisor()
    .then(() => console.log("[graph] supervisor compilado y listo"))
    .catch((e) => console.error("[graph] error al compilar:", e.message));

  const server = app.listen(config.port, () => {
    console.log(`[server] escuchando en http://localhost:${config.port}`);
  });

  // Apagado limpio
  const shutdown = async () => {
    console.log("\n[server] apagando…");
    server.close();
    await closeMcp().catch(() => {});
    await pool.end().catch(() => {});
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((e) => {
  console.error("Fallo al iniciar el backend:", e);
  process.exit(1);
});
