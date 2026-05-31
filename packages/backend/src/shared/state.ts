import { Annotation, messagesStateReducer } from "@langchain/langgraph";
import type { BaseMessage } from "@langchain/core/messages";
import type { AuthUser } from "./types.js";

/**
 * Estado compartido del grafo (organs → cells de context engineering).
 * - messages: historial de la conversación (reducer estándar de LangGraph).
 * - user: identidad/rol inyectada por el servidor desde el JWT.
 * - module: módulo activo decidido por el supervisor (ej. "cuentas-corrientes").
 * - scope: foco actual (cliente/cuenta) para acotar el contexto por turno.
 */
export const GraphState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: messagesStateReducer,
    default: () => [],
  }),
  user: Annotation<AuthUser | null>({
    reducer: (_prev, next) => next,
    default: () => null,
  }),
  module: Annotation<string | null>({
    reducer: (_prev, next) => next,
    default: () => null,
  }),
  scope: Annotation<Record<string, unknown>>({
    reducer: (prev, next) => ({ ...prev, ...next }),
    default: () => ({}),
  }),
});

export type GraphStateType = typeof GraphState.State;
