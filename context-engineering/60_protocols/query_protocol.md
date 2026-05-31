# Protocolo · Consultas vía MCP de Postgres

Toda interacción con la base pasa por el **MCP de Postgres** (`crystaldba/postgres-mcp`).

## Lecturas

- Las **tools curadas** (`mostrar_saldo_cliente`, `listar_facturas`, `aging_deuda`,
  `estado_de_cuenta`) generan SQL acotado y lo ejecutan con `runSql()` (MCP),
  devolviendo datos **estructurados** para Generative UI.
- Para consultas ad-hoc, el agente puede usar las tools crudas del MCP (SELECT).
- Se apoyan en **vistas** (`v_saldo_cliente`, `v_aging_facturas`) para encapsular la
  lógica y reducir errores.

## Escrituras (seguridad)

Orden obligatorio en `registrar_pago`:

1. **Rol:** `puedeEscribir(rol)` (solo `admin` / `contador`).
2. **Validación de negocio:** la factura existe y el monto ≤ saldo.
3. **HITL:** `interrupt(...)` — el usuario confirma desde la UI.
4. **Escritura:** INSERT pago + UPDATE factura + INSERT movimiento (vía MCP).
5. **Auditoría:** fila en `audit_log` (usuario, acción, payload, `thread_id`).

## Reglas anti-inyección / alcance

- Las tools curadas escapan los literales de texto (`q()`); los parámetros vienen de
  un schema Zod (forma controlada).
- Preferir vistas y columnas explícitas; nunca `SELECT *` hacia el LLM.
- El MCP corre en modo `unrestricted` (R/W) por requerimiento; la seguridad real la
  imponen rol + HITL + auditoría a nivel de aplicación.
- A futuro: usuario de DB con permisos mínimos por tipo de operación.

## Contrato de salida de una tool

```json
{ "component": "InvoiceTable", "facturas": [ { "...": "..." } ] }
```
El campo `component` indica al frontend qué componente renderizar (Generative UI).
