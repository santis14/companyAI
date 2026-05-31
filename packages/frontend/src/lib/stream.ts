import { BACKEND_URL } from "./config";
import { getToken } from "./api";

export interface WireMessage {
  id?: string;
  role: "user" | "assistant" | "tool" | "system";
  content: string;
  tool_calls?: { id?: string; name: string; args: unknown }[];
  tool_name?: string;
  tool_call_id?: string;
}

export type StreamEvent =
  | { type: "messages"; messages: WireMessage[] }
  | { type: "interrupt"; value: unknown }
  | { type: "done" }
  | { type: "error"; error: string };

/**
 * Llama a POST /api/chat/stream y emite los eventos SSE del backend.
 * `body` lleva { thread_id, message } o { thread_id, resume }.
 */
export async function* streamChat(body: {
  thread_id: string;
  message?: string;
  resume?: unknown;
}): AsyncGenerator<StreamEvent> {
  const res = await fetch(`${BACKEND_URL}/api/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken() ?? ""}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok || !res.body) {
    yield { type: "error", error: `HTTP ${res.status}` };
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith("data:")) continue;
      try {
        yield JSON.parse(line.slice(5).trim()) as StreamEvent;
      } catch {
        /* ignora fragmentos no-JSON */
      }
    }
  }
}
