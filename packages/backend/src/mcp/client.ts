import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import type { StructuredToolInterface } from "@langchain/core/tools";
import { config } from "../shared/config.js";

/**
 * Cliente MCP hacia el servidor de Postgres (crystaldba/postgres-mcp).
 * Carga las tools del MCP (listar esquema, ejecutar SQL, etc.) como tools de
 * LangChain que el agente puede invocar.
 *
 * Se inicializa una sola vez (singleton) y se reutiliza en cada request.
 */
let clientSingleton: MultiServerMCPClient | null = null;
let toolsCache: StructuredToolInterface[] | null = null;

function getClient(): MultiServerMCPClient {
  if (!clientSingleton) {
    clientSingleton = new MultiServerMCPClient({
      // Prefijo en el nombre de las tools: "postgres__<tool>"
      prefixToolNameWithServerName: true,
      mcpServers: {
        postgres: {
          // transport SSE/HTTP expuesto por el contenedor postgres-mcp
          url: config.mcp.postgresUrl,
        },
      },
    });
  }
  return clientSingleton;
}

/** Devuelve (y cachea) las tools MCP de Postgres. */
export async function getPostgresMcpTools(): Promise<StructuredToolInterface[]> {
  if (toolsCache) return toolsCache;
  const tools = await getClient().getTools();
  toolsCache = tools;
  console.log(
    `[mcp] cargadas ${tools.length} tools de Postgres MCP: ${tools
      .map((t) => t.name)
      .join(", ")}`,
  );
  return tools;
}

/**
 * Ejecuta SQL **a través del MCP de Postgres** y devuelve las filas como objetos.
 *
 * Resuelve dinámicamente la tool de ejecución del MCP (los servidores exponen
 * nombres distintos: `execute_sql`, `query`, `sql`, …). Si tu servidor MCP usa
 * otro nombre o parámetro, ajustá `pickSqlTool` / `paramName` aquí.
 */
export async function runSql<T = Record<string, unknown>>(
  sql: string,
): Promise<T[]> {
  const tools = await getPostgresMcpTools();
  const sqlTool = tools.find((t) => /execute_sql|^postgres__query$|run_sql|\bsql\b/i.test(t.name));
  if (!sqlTool) {
    throw new Error(
      `No se encontró una tool SQL en el MCP. Disponibles: ${tools.map((t) => t.name).join(", ")}`,
    );
  }
  // crystaldba/postgres-mcp acepta { sql }. Algunos usan { query }.
  const args: Record<string, string> = { sql };
  const raw = await sqlTool.invoke(args).catch(async () => sqlTool.invoke({ query: sql }));
  return parseMcpRows<T>(raw);
}

/** Normaliza la salida del MCP (texto o JSON) a un arreglo de filas. */
function parseMcpRows<T>(raw: unknown): T[] {
  let text = typeof raw === "string" ? raw : JSON.stringify(raw);
  // Las tools MCP suelen devolver content como [{ type:'text', text:'...' }]
  if (Array.isArray(raw) && raw[0]?.text) text = raw[0].text;
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed as T[];
    if (parsed?.rows) return parsed.rows as T[];
    return [parsed as T];
  } catch {
    return [];
  }
}

/** Cierra las conexiones MCP (apagado limpio). */
export async function closeMcp(): Promise<void> {
  if (clientSingleton) {
    await clientSingleton.close();
    clientSingleton = null;
    toolsCache = null;
  }
}
