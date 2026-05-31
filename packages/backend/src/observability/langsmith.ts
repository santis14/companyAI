import { config } from "../shared/config.js";

/**
 * LangSmith se activa por variables de entorno que la librería de LangChain lee
 * automáticamente (LANGCHAIN_TRACING_V2, LANGCHAIN_API_KEY, LANGCHAIN_PROJECT).
 * Esta función solo deja traza en el log de arranque del estado de tracing.
 */
export function initObservability(): void {
  if (config.langsmith.tracing) {
    console.log(
      `[langsmith] tracing ACTIVADO · proyecto="${config.langsmith.project}"`,
    );
  } else {
    console.log("[langsmith] tracing desactivado (LANGCHAIN_TRACING_V2=false)");
  }
}
