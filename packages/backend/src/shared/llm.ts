import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { config } from "./config.js";

/**
 * Factory del modelo Gemini para los agentes.
 * Centralizado para poder cambiar modelo/parámetros desde un solo lugar.
 */
export function makeLLM(opts?: { temperature?: number }) {
  return new ChatGoogleGenerativeAI({
    apiKey: config.gemini.apiKey,
    model: config.gemini.model,
    temperature: opts?.temperature ?? 0,
    maxRetries: 2,
  });
}
