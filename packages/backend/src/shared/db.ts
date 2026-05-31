import pg from "pg";
import { config } from "./config.js";

/**
 * Pool de Postgres compartido para operaciones que NO pasan por el MCP:
 * autenticación, escritura en audit_log y lecturas internas del servidor.
 * Las consultas de dominio que hace el agente van por el MCP de Postgres.
 */
export const pool = new pg.Pool({ connectionString: config.databaseUrl });

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const res = await pool.query<T>(text, params);
  return res.rows;
}

/** Registra una operación de escritura en la tabla de auditoría. */
export async function audit(entry: {
  userId?: string | null;
  accion: string;
  entidad?: string;
  entidadId?: string | null;
  payload?: unknown;
  threadId?: string | null;
}): Promise<void> {
  await pool.query(
    `INSERT INTO audit_log (user_id, actor, accion, entidad, entidad_id, payload, thread_id)
     VALUES ($1, 'agent', $2, $3, $4, $5, $6)`,
    [
      entry.userId ?? null,
      entry.accion,
      entry.entidad ?? null,
      entry.entidadId ?? null,
      entry.payload ? JSON.stringify(entry.payload) : null,
      entry.threadId ?? null,
    ],
  );
}
