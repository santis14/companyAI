import type { BaseMessage } from "@langchain/core/messages";

/** Forma serializable de un mensaje para el frontend (assistant-ui). */
export interface WireMessage {
  id?: string;
  role: "user" | "assistant" | "tool" | "system";
  content: string;
  // tool calls emitidos por el asistente (disparan Generative UI)
  tool_calls?: { id?: string; name: string; args: unknown }[];
  // resultado de una tool (mensaje role=tool)
  tool_name?: string;
  tool_call_id?: string;
}

function asText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((c) => (typeof c === "string" ? c : c?.text ?? ""))
      .join("");
  }
  return content == null ? "" : String(content);
}

const ROLE: Record<string, WireMessage["role"]> = {
  human: "user",
  ai: "assistant",
  tool: "tool",
  system: "system",
};

/** Convierte mensajes de LangChain al formato de cable, omitiendo system internos. */
export function serializeMessages(messages: BaseMessage[]): WireMessage[] {
  const out: WireMessage[] = [];
  for (const m of messages) {
    const type = m.getType();
    const role = ROLE[type] ?? "assistant";
    if (role === "system") continue; // los system internos no se muestran

    const wire: WireMessage = {
      id: (m as { id?: string }).id,
      role,
      content: asText(m.content),
    };

    // tool_calls del asistente
    const toolCalls = (m as { tool_calls?: { id?: string; name: string; args: unknown }[] }).tool_calls;
    if (toolCalls?.length) {
      wire.tool_calls = toolCalls.map((tc) => ({ id: tc.id, name: tc.name, args: tc.args }));
    }
    // mensaje de tool (resultado)
    if (role === "tool") {
      wire.tool_name = (m as { name?: string }).name;
      wire.tool_call_id = (m as { tool_call_id?: string }).tool_call_id;
    }
    out.push(wire);
  }
  return out;
}
