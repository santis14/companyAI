import { StateGraph, START, END, Command } from "@langchain/langgraph";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { SystemMessage, type BaseMessage } from "@langchain/core/messages";
import { GraphState, type GraphStateType } from "../shared/state.js";
import { modules, routeByKeywords } from "../modules/registry.js";
import { config } from "../shared/config.js";

/** Texto del último turno del usuario, para el ruteo. */
function lastUserText(messages: BaseMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.getType() === "human") {
      return typeof m.content === "string" ? m.content : JSON.stringify(m.content);
    }
  }
  return "";
}

/**
 * Construye el grafo supervisor:
 *   START → router → [subgrafo del módulo] → END
 *
 * El router decide el módulo (por keywords; extensible a LLM) e inyecta el
 * contexto del usuario. Cada módulo se agrega como NODO subgrafo, de modo que
 * los `interrupt()` (HITL) de sus tools se propagan al checkpointer superior.
 */
export async function buildSupervisor() {
  const moduleNames = modules.map((m) => m.name);

  // Compilar cada subgrafo de módulo una vez.
  const compiled = await Promise.all(modules.map((m) => m.build()));

  const router = async (state: GraphStateType): Promise<Command> => {
    const target = routeByKeywords(lastUserText(state.messages));
    const u = state.user;
    const roleMsg = u
      ? new SystemMessage(
          `Contexto del usuario actual → email: ${u.email}, rol: ${u.rol}. ` +
            `Respetá los permisos del rol para operaciones de escritura.`,
        )
      : new SystemMessage("Usuario no autenticado: solo operaciones de lectura.");
    return new Command({
      goto: target,
      update: { module: target, messages: [roleMsg] },
    });
  };

  const builder = new StateGraph(GraphState)
    .addNode("router", router, { ends: moduleNames })
    .addEdge(START, "router");

  modules.forEach((m, i) => {
    // El subgrafo comparte el canal `messages` con el estado superior.
    // Los nombres de módulo son dinámicos, por eso casteamos para el grafo tipado.
    const name = m.name as "router";
    builder.addNode(name, compiled[i]);
    builder.addEdge(name, END);
  });

  // Checkpointer en Postgres (persistencia de threads / memoria de conversación).
  const checkpointer = PostgresSaver.fromConnString(config.databaseUrl);
  await checkpointer.setup();

  return builder.compile({ checkpointer });
}

export type Supervisor = Awaited<ReturnType<typeof buildSupervisor>>;
