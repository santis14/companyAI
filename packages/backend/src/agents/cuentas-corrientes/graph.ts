import { createReactAgent } from "@langchain/langgraph/prebuilt";
import type { StructuredToolInterface } from "@langchain/core/tools";
import { makeLLM } from "../../shared/llm.js";
import { getPostgresMcpTools } from "../../mcp/client.js";
import { cuentasCorrientesTools } from "./tools.js";
import { CUENTAS_CORRIENTES_SYSTEM } from "./prompts.js";

/**
 * Subgrafo del módulo Cuentas Corrientes: un agente ReAct con
 *  - tools curadas (Generative UI + escritura HITL), y
 *  - tools del MCP de Postgres para consultas ad-hoc (SELECT).
 *
 * Se compila SIN checkpointer: la persistencia la aplica el grafo supervisor
 * de nivel superior (un solo checkpointer para todo el árbol).
 */
export async function buildCuentasCorrientesAgent() {
  const mcpTools = await getPostgresMcpTools().catch((e) => {
    console.warn("[cuentas-corrientes] MCP no disponible aún:", e.message);
    return [] as StructuredToolInterface[];
  });

  return createReactAgent({
    llm: makeLLM({ temperature: 0 }),
    tools: [...cuentasCorrientesTools, ...mcpTools],
    prompt: CUENTAS_CORRIENTES_SYSTEM,
  });
}
