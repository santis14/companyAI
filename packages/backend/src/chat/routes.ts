import { Router, type Response } from "express";
import { HumanMessage } from "@langchain/core/messages";
import { Command } from "@langchain/langgraph";
import { getSupervisor } from "../agents/index.js";
import { requireAuth, type AuthedRequest } from "../auth/middleware.js";
import { serializeMessages } from "./serialize.js";

export const chatRouter = Router();

/** Envía un evento SSE. */
function sse(res: Response, data: unknown) {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

/**
 * POST /api/chat/stream  (SSE)
 * Body: { thread_id: string, message?: string, resume?: any }
 *  - message  → nuevo turno del usuario
 *  - resume   → respuesta a un interrupt (HITL), ej. { approved: true }
 *
 * Emite eventos:
 *  { type: "messages", messages: WireMessage[] }   (estado acumulado)
 *  { type: "interrupt", value: any }               (requiere confirmación)
 *  { type: "done" } | { type: "error", error }
 */
chatRouter.post("/stream", requireAuth, async (req: AuthedRequest, res) => {
  const { thread_id, message, resume } = req.body ?? {};
  if (!thread_id || (!message && resume === undefined)) {
    res.status(400).json({ error: "Se requiere thread_id y (message o resume)." });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  try {
    const graph = await getSupervisor();
    const runConfig = {
      configurable: { thread_id, user: req.user },
    };

    const input =
      resume !== undefined
        ? new Command({ resume })
        : { messages: [new HumanMessage(message)], user: req.user };

    // streamMode "values" → estado completo tras cada paso del grafo
    const stream = await graph.stream(input, { ...runConfig, streamMode: "values" });
    for await (const chunk of stream) {
      if (chunk?.messages) {
        sse(res, { type: "messages", messages: serializeMessages(chunk.messages) });
      }
    }

    // ¿Quedó pausado en un interrupt (HITL)?
    const snapshot = await graph.getState(runConfig);
    const interrupts = snapshot.tasks?.flatMap((t) => t.interrupts ?? []) ?? [];
    if (interrupts.length > 0) {
      sse(res, { type: "interrupt", value: interrupts[0].value });
    }

    sse(res, { type: "done" });
  } catch (err) {
    console.error("[chat] error:", err);
    sse(res, { type: "error", error: (err as Error).message });
  } finally {
    res.end();
  }
});
