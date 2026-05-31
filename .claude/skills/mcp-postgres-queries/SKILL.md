---
name: mcp-postgres-queries
description: >
  Cómo leer datos de la base en Company AI a través del MCP de Postgres
  (crystaldba/postgres-mcp). Usar al escribir o depurar consultas del agente,
  agregar vistas, o ajustar el cliente MCP. Cubre runSql(), el uso de vistas,
  la resolución dinámica de la tool SQL del MCP y las reglas anti-inyección.
---

# Consultas vía MCP de Postgres

Toda lectura de dominio pasa por el MCP. El helper `runSql()` ejecuta SQL por el
MCP y normaliza la salida a filas.

## Cómo consultar

```ts
import { runSql } from "../../mcp/client.js";

const rows = await runSql<{ saldo_pendiente: string }>(
  `SELECT saldo_pendiente FROM v_saldo_cliente WHERE razon_social ILIKE '%${q(cliente)}%'`,
);
```

`runSql` ([mcp/client.ts](../../../packages/backend/src/mcp/client.ts)):
1. Carga las tools del MCP (singleton cacheado).
2. Resuelve la tool SQL por nombre (`execute_sql` | `query` | `run_sql` | `sql`).
3. Invoca con `{ sql }` y, si falla, reintenta con `{ query }`.
4. Parsea el resultado (texto o JSON) a `T[]` con `parseMcpRows`.

> ⚠ Si el servidor MCP expone otro nombre/parámetro, ajustá `pickSqlTool` y los
> args en `runSql`. Verificá los nombres reales con el log de arranque
> `[mcp] cargadas N tools de Postgres MCP: ...`.

## Usá vistas, no SQL crudo repetido

El schema define vistas que encapsulan la lógica
([01_schema.sql](../../../packages/db/init/01_schema.sql)):
- `v_saldo_cliente` — saldo pendiente por cliente/cuenta.
- `v_aging_facturas` — facturas con saldo + bucket de antigüedad.

Para una consulta nueva recurrente → agregá una vista y consultala. Mantiene las
tools simples y reduce errores del LLM.

## Reglas anti-inyección y de eficiencia

1. **Escapá literales de texto** con `q()` antes de interpolar.
2. **Entradas por schema Zod** (forma controlada), no texto libre del LLM.
3. **Columnas explícitas**, nunca `SELECT *` hacia el modelo (token economy +
   estabilidad del contrato de Generative UI).
4. **LIMIT** en listados (ej. `LIMIT 50`) para acotar tokens.
5. El MCP corre en modo `unrestricted` (R/W) por requerimiento; la seguridad real
   la dan rol + HITL + auditoría a nivel app (ver skill `safe-db-writes`).
   A futuro: usuario de DB de permisos mínimos.

## Lecturas ad-hoc

El agente también tiene las tools crudas del MCP para consultas que no cubre una
tool curada. Preferí SIEMPRE tools curadas para respuestas que deban renderizar
componentes (ver skill `generative-ui-tool`).

## Referencias
- `context-engineering/60_protocols/query_protocol.md`
- `docker-compose.yml` (servicio `postgres-mcp`)
