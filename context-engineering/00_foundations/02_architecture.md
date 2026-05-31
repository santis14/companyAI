# 02 · Arquitectura (atoms → organs)

```
┌─────────────┐   HTTP/SSE    ┌──────────────────┐   MCP (SSE)   ┌──────────────┐
│  Frontend   │ ────────────► │     Backend      │ ────────────► │ postgres-mcp │
│ Vite+shadcn │  +JWT         │  Node+LangGraph  │   adapters    └──────┬───────┘
│ assistant-ui│ ◄──────────── │  +Gemini +Auth   │                      │ SQL
└─────────────┘   SSE stream  └────────┬─────────┘                      ▼
   Generative UI                       │ checkpointer            ┌──────────────┐
   (tool → componente)                 └────────────────────────►│  Postgres    │
                                                                  │  +pgvector   │
                                                                  └──────────────┘
```

## Flujo de un turno

1. El navegador envía `POST /api/chat/stream` con JWT + `thread_id` + mensaje.
2. El backend valida el token e inyecta `user`/rol en el estado del grafo.
3. **Supervisor** (router) elige el módulo (keywords → `cuentas-corrientes`).
4. El **subgrafo del módulo** (agente ReAct con Gemini) decide qué tools usar:
   - tools curadas → consultan por **MCP** y devuelven datos estructurados.
   - tools del MCP → consultas ad-hoc (SELECT).
5. Las respuestas se transmiten por SSE; el frontend mapea cada tool a un componente
   (Generative UI).
6. Si se invoca `registrar_pago`, el grafo se **pausa** (`interrupt`) y el frontend
   muestra el panel de confirmación (HITL). Al confirmar, se escribe por MCP y se
   registra en `audit_log`.
7. El estado del thread persiste en Postgres (`PostgresSaver`).

## Componentes

| Componente | Carpeta | Responsabilidad |
|------------|---------|-----------------|
| Supervisor | `backend/src/agents/supervisor.ts` | ruteo + inyección de contexto de usuario |
| Módulo CC | `backend/src/agents/cuentas-corrientes/` | agente, tools, prompt |
| Registro de módulos | `backend/src/modules/registry.ts` | extensibilidad |
| Cliente MCP | `backend/src/mcp/client.ts` | tools de Postgres + `runSql` |
| Auth | `backend/src/auth/` | JWT, roles, middleware |
| Runtime UI | `frontend/src/lib/runtime.tsx` | external store + SSE + HITL |
| Generative UI | `frontend/src/components/generative/` | tool → componente |

## Observabilidad

LangSmith se activa por env (`LANGCHAIN_TRACING_V2`). Cada nodo del grafo, cada tool
call y el consumo de tokens quedan trazados bajo el proyecto `LANGCHAIN_PROJECT`.
