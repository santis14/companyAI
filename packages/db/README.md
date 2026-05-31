# packages/db

Inicialización de Postgres para Company AI.

- **Imagen:** `pgvector/pgvector:pg16` (Postgres 16 + extensión `vector`).
- **Init automático:** `init/*.sql` se monta en `/docker-entrypoint-initdb.d` y se
  ejecuta **solo en el primer arranque** (cuando el volumen de datos está vacío).

| Archivo            | Contenido |
|--------------------|-----------|
| `init/01_schema.sql` | Tablas (auth, clientes, cuentas, facturas, pagos, movimientos, audit_log), índices y vistas (`v_saldo_cliente`, `v_aging_facturas`). |
| `init/02_seed.sql`   | Roles, usuarios demo, 4 clientes y facturas/pagos de ejemplo. |

## Usuarios demo

| Email                    | Password     | Rol      |
|--------------------------|--------------|----------|
| admin@company.local      | admin123     | admin    |
| contador@company.local   | contador123  | contador |
| consulta@company.local   | consulta123  | consulta |

## Re-seed

El init solo corre con el volumen vacío. Para regenerar:

```bash
docker compose down -v   # ⚠ borra el volumen de datos
docker compose up --build db
```
