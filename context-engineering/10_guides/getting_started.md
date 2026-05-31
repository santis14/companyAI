# Getting Started

## Requisitos

- Docker + Docker Compose
- Una `GOOGLE_API_KEY` (Google AI Studio) para Gemini
- (Opcional) `LANGCHAIN_API_KEY` para tracing en LangSmith

## 1. Variables de entorno

```bash
cp .env.example .env
```

Completá al menos:
- `GOOGLE_API_KEY`
- `JWT_SECRET` (cualquier string largo y aleatorio)
- `LANGCHAIN_API_KEY` + `LANGCHAIN_TRACING_V2=true` (si querés observabilidad)

## 2. Levantar todo

```bash
docker compose up --build
```

Esto inicia: `db` (Postgres+pgvector, con schema+seed) → `postgres-mcp` →
`backend` (LangGraph) → `frontend` (Nginx).

| Servicio  | URL                    |
|-----------|------------------------|
| Frontend  | http://localhost:5173  |
| Backend   | http://localhost:2024/health |

## 3. Ingresar

Usuario demo: **admin@company.local / admin123**

## 4. Probar (Generative UI + HITL)

- "¿Cuál es el saldo de Distribuidora Norte?" → tarjeta de saldo
- "Mostrame las facturas vencidas" → tabla
- "Aging de deuda de Comercial del Sur" → gráfico
- "Registrá un pago de 200000 a la factura A-0001-00000102" → confirmación HITL →
  al confirmar, queda en `audit_log`.

## Desarrollo local (sin Docker para backend/frontend)

```bash
# Solo la base + MCP por Docker
docker compose up db postgres-mcp

# Backend
npm --workspace packages/backend install
npm --workspace packages/backend run dev

# Frontend
npm --workspace packages/frontend install
npm --workspace packages/frontend run dev
```

> Recordá ajustar `DATABASE_URL` y `MCP_POSTGRES_URL` a `localhost` cuando corras
> backend fuera de Docker.
