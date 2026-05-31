---
name: company-ai-architecture
description: >
  Mapa de arquitectura y convenciones del asistente Company AI (cuentas
  corrientes). Usar SIEMPRE al empezar a trabajar en este repo, antes de
  modificar el backend (LangGraph/Gemini), el frontend (assistant-ui/shadcn),
  el MCP de Postgres o la base de datos, para ubicar archivos y respetar el
  patrón modular. Cubre el flujo de un turno end-to-end y dónde vive cada cosa.
---

# Company AI · Arquitectura y convenciones

Asistente de IA **modular**. v1: **cuentas corrientes** (clientes, facturas,
pagos, saldos, aging). Se suman módulos sin tocar el núcleo.

## Stack (qué tecnología y dónde)

| Capa | Tecnología | Carpeta |
|------|-----------|---------|
| Razonamiento | LangGraph.js + Gemini | `packages/backend/src/agents/`, `shared/llm.ts` |
| Datos | Postgres+pgvector vía **MCP** R/W | `packages/db/`, `backend/src/mcp/client.ts` |
| Observabilidad | LangSmith (por env) | `backend/src/observability/` |
| UI | React+Vite+shadcn + assistant-ui | `packages/frontend/src/` |
| Auth | JWT propio + roles | `backend/src/auth/` |
| Infra | Docker compose | `docker-compose.yml` |

## Flujo de un turno (end-to-end)

1. Navegador → `POST /api/chat/stream` (SSE) con JWT + `thread_id` + mensaje
   ([chat/routes.ts](../../../packages/backend/src/chat/routes.ts)).
2. Middleware valida JWT, inyecta `user`/rol al estado del grafo.
3. **Supervisor** rutea al módulo por keywords
   ([agents/supervisor.ts](../../../packages/backend/src/agents/supervisor.ts)).
4. Subgrafo del módulo (agente ReAct + Gemini) invoca tools:
   curadas (estructuradas → Generative UI) o del MCP (SELECT ad-hoc).
5. Respuesta por SSE → el frontend mapea cada tool a un componente
   ([components/generative/](../../../packages/frontend/src/components/generative/)).
6. Escrituras (`registrar_pago`) → `interrupt()` (HITL) → confirmación en UI →
   escritura por MCP + fila en `audit_log`.
7. Estado del thread persiste en Postgres (`PostgresSaver`).

## Reglas de oro (NO romper)

- **Fuente de verdad de prompts:** `context-engineering/70_agents/*.md`; el
  backend los refleja en `agents/**/prompts.ts`. Cambiá ambos juntos.
- **Escrituras a DB:** SIEMPRE HITL + chequeo de rol + `audit_log`. Ver skill
  `safe-db-writes`.
- **Agregar módulo:** implementar `ModuleDef` y registrarlo en
  `modules/registry.ts`. NO modificar el supervisor. Ver skill `add-langgraph-module`.
- **Datos del agente:** van por el MCP de Postgres. Ver skill `mcp-postgres-queries`.

## Skills relacionadas (progressive disclosure)

- `add-langgraph-module` — sumar un dominio nuevo
- `generative-ui-tool` — tool que renderiza un componente
- `safe-db-writes` — tools de escritura seguras
- `mcp-postgres-queries` — lecturas vía MCP
- `context-window-curation` — token economy y memoria
- `langsmith-evaluation` — medir y mejorar calidad

## Referencias

- Arquitectura detallada: `context-engineering/00_foundations/02_architecture.md`
- North star / alcance: `context-engineering/00_foundations/01_project_north_star.md`
- Convenciones del repo: `CLAUDE.md`
