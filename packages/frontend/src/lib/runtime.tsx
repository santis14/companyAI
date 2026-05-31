import { useCallback, useMemo, useRef, useState } from "react";
import {
  useExternalStoreRuntime,
  type AppendMessage,
  type ThreadMessageLike,
} from "@assistant-ui/react";
import { streamChat, type WireMessage } from "./stream";

/** Convierte los mensajes del backend al formato de assistant-ui, fusionando
 *  los resultados de tools dentro del mensaje del asistente (Generative UI). */
function toThreadMessages(wire: WireMessage[]): ThreadMessageLike[] {
  const resultByCallId = new Map<string, string>();
  for (const m of wire) {
    if (m.role === "tool" && m.tool_call_id) resultByCallId.set(m.tool_call_id, m.content);
  }

  const out: ThreadMessageLike[] = [];
  for (const m of wire) {
    if (m.role === "system" || m.role === "tool") continue;
    if (m.role === "user") {
      out.push({ role: "user", content: [{ type: "text", text: m.content }] });
      continue;
    }
    // assistant
    const content: Array<
      | { type: "text"; text: string }
      | {
          type: "tool-call";
          toolCallId: string;
          toolName: string;
          args: Record<string, unknown>;
          result?: unknown;
        }
    > = [];
    if (m.content?.trim()) content.push({ type: "text", text: m.content });
    for (const tc of m.tool_calls ?? []) {
      const callId = tc.id ?? `${tc.name}-${out.length}`;
      content.push({
        type: "tool-call",
        toolCallId: callId,
        toolName: tc.name,
        args: (tc.args ?? {}) as Record<string, unknown>,
        result: tc.id ? resultByCallId.get(tc.id) : undefined,
      });
    }
    out.push({
      role: "assistant",
      content: (content.length ? content : [{ type: "text", text: "" }]) as ThreadMessageLike["content"],
    });
  }
  return out;
}

export interface PendingInterrupt {
  value: Record<string, unknown>;
}

export function useCompanyRuntime() {
  const [wire, setWire] = useState<WireMessage[]>([]);
  const [running, setRunning] = useState(false);
  const [pending, setPending] = useState<PendingInterrupt | null>(null);
  const threadId = useRef<string>(crypto.randomUUID());

  const run = useCallback(async (body: { message?: string; resume?: unknown }) => {
    setRunning(true);
    setPending(null);
    try {
      for await (const ev of streamChat({ thread_id: threadId.current, ...body })) {
        if (ev.type === "messages") setWire(ev.messages);
        else if (ev.type === "interrupt") setPending({ value: ev.value as Record<string, unknown> });
        else if (ev.type === "error") console.error("[stream]", ev.error);
      }
    } finally {
      setRunning(false);
    }
  }, []);

  const onNew = useCallback(
    async (message: AppendMessage) => {
      const text =
        message.content.find((p): p is { type: "text"; text: string } => p.type === "text")?.text ?? "";
      // optimista: mostrar el mensaje del usuario de inmediato
      setWire((prev) => [...prev, { role: "user", content: text }]);
      await run({ message: text });
    },
    [run],
  );

  /** Responde a un interrupt de HITL (confirmar/cancelar pago). */
  const resolveInterrupt = useCallback(
    (approved: boolean) => run({ resume: { approved } }),
    [run],
  );

  const newThread = useCallback(() => {
    threadId.current = crypto.randomUUID();
    setWire([]);
    setPending(null);
  }, []);

  const messages = useMemo(() => toThreadMessages(wire), [wire]);

  const runtime = useExternalStoreRuntime({
    messages,
    isRunning: running,
    convertMessage: (m: ThreadMessageLike) => m,
    onNew,
  });

  return { runtime, pending, resolveInterrupt, newThread };
}
