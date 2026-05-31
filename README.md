# Company AI

Asistente de IA **modular** para la gestión de **cuentas corrientes** de la empresa
(clientes, facturas, pagos, saldos, antigüedad de deuda), pensado para crecer con
nuevos módulos sin reescribir el núcleo.

- **Razonamiento:** LangGraph.js + Google **Gemini**
- **Datos:** Postgres (+pgvector) vía **MCP** (`crystaldba/postgres-mcp`, lectura/escritura)
- **Observabilidad:** **LangSmith**
- **UI:** dashboard React + **shadcn/ui** con **Generative UI** + chat lateral **assistant-ui**
- **Auth:** JWT propio con roles en Postgres
- **Infra:** todo en **Docker** (`docker-compose`)

## Arquitectura

```
Frontend (Vite+shadcn+assistant-ui)
   │  HTTP/SSE (langgraph-sdk + JWT)
   ▼
Backend (Node + LangGraph + Gemini + Auth)
   │  MCP (SSE/HTTP)            │ checkpointer
   ▼                           ▼
postgres-mcp  ───SQL───►  Postgres (+pgvector)
```

El **supervisor** enruta cada consulta al módulo adecuado. Cada módulo aporta su
subgrafo, sus *tools* (lectura → Generative UI; escritura → HITL) y sus componentes
React.

## Puesta en marcha

```bash
cp .env.example .env
# completar: GOOGLE_API_KEY, LANGCHAIN_API_KEY, JWT_SECRET
docker compose up --build
```

| Servicio       | URL                        |
|----------------|----------------------------|
| Frontend       | http://localhost:5173      |
| Backend (API)  | http://localhost:2024      |
| Postgres       | localhost:5432             |
| postgres-mcp   | interno (red docker)       |

Usuario de prueba (seed): `admin@company.local` / `admin123` (rol `admin`).

## Estructura

```
packages/
  backend/    LangGraph, tools, MCP, auth, server
  frontend/   dashboard + chat (assistant-ui) + generative UI
  db/         schema + seed
context-engineering/   prompts, schemas, protocolos, specs de agentes
```

## Documentación

La ingeniería de contexto (prompts, esquemas, protocolos y métricas) vive en
[`context-engineering/`](context-engineering/), siguiendo los principios de
[davidkimai/Context-Engineering](https://github.com/davidkimai/Context-Engineering).
Ver [context-engineering/10_guides/getting_started.md](context-engineering/10_guides/getting_started.md).
