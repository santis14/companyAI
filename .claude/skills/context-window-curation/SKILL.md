---
name: context-window-curation
description: >
  Cómo administrar la ventana de contexto del agente en Company AI: token
  economy, pruning por scope, memoria de corto plazo (checkpointer Postgres) y
  memoria semántica (pgvector). Usar al ajustar qué entra en cada turno, al
  notar respuestas degradadas o lentas/caras, al armar el system prompt, o al
  diseñar memoria. Cubre los principios de curación de contexto del proyecto.
---

# Curación de la ventana de contexto

Objetivo: el **menor conjunto de tokens de alta señal** que maximice la calidad
de la respuesta. Más contexto NO es mejor.

## Qué entra por turno (esquema)

Ver `context-engineering/20_templates/context_schema.yaml`. Por turno se ensambla:
- **system_prompt** (atoms) — desde `70_agents/*.md` / `prompts.ts`.
- **user** — `{ id, email, rol }` inyectado por el servidor (define permisos).
- **scope** — cliente/cuenta en foco; acota el contexto.
- **memory** — historial del thread (checkpointer) + (futuro) semántica.
- **tools** — curadas + MCP.

## Presupuestos (budgets)

| Métrica | Objetivo v1 |
|---------|-------------|
| Tokens entrada / turno | ≤ 8.000 |
| Tokens salida / turno | ≤ 1.500 |
| Latencia P95 | ≤ 6 s |

Medir en LangSmith (skill `langsmith-evaluation`). Si se exceden, aplicar pruning.

## Reglas de pruning (token economy)

1. **Al cambiar de cliente** (`scope.cliente`), NO arrastrar filas de tools de
   clientes anteriores.
2. **Salidas de tools de alto señal:** columnas explícitas, `LIMIT` en listados,
   nunca `SELECT *` (ver skill `mcp-postgres-queries`).
3. **No reescribir en texto** lo que ya muestra un componente (Generative UI).
4. **Historial:** conservar crudas las últimas ~10 interacciones; resumir el
   resto (fase futura).

## Fallas de atención a vigilar

- **Lost-in-the-middle:** instrucciones críticas (permisos, reglas de escritura)
  van al inicio del system prompt, no enterradas en el medio.
- **Context poisoning:** una tool que devuelve basura/errores se arrastra. Las
  tools deben devolver vacío explícito (`[]`) en vez de texto ruidoso, y el
  agente debe decir "sin resultados" en vez de inventar.
- **Prompts gigantes por módulo:** cada módulo aísla su prompt/tools (ver skill
  `add-langgraph-module`); no concentrar todo en un prompt monolítico.

## Memoria

- **Corto plazo (cells):** `PostgresSaver` por `thread_id`. Persiste estado del
  grafo; permite reanudar interrupts y continuar threads.
- **Semántica (fields, futuro):** `pgvector` ya habilitado en el schema. Indexar
  hechos/FAQs frecuentes para recuperación por similitud (RAG) y bajar tokens.
- **No persistir secretos** (JWT, API keys) en el estado del grafo.

## Referencias
- `context-engineering/60_protocols/memory_protocol.md`
- `context-engineering/20_templates/context_schema.yaml`
- `context-engineering/40_reference/eval_metrics.md`
