import { loadSystemPrompt } from "../../shared/loadPrompt.js";

/**
 * System prompt del agente de Cuentas Corrientes.
 *
 * ⚠ ÚNICA FUENTE DE VERDAD: context-engineering/70_agents/cuentas_corrientes_agent.md
 * Este módulo NO contiene el texto del prompt: lo lee del .md (bloque ```text).
 * Para cambiar el comportamiento del agente, editá SOLO ese .md.
 */
export const CUENTAS_CORRIENTES_SYSTEM = loadSystemPrompt(
  "context-engineering/70_agents/cuentas_corrientes_agent.md",
);
